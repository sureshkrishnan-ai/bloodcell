// A sharp picture of a web page: headless Chromium over CDP at device scale 2, in real time, cache off.
//   bun tools/site/webshot.mjs <url> <css width> <css height> <out.png> [steps.json] [scale]
// steps: [{"wait":ms} | {"click":[x,y]} | {"key":"Enter"} | {"type":"text"} | {"wheel":[x,y,dy]} | {"eval":"js"}]
// (Virtual time renders WebGPU / wasm pages blank, so the page runs in real time; it starts its own Chromium.)
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";

const [url, w, h, out, stepsArg = "[]", scaleArg = "2"] = process.argv.slice(2);
if (!out) { console.error("usage: webshot.mjs <url> <w> <h> <out.png> [steps.json] [scale]"); process.exit(2); }
const steps = JSON.parse(stepsArg);
const port = 9400 + Math.floor(Math.random() * 400);
const prof = mkdtempSync((process.env.TMPDIR || "/tmp") + "/webshot-");
const chrome = spawn(process.env.CHROMIUM || "chromium", [
  "--headless=new", "--no-sandbox", "--disable-gpu", "--enable-unsafe-swiftshader", "--hide-scrollbars",
  "--force-color-profile=srgb", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`,
  `--window-size=${w},${h}`, "about:blank"], { stdio: "ignore" });
let targets = null;
for (let i = 0; i < 100 && !targets; i++) {
  await Bun.sleep(150);
  try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { }
}
const ws = new WebSocket(targets.find(t => t.type === "page").webSocketDebuggerUrl);
let id = 0; const wait = {};
const send = (method, params = {}) => new Promise(r => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && wait[m.id]) { wait[m.id](m.result ?? m.error); delete wait[m.id]; }
  if (m.method === "Runtime.exceptionThrown") console.log("exception:", m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
};
await new Promise(r => ws.onopen = r);
await send("Runtime.enable"); await send("Page.enable"); await send("Network.enable");
await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: Number(w), height: Number(h), deviceScaleFactor: Number(scaleArg), mobile: false });
await send("Page.navigate", { url });
await Bun.sleep(Number(process.env.WEBSHOT_WAIT || 4000));
for (const s of steps) {
  if (s.wait) await Bun.sleep(s.wait);
  if (s.eval) { const r = await send("Runtime.evaluate", { expression: s.eval, awaitPromise: true }); console.log("eval:", JSON.stringify(r.result?.value ?? r)); }
  if (s.click) {
    const [x, y] = s.click;
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
    await Bun.sleep(500);
  }
  if (s.key) {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: s.key, code: s.key });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: s.key, code: s.key });
    await Bun.sleep(300);
  }
  if (s.wheel) { const [x, y, dy] = s.wheel; await send("Input.dispatchMouseEvent", { type: "mouseWheel", x, y, deltaX: 0, deltaY: dy }); await Bun.sleep(500); }
  if (s.type) await send("Input.insertText", { text: s.type });
}
const sel = process.env.WEBSHOT_SELECTOR;
let clip;
if (sel) {
  const r = await send("Runtime.evaluate", { expression: `JSON.stringify((()=>{const b=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [b.x,b.y,b.width,b.height]})())`, returnByValue: true });
  const [x, y, cw, ch] = JSON.parse(r.result.value);
  clip = { x, y, width: cw, height: ch, scale: 1 };
}
const r = await send("Page.captureScreenshot", { format: "png", ...(clip ? { clip, captureBeyondViewport: true } : {}) });
await Bun.write(out, Buffer.from(r.data, "base64"));
console.log("shot:", out);
ws.close(); chrome.kill(); await Bun.sleep(300);
try { rmSync(prof, { recursive: true, force: true }); } catch { }
process.exit(0);
