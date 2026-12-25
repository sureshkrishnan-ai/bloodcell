// Headless check of an app bundle on Bloodcell's JS runtime (Bun):
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
//   bun --preload tools/bun-preload.mjs tools/run-bundle.mjs <app>/bundle.js [press:<testID> ...] [type:<text>]
const [bundle, ...steps] = process.argv.slice(2);
globalThis.__cellEchoConsole = false;
const realTimeout = globalThis.setTimeout;
globalThis.__realSetInterval = globalThis.setInterval;
await import("../runtime/core.js");
// drive the runtime's timers with real time while the bundle loads (it may await one)
const realInterval = globalThis.__realSetInterval;
const pump = realInterval(() => globalThis.__cell.tick(Date.now()), 5);
const t0 = performance.now();
{
  // Bun cannot resolve "nsh:rt" through a plugin (it reads it as a URL scheme): a temporary copy with the runtime's
  // paths. QuickJS (the real host) loads the unmodified bundle through its module loader.
  const fs = require("fs"), path = require("path");
  const dir = path.resolve(import.meta.dir, "../runtime");
  const map = { "nsh": "index.js", "nsh:rt": "rt.js", "nsh/base": "base.js", "nsh/base/plot": "plot.js", "nsh/desktop": "desktop.js", "nsh/mobile": "mobile.js" };
  const src = fs.readFileSync(bundle, "utf8").replace(/(from|import)"(nsh[^"]*)"/g, (m, k, n) => `${k}"${path.join(dir, map[n] || "MISSING-" + n)}"`);
  const tmp = path.join(require("os").tmpdir(), `cell-bundle-${process.pid}.mjs`);
  fs.writeFileSync(tmp, src);
  await import(tmp);
}
await new Promise((r) => realTimeout(r, 0));
const B = globalThis.__cell;
B.tick(Date.now());
const tree = () => B.tree().split("\n").map((l) => { const [id, parent, tag, text, props] = l.split("\t"); return { id: +id, parent: +parent, tag, text, props: JSON.parse(props || "{}") }; });
let nodes = tree();
out(`mounted in ${(performance.now() - t0).toFixed(1)} ms: ${nodes.length} nodes`);
const tags = {}; for (const n of nodes) tags[n.tag] = (tags[n.tag] || 0) + 1;
out("tags:", JSON.stringify(tags));
const byTest = (id) => { for (const n of B.__allNodes ? [] : []) ; return null; };
for (const s of steps) {
  const [kind, arg] = [s.slice(0, s.indexOf(":")), s.slice(s.indexOf(":") + 1)];
  // find the node by testID (testID is not sent to the host, so look in the runtime's table)
  let target = null;
  for (let id = 1; id < 100000; id++) { const n = B.node(id); if (n && n.props.testID && String(n.props.testID).startsWith(arg)) { target = n; break; } }
  if (kind === "press") { if (!target) { out("no node", arg); continue; } B.event("press", target.id, "{}"); }
  if (kind === "type") { let inp = null; for (let id = 1; id < 100000; id++) { const n = B.node(id); if (n && n.tag === "input") { inp = n; break; } } B.event("change", inp.id, JSON.stringify({ text: arg })); }
  if (kind === "key") B.event("key", 0, JSON.stringify({ key: arg.split("+").pop(), mod: arg.includes("mod+"), shift: arg.includes("shift+"), alt: arg.includes("alt+") }));
  B.tick(Date.now() + 1000);
  nodes = tree();
}
const texts = nodes.filter((n) => n.tag === "#text").map((n) => n.text).filter((t) => t.trim());
out("texts:", JSON.stringify(texts.slice(0, 80)));
const logs = B.logs(); if (logs) out("LOGS:\n" + logs.slice(0, 4000));
if (process.env.STORE) out("STORAGE: " + B.storage());
const gaps = B.gaps(); if (gaps) out("GAPS:\n" + gaps);
if (process.env.PAINT) { for (let id = 1; id < 100000; id++) { const n = B.node(id); if (n && n.tag === "plot") { const p = String(n.props["$paint"] || ""); out("PLOT paint:", p.split("|").length, "strokes,", p.length, "bytes; first:", p.slice(0, 160)); } } }
if (process.env.OPS) out(B.ops().split("\n").slice(0, +process.env.OPS).join("\n"));
process.exit(0);
