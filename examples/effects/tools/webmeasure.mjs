// Frame time of the effects demos on the web: headless Chromium over CDP in real time (WebGPU via SwiftShader), the
// pointer dragged over each demo; reports the Blood step time per frame (web/fx.js counts steps) and steps per
// second. Default: Canvas 2D (--disable-gpu, like the site's screenshots); FX_WEBGPU=1 tries WebGPU (SwiftShader).
//   bun examples/effects/tools/webmeasure.mjs <url of the effects page>
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";

const base = process.argv[2];
const port = 9800 + Math.floor(Math.random() * 100);
const prof = mkdtempSync((process.env.TMPDIR || "/tmp") + "/fxweb-");
const chrome = spawn(process.env.CHROMIUM || "chromium", ["--headless=new", "--no-sandbox", "--enable-unsafe-swiftshader",
  ...(process.env.FX_WEBGPU ? ["--enable-unsafe-webgpu"] : ["--disable-gpu"]), "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "--window-size=420,820", "about:blank"], { stdio: "ignore" });
let targets = null;
for (let i = 0; i < 100 && !targets; i++) { await Bun.sleep(150); try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { } }
const ws = new WebSocket(targets.find(t => t.type === "page").webSocketDebuggerUrl);
let id = 0; const wait = {};
const send = (method, params = {}) => new Promise(r => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m.result ?? m.error); delete wait[m.id]; } };
await new Promise(r => ws.onopen = r);
await send("Runtime.enable"); await send("Page.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 420, height: 820, deviceScaleFactor: 1, mobile: false });
await send("Page.bringToFront"); await send("Emulation.setFocusEmulationEnabled", { enabled: true });
const ev = async e => { const r = await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); if (process.env.FX_DEBUG) console.log(JSON.stringify(r)); return r.result?.value; };
console.log("| Demo | Blood step per frame | Steps/s while moving | Steps while still (3 s) |");
console.log("|---|---|---|---|");
for (let d = 1; d <= 6; d++) {
  await send("Page.navigate", { url: "about:blank" }); await Bun.sleep(300);
  await send("Page.navigate", { url: `${base}#${d}` });
  await Bun.sleep(6000);
  const s0 = await ev("JSON.stringify(globalThis.__fxStats || {})");
  await Bun.sleep(3000);
  const s1 = JSON.parse(await ev("JSON.stringify(globalThis.__fxStats || {})") || "{}");
  const still = s1.steps - (JSON.parse(s0 || "{}").steps || 0);
  const t0 = Date.now();
  // a drag across the demo (headless Chromium sends the host moves while a button is down)
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 60, y: 150 });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: 60, y: 150, button: "left", buttons: 1, clickCount: 1 });
  for (let k = 0; k < 120; k++) {
    const x = 60 + (k * 9) % 300, y = 150 + (k * 13) % 420;
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y, button: "left", buttons: 1 });
    await Bun.sleep(16);
  }
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 200, y: 400, button: "left", buttons: 0, clickCount: 1 });
  await Bun.sleep(600);
  const s2 = JSON.parse(await ev("JSON.stringify(globalThis.__fxStats || {})") || "{}");
  const n = s2.steps - s1.steps, ms = s2.ms - s1.ms, dt = (Date.now() - t0) / 1000;
  console.log(`| ${d} | ${(ms / Math.max(n, 1)).toFixed(2)} ms | ${(n / dt).toFixed(0)} | ${still} |`);
}
chrome.kill();
process.exit(0);
