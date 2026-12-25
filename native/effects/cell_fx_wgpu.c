// Bloodcell effects: an app's WGSL fragment shader drawn into pixels on Linux (Ui.shader).
//
// Blood's ui package owns the window's GPU device and draws only its own pipelines, so this file keeps a small
// headless wgpu device of its own: it compiles each shader once (behind a prelude with the uniforms and a
// full-box vertex shader), renders it at the box's size into an offscreen texture and reads the pixels back;
// the GPU host uploads them as the box's picture (effects/fx_host.blood). The device setup and the readback
// follow Blood's own ui/linux/wgpu_linux.c (MIT, Copyright (c) 2026 Anomaly).
//
// Without wgpu-native at build time (UI_LINUX_HAS_WGPU unset) every call fails cleanly and the host draws the
// shader's fallback colour.

#include <stdint.h>
#include <stddef.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#if defined(UI_LINUX_HAS_WGPU) && UI_LINUX_HAS_WGPU && defined(__has_include)
#  if __has_include(<webgpu/webgpu.h>) && __has_include(<webgpu/wgpu.h>)
#    define CELL_FX_WGPU 1
#  endif
#endif

static char fx_err[2048];

static void fx_set_err(const char *s, size_t n) {
    if (n >= sizeof(fx_err)) n = sizeof(fx_err) - 1;
    memcpy(fx_err, s, n);
    fx_err[n] = 0;
}

// One line on standard error per frame the GPU host draws, when CELL_FX_FRAMES is set (tools/measure.py counts
// them): "frame <monotonic microseconds>".
void blood_cell_fx_mark(void) {
    static int on = -1;
    if (on < 0) { const char *v = getenv("CELL_FX_FRAMES"); on = v && v[0] && v[0] != '0'; }
    if (!on) return;
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    fprintf(stderr, "frame %lld\n", (long long)ts.tv_sec * 1000000LL + ts.tv_nsec / 1000);
}

// The last error's text (a compile error names the line in the app's shader).
int32_t blood_cell_fx_error(uint8_t *out, size_t out_n) {
    size_t n = strlen(fx_err);
    if (n > out_n) n = out_n;
    memcpy(out, fx_err, n);
    return (int32_t)n;
}

#ifndef CELL_FX_WGPU

int64_t blood_cell_fx_render(const uint8_t *src, size_t src_n, uint32_t w, uint32_t h, const float *u, size_t u_n,
                             uint8_t *out, size_t out_n) {
    (void)src; (void)src_n; (void)w; (void)h; (void)u; (void)u_n; (void)out; (void)out_n;
    fx_set_err("this build has no wgpu", 22);
    return -1;
}

#else

#include <webgpu/webgpu.h>
#include <webgpu/wgpu.h>

// What every app shader gets: the uniforms, a triangle that covers the box, and the fragment entry that calls
// the app's `effect`. Line numbers in errors are counted from the app's first line (the prelude is one line).
static const char PRELUDE[] =
    "struct CellU { size: vec2<f32>, pointer: vec2<f32>, time: f32, press: f32, scale: f32, pad0: f32, "
    "p0: vec4<f32>, p1: vec4<f32>, p2: vec4<f32>, p3: vec4<f32> }; @group(0) @binding(0) var<uniform> U: CellU; "
    "@vertex fn cell_vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> { "
    "let x = f32((i << 1u) & 2u); let y = f32(i & 2u); return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0); } "
    "@fragment fn cell_fs(@builtin(position) pos: vec4<f32>) -> @location(0) vec4<f32> { "
    "return clamp(effect(pos.xy / U.scale), vec4<f32>(0.0), vec4<f32>(1.0)); }\n";

#define FX_PIPES 16

typedef struct {
    uint64_t hash;
    WGPURenderPipeline pipe;
    int bad;
} FxPipe;

static struct {
    int tried, ok;
    WGPUInstance instance;
    WGPUAdapter adapter;
    WGPUDevice device;
    WGPUQueue queue;
    WGPUBindGroupLayout bgl;
    WGPUPipelineLayout pl;
    WGPUBuffer ubuf;
    WGPUBindGroup bg;
    WGPUTexture tex;
    WGPUTextureView view;
    uint32_t tw, th;
    WGPUBuffer rb;
    uint64_t rb_cap;
    FxPipe pipes[FX_PIPES];
    uint32_t next_pipe;
} fx;

static volatile int fx_done;
// the device was lost (a driver reset, the GPU taken away): everything is made again on the next render
static volatile int fx_lost;
static volatile int fx_status;
static int fx_scope_failed;

static void on_adapter(WGPURequestAdapterStatus st, WGPUAdapter a, WGPUStringView msg, void *u1, void *u2) {
    (void)msg; (void)u1; (void)u2;
    if (st == WGPURequestAdapterStatus_Success) fx.adapter = a; else if (a) wgpuAdapterRelease(a);
    fx_done = 1;
}

static void on_device(WGPURequestDeviceStatus st, WGPUDevice d, WGPUStringView msg, void *u1, void *u2) {
    (void)msg; (void)u1; (void)u2;
    if (st == WGPURequestDeviceStatus_Success) fx.device = d; else if (d) wgpuDeviceRelease(d);
    fx_done = 1;
}

static void on_map(WGPUMapAsyncStatus st, WGPUStringView msg, void *u1, void *u2) {
    (void)msg; (void)u1; (void)u2;
    fx_status = st == WGPUMapAsyncStatus_Success ? 1 : -1;
    fx_done = 1;
}

static void on_scope(WGPUPopErrorScopeStatus st, WGPUErrorType type, WGPUStringView msg, void *u1, void *u2) {
    (void)u1; (void)u2;
    if (st == WGPUPopErrorScopeStatus_Success && type != WGPUErrorType_NoError) {
        fx_scope_failed = 1;
        if (msg.data && msg.length) fx_set_err(msg.data, msg.length);
    }
}

static void on_lost(WGPUDevice const *d, WGPUDeviceLostReason reason, WGPUStringView msg, void *u1, void *u2) {
    (void)d; (void)u1; (void)u2;
    // dropping the device on purpose (fx_reset) is not a loss
    if (reason == WGPUDeviceLostReason_Destroyed) return;
    fx_lost = 1;
    if (msg.data && msg.length) fx_set_err(msg.data, msg.length);
}

static void on_uncaptured(WGPUDevice const *d, WGPUErrorType type, WGPUStringView msg, void *u1, void *u2) {
    (void)d; (void)type; (void)u1; (void)u2;
    if (msg.data && msg.length) fx_set_err(msg.data, msg.length);
}

static void wait_done(void) {
    for (int i = 0; i < 2000 && !fx_done; i++) {
        wgpuInstanceProcessEvents(fx.instance);
        if (fx.device) wgpuDevicePoll(fx.device, 1, NULL);
        if (!fx_done && i >= 16) { struct timespec ts = { 0, 1000000L }; nanosleep(&ts, NULL); }
    }
}

static void push_scope(void) {
    fx_scope_failed = 0;
    wgpuDevicePushErrorScope(fx.device, WGPUErrorFilter_Validation);
}

static int pop_scope(void) {
    WGPUPopErrorScopeCallbackInfo pop = WGPU_POP_ERROR_SCOPE_CALLBACK_INFO_INIT;
    pop.mode = WGPUCallbackMode_AllowSpontaneous;
    pop.callback = on_scope;
    wgpuDevicePopErrorScope(fx.device, pop);
    return !fx_scope_failed;
}

static int fx_start(void) {
    if (fx.tried) return fx.ok;
    fx.tried = 1;
    fx.instance = wgpuCreateInstance(NULL);
    if (!fx.instance) { fx_set_err("no wgpu instance", 16); return 0; }
    WGPURequestAdapterOptions ao = WGPU_REQUEST_ADAPTER_OPTIONS_INIT;
    WGPURequestAdapterCallbackInfo aci = WGPU_REQUEST_ADAPTER_CALLBACK_INFO_INIT;
    aci.mode = WGPUCallbackMode_AllowSpontaneous;
    aci.callback = on_adapter;
    fx_done = 0;
    wgpuInstanceRequestAdapter(fx.instance, &ao, aci);
    wait_done();
    if (!fx.adapter) { fx_set_err("no GPU adapter for shaders", 26); return 0; }
    WGPUDeviceDescriptor dd = WGPU_DEVICE_DESCRIPTOR_INIT;
    dd.uncapturedErrorCallbackInfo.callback = on_uncaptured;
    dd.deviceLostCallbackInfo.mode = WGPUCallbackMode_AllowSpontaneous;
    dd.deviceLostCallbackInfo.callback = on_lost;
    WGPURequestDeviceCallbackInfo dci = WGPU_REQUEST_DEVICE_CALLBACK_INFO_INIT;
    dci.mode = WGPUCallbackMode_AllowSpontaneous;
    dci.callback = on_device;
    fx_done = 0;
    wgpuAdapterRequestDevice(fx.adapter, &dd, dci);
    wait_done();
    if (!fx.device) { fx_set_err("no GPU device for shaders", 25); return 0; }
    fx.queue = wgpuDeviceGetQueue(fx.device);

    WGPUBindGroupLayoutEntry be;
    memset(&be, 0, sizeof(be));
    be.binding = 0;
    be.visibility = WGPUShaderStage_Fragment | WGPUShaderStage_Vertex;
    be.buffer.type = WGPUBufferBindingType_Uniform;
    be.buffer.minBindingSize = 128;
    WGPUBindGroupLayoutDescriptor bld = WGPU_BIND_GROUP_LAYOUT_DESCRIPTOR_INIT;
    bld.entryCount = 1;
    bld.entries = &be;
    fx.bgl = wgpuDeviceCreateBindGroupLayout(fx.device, &bld);
    WGPUPipelineLayoutDescriptor pld = WGPU_PIPELINE_LAYOUT_DESCRIPTOR_INIT;
    pld.bindGroupLayoutCount = 1;
    pld.bindGroupLayouts = &fx.bgl;
    fx.pl = wgpuDeviceCreatePipelineLayout(fx.device, &pld);
    WGPUBufferDescriptor ud = WGPU_BUFFER_DESCRIPTOR_INIT;
    ud.size = 128;
    ud.usage = WGPUBufferUsage_Uniform | WGPUBufferUsage_CopyDst;
    fx.ubuf = wgpuDeviceCreateBuffer(fx.device, &ud);
    WGPUBindGroupEntry ge;
    memset(&ge, 0, sizeof(ge));
    ge.binding = 0;
    ge.buffer = fx.ubuf;
    ge.size = 128;
    WGPUBindGroupDescriptor bgd = WGPU_BIND_GROUP_DESCRIPTOR_INIT;
    bgd.layout = fx.bgl;
    bgd.entryCount = 1;
    bgd.entries = &ge;
    fx.bg = wgpuDeviceCreateBindGroup(fx.device, &bgd);
    fx.ok = fx.bgl && fx.pl && fx.ubuf && fx.bg;
    if (!fx.ok) fx_set_err("could not set up the shader device", 34);
    return fx.ok;
}

static uint64_t fnv(const uint8_t *s, size_t n) {
    uint64_t h = 1469598103934665603ull;
    for (size_t i = 0; i < n; i++) { h ^= s[i]; h *= 1099511628211ull; }
    return h;
}

static FxPipe *pipe_for(const uint8_t *src, size_t n) {
    uint64_t h = fnv(src, n);
    for (int i = 0; i < FX_PIPES; i++) if (fx.pipes[i].hash == h && (fx.pipes[i].pipe || fx.pipes[i].bad)) return &fx.pipes[i];
    FxPipe *p = &fx.pipes[fx.next_pipe++ % FX_PIPES];
    if (p->pipe) wgpuRenderPipelineRelease(p->pipe);
    memset(p, 0, sizeof(*p));
    p->hash = h;
    size_t pn = sizeof(PRELUDE) - 1;
    char *code = malloc(pn + n + 1);
    if (!code) { p->bad = 1; return p; }
    memcpy(code, src, n);
    memcpy(code + n, "\n", 1);
    memcpy(code + n + 1, PRELUDE, pn);
    WGPUShaderSourceWGSL wg = WGPU_SHADER_SOURCE_WGSL_INIT;
    wg.code = (WGPUStringView){ .data = code, .length = pn + n + 1 };
    WGPUShaderModuleDescriptor smd = WGPU_SHADER_MODULE_DESCRIPTOR_INIT;
    smd.nextInChain = &wg.chain;
    fx_err[0] = 0;
    push_scope();
    WGPUShaderModule mod = wgpuDeviceCreateShaderModule(fx.device, &smd);
    WGPURenderPipeline pipe = NULL;
    if (mod) {
        WGPUColorTargetState ct = WGPU_COLOR_TARGET_STATE_INIT;
        ct.format = WGPUTextureFormat_RGBA8Unorm;
        ct.writeMask = WGPUColorWriteMask_All;
        WGPUFragmentState fs = WGPU_FRAGMENT_STATE_INIT;
        fs.module = mod;
        fs.entryPoint = (WGPUStringView){ .data = "cell_fs", .length = 7 };
        fs.targetCount = 1;
        fs.targets = &ct;
        WGPURenderPipelineDescriptor rd = WGPU_RENDER_PIPELINE_DESCRIPTOR_INIT;
        rd.layout = fx.pl;
        rd.vertex.module = mod;
        rd.vertex.entryPoint = (WGPUStringView){ .data = "cell_vs", .length = 7 };
        rd.primitive.topology = WGPUPrimitiveTopology_TriangleList;
        rd.multisample.count = 1;
        rd.multisample.mask = 0xffffffffu;
        rd.fragment = &fs;
        pipe = wgpuDeviceCreateRenderPipeline(fx.device, &rd);
    }
    int ok = pop_scope();
    free(code);
    if (mod) wgpuShaderModuleRelease(mod);
    if (!ok || !pipe) {
        if (pipe) wgpuRenderPipelineRelease(pipe);
        if (!fx_err[0]) fx_set_err("the shader did not compile", 26);
        p->bad = 1;
        return p;
    }
    p->pipe = pipe;
    return p;
}

static int ensure_target(uint32_t w, uint32_t h) {
    uint32_t bpr = (w * 4u + 255u) & ~255u;
    uint64_t need = (uint64_t)bpr * h;
    if (fx.tex && fx.tw == w && fx.th == h && fx.rb && fx.rb_cap >= need) return 1;
    if (fx.view) { wgpuTextureViewRelease(fx.view); fx.view = NULL; }
    if (fx.tex) { wgpuTextureRelease(fx.tex); fx.tex = NULL; }
    WGPUTextureDescriptor td = WGPU_TEXTURE_DESCRIPTOR_INIT;
    td.usage = WGPUTextureUsage_RenderAttachment | WGPUTextureUsage_CopySrc;
    td.size = (WGPUExtent3D){ w, h, 1 };
    td.format = WGPUTextureFormat_RGBA8Unorm;
    fx.tex = wgpuDeviceCreateTexture(fx.device, &td);
    if (!fx.tex) return 0;
    fx.view = wgpuTextureCreateView(fx.tex, NULL);
    fx.tw = w;
    fx.th = h;
    if (!fx.rb || fx.rb_cap < need) {
        if (fx.rb) wgpuBufferRelease(fx.rb);
        WGPUBufferDescriptor bd = WGPU_BUFFER_DESCRIPTOR_INIT;
        bd.size = need;
        bd.usage = WGPUBufferUsage_MapRead | WGPUBufferUsage_CopyDst;
        fx.rb = wgpuDeviceCreateBuffer(fx.device, &bd);
        fx.rb_cap = fx.rb ? need : 0;
    }
    return fx.view && fx.rb;
}

// Lets go of the device and everything made on it, so the next render starts again (after a device loss).
static void fx_reset(void) {
    for (int i = 0; i < FX_PIPES; i++) if (fx.pipes[i].pipe) wgpuRenderPipelineRelease(fx.pipes[i].pipe);
    if (fx.view) wgpuTextureViewRelease(fx.view);
    if (fx.tex) wgpuTextureRelease(fx.tex);
    if (fx.rb) wgpuBufferRelease(fx.rb);
    if (fx.bg) wgpuBindGroupRelease(fx.bg);
    if (fx.ubuf) wgpuBufferRelease(fx.ubuf);
    if (fx.pl) wgpuPipelineLayoutRelease(fx.pl);
    if (fx.bgl) wgpuBindGroupLayoutRelease(fx.bgl);
    if (fx.queue) wgpuQueueRelease(fx.queue);
    if (fx.device) wgpuDeviceRelease(fx.device);
    if (fx.adapter) wgpuAdapterRelease(fx.adapter);
    if (fx.instance) wgpuInstanceRelease(fx.instance);
    memset(&fx, 0, sizeof(fx));
    fx_lost = 0;
}

// Renders the app's shader `src` (WGSL defining `fn effect(p: vec2<f32>) -> vec4<f32>`) at w x h pixels with the 32
// uniform floats `u` (see PRELUDE) into `out` (w * h * 4 bytes, RGBA, straight alpha). 0 when it worked; -1 no GPU,
// -2 the shader did not compile (blood_cell_fx_error says why), -3 the render or the readback failed.
int64_t blood_cell_fx_render(const uint8_t *src, size_t src_n, uint32_t w, uint32_t h, const float *u, size_t u_n,
                             uint8_t *out, size_t out_n) {
    if (w == 0 || h == 0 || w > 4096 || h > 4096 || out_n < (size_t)w * h * 4u) { fx_set_err("bad size", 8); return -3; }
    if (fx_lost) fx_reset();
    if (!fx_start()) return -1;
    FxPipe *p = pipe_for(src, src_n);
    if (!p || p->bad || !p->pipe) return -2;
    if (!ensure_target(w, h)) { fx_set_err("no render target", 16); return -3; }
    float uni[32];
    memset(uni, 0, sizeof(uni));
    memcpy(uni, u, (u_n < 32 ? u_n : 32) * sizeof(float));
    wgpuQueueWriteBuffer(fx.queue, fx.ubuf, 0, uni, sizeof(uni));
    WGPUCommandEncoder enc = wgpuDeviceCreateCommandEncoder(fx.device, NULL);
    WGPURenderPassColorAttachment ca = WGPU_RENDER_PASS_COLOR_ATTACHMENT_INIT;
    ca.view = fx.view;
    ca.loadOp = WGPULoadOp_Clear;
    ca.storeOp = WGPUStoreOp_Store;
    ca.clearValue = (WGPUColor){ 0, 0, 0, 0 };
    WGPURenderPassDescriptor rp = WGPU_RENDER_PASS_DESCRIPTOR_INIT;
    rp.colorAttachmentCount = 1;
    rp.colorAttachments = &ca;
    WGPURenderPassEncoder pass = wgpuCommandEncoderBeginRenderPass(enc, &rp);
    wgpuRenderPassEncoderSetPipeline(pass, p->pipe);
    wgpuRenderPassEncoderSetBindGroup(pass, 0, fx.bg, 0, NULL);
    wgpuRenderPassEncoderDraw(pass, 3, 1, 0, 0);
    wgpuRenderPassEncoderEnd(pass);
    wgpuRenderPassEncoderRelease(pass);
    uint32_t bpr = (w * 4u + 255u) & ~255u;
    WGPUTexelCopyTextureInfo s = WGPU_TEXEL_COPY_TEXTURE_INFO_INIT;
    s.texture = fx.tex;
    WGPUTexelCopyBufferInfo d = WGPU_TEXEL_COPY_BUFFER_INFO_INIT;
    d.buffer = fx.rb;
    d.layout.bytesPerRow = bpr;
    d.layout.rowsPerImage = h;
    WGPUExtent3D ext = { w, h, 1 };
    wgpuCommandEncoderCopyTextureToBuffer(enc, &s, &d, &ext);
    WGPUCommandBuffer cb = wgpuCommandEncoderFinish(enc, NULL);
    wgpuCommandEncoderRelease(enc);
    wgpuQueueSubmit(fx.queue, 1, &cb);
    wgpuCommandBufferRelease(cb);
    WGPUBufferMapCallbackInfo mci = WGPU_BUFFER_MAP_CALLBACK_INFO_INIT;
    mci.mode = WGPUCallbackMode_AllowSpontaneous;
    mci.callback = on_map;
    fx_done = 0;
    fx_status = 0;
    wgpuBufferMapAsync(fx.rb, WGPUMapMode_Read, 0, (size_t)bpr * h, mci);
    wait_done();
    if (fx_status != 1) { if (fx_lost) fx_reset(); fx_set_err("readback failed", 15); return -3; }
    const uint8_t *m = (const uint8_t *)wgpuBufferGetConstMappedRange(fx.rb, 0, (size_t)bpr * h);
    if (!m) { wgpuBufferUnmap(fx.rb); fx_set_err("readback failed", 15); return -3; }
    for (uint32_t y = 0; y < h; y++) memcpy(out + (size_t)y * w * 4u, m + (size_t)y * bpr, (size_t)w * 4u);
    wgpuBufferUnmap(fx.rb);
    return 0;
}

#endif
