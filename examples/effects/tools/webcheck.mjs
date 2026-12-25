// Drives each effects demo on the web with real pointer moves and drags (headless Chromium over CDP, real time) and
// takes a screenshot after each, to check what works in a browser.
//   bun examples/effects/tools/webcheck.mjs <url of the effects page> <out dir>   (FX_WEBGPU=1: try WebGPU)
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";

const [base, out] = process.argv.slice(2);
const port = 9700 + Math.floor(Math.random() * 100);
const prof = mkdtempSync((process.env.TMPDIR || "/tmp") + "/fxcheck-");
const chrome = spawn(process.env.CHROMIUM || "chromium", ["--headless=new", "--no-sandbox", "--enable-unsafe-swiftshader",
  ...(process.env.FX_WEBGPU ? ["--enable-unsafe-webgpu"] : ["--disable-gpu"]), "--hide-scrollbars",
  `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "--window-size=420,810", "about:blank"], { stdio: "ignore" });
let targets = null;
for (let i = 0; i < 100 && !targets; i++) { await Bun.sleep(150); try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { } }
const ws = new WebSocket(targets.find(t => t.type === "page").webSocketDebuggerUrl);
let id = 0; const wait = {};
const send = (method, params = {}) => new Promise(r => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const errors = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && wait[m.id]) { wait[m.id](m.result ?? m.error); delete wait[m.id]; }
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
};
await new Promise(r => ws.onopen = r);
await send("Runtime.enable"); await send("Page.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 420, height: 810, deviceScaleFactor: 1, mobile: false });
// the page has a 30 pt status line above the app
const Y = 30;
const move = (x, y) => send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y: y + Y });
const down = (x, y) => send("Input.dispatchMouseEvent", { type: "mousePressed", x, y: y + Y, button: "left", buttons: 1, clickCount: 1 });
const up = (x, y) => send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y: y + Y, button: "left", buttons: 0, clickCount: 1 });
const drag = async (x0, y0, x1, y1, n = 20) => {
  await move(x0, y0); await Bun.sleep(60); await down(x0, y0); await Bun.sleep(40);
  for (let k = 1; k <= n; k++) { await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: x0 + (x1 - x0) * k / n, y: y0 + (y1 - y0) * k / n + Y, button: "left", buttons: 1 }); await Bun.sleep(16); }
  await up(x1, y1);
};
const click = async (x, y) => { await move(x, y); await Bun.sleep(120); await down(x, y); await Bun.sleep(90); await up(x, y); await Bun.sleep(450); };
const sweep = async (pts) => { for (const [x, y] of pts) { await move(x, y); await Bun.sleep(30); } };
const ACTIONS = {
  1: async () => { await sweep([[60, 150], [100, 160], [150, 165], [200, 170], [250, 170]]); await Bun.sleep(400); },
  2: async () => { await click(70, 265); await click(210, 265); await click(350, 330); await click(210, 465); await click(210, 465);
                   await Bun.sleep(800); await drag(40, 535, 390, 535, 40); await Bun.sleep(1700); await sweep([[150, 250], [250, 260]]); await Bun.sleep(400); },
  3: async () => { await drag(135, 150, 390, 152, 20); await Bun.sleep(1600); await click(100, 540); await Bun.sleep(900); await sweep([[200, 280], [260, 300]]); await Bun.sleep(400); },
  4: async () => { await click(105, 202); await Bun.sleep(1800); await sweep([[200, 210], [240, 215]]); await Bun.sleep(300); },
  5: async () => { await sweep([[100, 200], [150, 260], [200, 300]]); await Bun.sleep(100); await click(200, 300); await Bun.sleep(300); },
  6: async () => { await drag(210, 60, 360, 200, 16); await Bun.sleep(400); await click(208, 433); await Bun.sleep(2300); },
};
for (let d = 1; d <= 6; d++) {
  await send("Page.navigate", { url: "about:blank" }); await Bun.sleep(300);
  await send("Page.navigate", { url: `${base}#${d}` });
  await Bun.sleep(6000);
  await ACTIONS[d]();
  const shot = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(`${out}/web-${d}.png`, Buffer.from(shot.data, "base64"));
  const gpu = (await send("Runtime.evaluate", { expression: "JSON.stringify([!!navigator.gpu, document.querySelectorAll('#surface canvas').length, globalThis.__fxStats])", returnByValue: true })).result?.value;
  console.log(`demo ${d}: ${gpu}`);
}
if (errors.length) console.log("errors:", errors.slice(0, 5).join(" | "));
chrome.kill();
process.exit(0);
