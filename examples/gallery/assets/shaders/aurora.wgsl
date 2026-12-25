// Bands of light that drift over a dark sky (the gallery's Shader demo). U.p0.x: speed; U.p0.yzw: the main colour.
fn effect(p: vec2<f32>) -> vec4<f32> {
    let uv = p / U.size;
    let t = U.time * U.p0.x;
    var c = vec3<f32>(0.02, 0.03, 0.06) + vec3<f32>(0.0, 0.02, 0.05) * (1.0 - uv.y);
    for (var i = 0; i < 3; i = i + 1) {
        let fi = f32(i);
        let y = 0.35 + 0.12 * fi + 0.08 * sin(uv.x * (3.0 + fi) + t * (0.6 + 0.2 * fi)) + 0.04 * sin(uv.x * 11.0 - t);
        let band = exp(-pow((uv.y - y) * (14.0 - 3.0 * fi), 2.0));
        c = c + band * mix(U.p0.yzw, vec3<f32>(0.6, 0.3, 0.9), fi / 3.0) * (0.55 - 0.12 * fi);
    }
    return vec4<f32>(c, 1.0);
}
