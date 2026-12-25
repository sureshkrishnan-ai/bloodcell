// Top up: light welling up from the swipe button when a top-up is confirmed. A soft disc of the accent colour
// grows from the knob, with a brighter rim and slow ripples inside; the screen under it is veiled.
//   U.p0 = (centre.x, centre.y, radius, strength 0..1)   U.p1 = (accent rgb, veil)

fn effect(p: vec2<f32>) -> vec4<f32> {
    let c = U.p0.xy;
    let r = max(U.p0.z, 1.0);
    let d = length(p - c);
    let inside = 1.0 - smoothstep(r * 0.82, r, d);
    let rim = exp(-pow((d - r * 0.9) / (r * 0.08 + 6.0), 2.0)) * 0.6;
    let ripple = 0.08 * sin(d * 0.045 - U.time * 3.0) * inside;
    let col = mix(vec3<f32>(1.0), U.p1.rgb, clamp(0.55 + ripple + d / (r * 2.5), 0.0, 1.0));
    let a = clamp((inside * 0.92 + rim) * U.p0.w, 0.0, 1.0);
    let veil = U.p1.w * U.p0.w * (1.0 - inside);
    let out = mix(vec3<f32>(0.0), col + rim, select(0.0, 1.0, a > 0.0));
    return vec4<f32>(out, max(a, veil * 0.35));
}
