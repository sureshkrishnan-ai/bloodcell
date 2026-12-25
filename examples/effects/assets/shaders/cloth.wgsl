// Kinetic grid: a cloth of fine lines. Lines are drawn in toward a point that follows the pointer on a spring
// (it lags behind a fast hand and swings back), and a press sends a ring wave through them.
//   U.p0 = (lag.x, lag.y, pull 0..1, spacing)   U.p1 = (wave.x, wave.y, wave age s, wave strength)
//   U.p2 = (line rgb, dark 0/1)                  U.p3 = (lit rgb, background lightness)

fn cloth_disp(p: vec2<f32>) -> vec2<f32> {
    let lag = U.p0.xy;
    let d = lag - p;
    let dist = length(d);
    let reach = 150.0;
    let k = clamp(1.0 - dist / reach, 0.0, 1.0);
    var out = d * (k * k * 0.55 * U.p0.z);
    // the wave: a ring moving out from the press, fading with age and distance
    let age = U.p1.z;
    if (U.p1.w > 0.0 && age < 1.2) {
        let w = p - U.p1.xy;
        let r = length(w);
        let front = age * 520.0;
        let x = (r - front) / 42.0;
        let amp = 14.0 * U.p1.w * exp(-x * x) * (1.0 - age / 1.2);
        if (r > 0.5) { out = out + normalize(w) * amp * sin(x * 2.4); }
    }
    return out;
}

fn line_cov(q: vec2<f32>, g: f32) -> f32 {
    let f = abs(fract(q / g + 0.5) - 0.5) * g;
    let d = min(f.x, f.y);
    return 1.0 - smoothstep(0.35, 1.25, d);
}

fn effect(p: vec2<f32>) -> vec4<f32> {
    let g = max(U.p0.w, 8.0);
    // where this pixel came from before the cloth moved (one fixed-point step is enough for a smooth field)
    var q = p - cloth_disp(p);
    q = p - cloth_disp(q);
    let cov = line_cov(q, g);
    let near = clamp(1.0 - length(U.p0.xy - p) / 170.0, 0.0, 1.0) * U.p0.z;
    let wave_r = length(p - U.p1.xy) - U.p1.z * 520.0;
    let glow = U.p1.w * exp(-wave_r * wave_r / 1800.0) * (1.0 - min(U.p1.z / 1.2, 1.0));
    let lit = clamp(near * near + glow, 0.0, 1.0);
    let bg = vec3<f32>(U.p3.w);
    let ink = mix(U.p2.rgb, U.p3.rgb, lit);
    let a = cov * (0.55 + 0.45 * lit);
    return vec4<f32>(mix(bg, ink, a), 1.0);
}
