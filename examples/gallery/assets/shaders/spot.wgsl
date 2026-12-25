// A soft light under the pointer on a dotted grid (the gallery's Shader demo); brighter while pressed.
fn effect(p: vec2<f32>) -> vec4<f32> {
    let cell = fract(p / 18.0) - vec2<f32>(0.5, 0.5);
    let dot_ = smoothstep(0.16, 0.08, length(cell));
    var light = 0.0;
    if (U.pointer.x >= 0.0) {
        let d = length(p - U.pointer);
        light = exp(-d * d / (5000.0 + 9000.0 * U.press));
    }
    let base = vec3<f32>(U.p0.x, U.p0.y, U.p0.z);
    let col = base + vec3<f32>(0.23, 0.6, 1.0) * (0.15 * dot_ + light * (0.5 + 0.6 * dot_));
    return vec4<f32>(col, 1.0);
}
