// Card pack: the foil wrapper. Diagonal bands of colour slide with the pointer as if the foil caught a lamp, over
// a fine crinkle; the top strip (where it tears) is a little darker.
//   U.p0 = (base rgb, strip height)   U.p1 = (band rgb, sheen strength)

fn hash(p: vec2<f32>) -> f32 { return fract(sin(dot(p, vec2<f32>(12.9898, 78.233))) * 43758.5453); }

fn effect(p: vec2<f32>) -> vec4<f32> {
    let uv = p / U.size;
    var light = vec2<f32>(0.5, 0.3);
    if (U.pointer.x >= 0.0) { light = U.pointer / U.size; }
    let diag = uv.x * 0.8 + uv.y * 0.6 - (light.x * 0.8 + light.y * 0.6);
    let bands = 0.5 + 0.5 * sin(diag * 18.0);
    let sheen = exp(-diag * diag * 9.0) * U.p1.w;
    let crinkle = (hash(floor(p / 3.0)) - 0.5) * 0.06;
    var col = mix(U.p0.rgb, U.p1.rgb, bands * 0.35 + sheen * 0.5) + vec3<f32>(crinkle + sheen * 0.35);
    if (p.y < U.p0.w) { col = col * 0.82; }
    if (abs(p.y - U.p0.w) < 1.0) { col = col * 0.6; }
    return vec4<f32>(clamp(col, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0);
}
