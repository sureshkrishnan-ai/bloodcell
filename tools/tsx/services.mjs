// Blood services for a TSX app, from the app's Blood signatures:  bun tools/tsx/services.mjs <app dir> [<ts out dir>]
//
// A function becomes a call TSX can make (host.call(name, data), as CrabOS apps call crab-app) when a doc line
// above it names it:
//     /// @host "clock.zones"            (add `sync` to the line for host.callSync in the typed wrapper)
//     pub fn zones(mut s: Store, q: ZoneQuery) -> Vec<Zone> needs { std.sys.Fs } { ... }
// The app's state type is the struct marked `/// @host-state` (its first parameter, borrowed or mut; optional).
// The other parameter (at most one) is the call's data, decoded from JSON (@derive(std.Json) types, str, numbers,
// bool, Vec); the result is encoded to JSON (none: undefined). A function returning cell.HostResult fails the
// call when its `error` is not "" (TSX gets an Error with that message).
//   writes  <app>/services.gen.blood  the dispatcher: blood_cell_tsx_dispatch, a C callback QuickJS calls
//           <ts out>/services.gen.ts  typed wrappers (default: the app folder) and the data types as interfaces
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2];
const tsDir = process.argv[3] || dir;
const files = readdirSync(dir).filter((f) => !f.startsWith(".") && f.endsWith(".blood") && f !== "services.gen.blood" && f !== "bundle.gen.blood" && f !== "package.blood");
let ns = "app", state = null;
const calls = [], structs = {};
for (const f of files) {
  const src = readFileSync(join(dir, f), "utf8");
  ns = (src.match(/^namespace\s+(\S+)/m) || [null, ns])[1];
  const lines = src.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^\s*\/\/\/\s*@host-state\b/.test(l)) {
      for (let j = i + 1; j < lines.length; j++) { const m = lines[j].match(/pub struct (\w+)/); if (m) { state = m[1]; break; } }
    }
    const h = l.match(/^\s*\/\/\/\s*@host\s+"([^"]+)"(.*)$/);
    if (h) {
      let j = i + 1;
      while (j < lines.length && /^\s*(\/\/\/|@)/.test(lines[j])) j++;
      let sig = "", m = null;
      const SIG = /pub fn ([\w.]+)\(([^)]*)\)\s*(?:->\s*([^{]*?))?\s*(?:needs\s*\{[^}]*\})?\s*(?:fails\s*\{[^}]*\})?\s*\{/;
      for (; j < lines.length && !(m = sig.match(SIG)) && j < i + 12; j++) sig += " " + lines[j].trim();
      m = m || sig.match(SIG);
      if (!m) { console.error(`services: cannot read the signature under @host "${h[1]}" (${f}:${i + 1})`); process.exit(1); }
      const params = m[2].split(",").map((p) => p.trim()).filter(Boolean).map((p) => {
        const mm = p.match(/^(mut\s+|move\s+)?(\w+)\s*:\s*(.+)$/);
        return { mode: (mm[1] || "").trim(), name: mm[2], type: mm[3].trim() };
      });
      calls.push({ name: h[1], sync: /\bsync\b/.test(h[2]), fn: m[1], params, ret: (m[3] || "").trim(), doc: lines[i - 1]?.replace(/^\s*\/\/\/\s?/, "") || "" });
    }
    const s = l.match(/^\s*(?:@derive\([^)]*\)\s*)?pub struct (\w+)\s*\{/);
    if (s && /std\.Json/.test(lines[i] + (lines[i - 1] || ""))) {
      const fields = [];
      const one = l.match(/\{(.*)\}\s*$/);
      if (one) {
        // one line: { a: str = "", b: i64 = 0 } (split at commas outside brackets and quotes)
        let depth = 0, q = false, cur = "", parts = [];
        for (const ch of one[1]) {
          if (ch === '"') q = !q;
          if (!q && (ch === "<" || ch === "[" || ch === "(")) depth++;
          if (!q && (ch === ">" || ch === "]" || ch === ")")) depth--;
          if (!q && depth === 0 && ch === ",") { parts.push(cur); cur = ""; } else cur += ch;
        }
        parts.push(cur);
        for (const p of parts) { const fm = p.match(/^\s*(?:pub\s+)?(\w+)\s*:\s*([^=]+?)\s*(?:=.*)?$/); if (fm) fields.push([fm[1], fm[2]]); }
      } else for (let j = i + 1; j < lines.length && !/^\s*\}/.test(lines[j]); j++) {
        const fm = lines[j].match(/^\s*(?:pub\s+)?(\w+)\s*:\s*([^=]+?)\s*(?:=.*)?$/);
        if (fm && !lines[j].trim().startsWith("//")) fields.push([fm[1], fm[2]]);
      }
      structs[s[1]] = fields;
    }
  }
}

// ---- Blood dispatcher
// host.call (async) -> the layer AppCalls (cell.TsxCalls) main provides: every call, with files, programs, clock.
// host.callSync -> blood_cell_tsx_dispatch, a C callback QuickJS makes: only the calls marked `sync`, which may
// use nothing but the state and cell.Js (a C callback gets no other services).
const usesState = calls.some((c) => c.params.some((p) => p.type === state));
const S = usesState ? state : null;
function route(name, list, needs) {
  let r = `fn ${name}(${S ? `mut s: ${S}, ` : ""}name: str, data: str) -> cell.TsxOut needs { ${needs} } {\n`;
  for (const c of list) {
    const args = [];
    let decode = "";
    for (const p of c.params) {
      if (p.type === state) { args.push(p.mode === "mut" ? "mut s" : "s"); continue; }
      decode = `        let a = try { std.json.decode<${p.type}>(data)? } catch { std.json.Bad { .. } => { return cell.TsxOut { json: "${c.name}: the data is not a ${p.type}" } } }\n`;
      args.push(p.mode === "move" ? "move a" : p.mode === "mut" ? "mut a" : "a");
    }
    const callExpr = `${c.fn}(${args.join(", ")})`;
    r += `    if name == "${c.name}" {\n${decode}`;
    if (!c.ret || c.ret === "()") r += `        ${callExpr}\n        return cell.TsxOut { ok: true }\n    }\n`;
    else if (c.ret === "cell.HostResult") r += `        let r = ${callExpr}\n        return cell.TsxOut { ok: r.error == "", json: if r.error == "" { r.json } else { r.error } }\n    }\n`;
    else r += `        return cell.TsxOut { ok: true, json: std.json.encode(${callExpr}) }\n    }\n`;
  }
  r += `    cell.TsxOut { json: "no such call: \${name}" }\n}\n\n`;
  return r;
}
let b = `namespace ${ns}\n\n// Generated by tools/tsx/services.mjs from the @host functions: do not edit. TSX's host.call(name, data) reaches\n// them through AppCalls (provide it in main around cell.run_tsx_with); host.callSync through blood_cell_tsx_dispatch.\n\n`;
b += `/// The app's Blood services for host.call: \`provide { AppCalls(state) } { cell.run_tsx_with(...) }\` in main.\n`;
b += `pub layer AppCalls(move ctx: u64): cell.TsxCalls needs { cell.Js, std.sys.Fs, std.sys.Process, std.sys.Env, std.sys.Clock } {\n`;
b += `    fn call(name: str, data: str) -> cell.TsxOut {\n`;
if (S) b += `        let .Some(st) = std.hot.try_box_take<${S}>(ctx) else { return cell.TsxOut { json: "the app's state is busy" } }\n        let out = tsx_route(mut st, name, data)\n        std.hot.box_put<${S}>(ctx, move st)\n        out\n`;
else b += `        let _ = ctx\n        tsx_route(name, data)\n`;
b += `    }\n}\n\n`;
b += `/// host.callSync: the calls marked sync (called by Bloodcell's QuickJS bridge, native/quickjs, with the state's box).\n@c_fn("blood_cell_tsx_dispatch")\npub fn tsx_dispatch(ctx: u64) -> i32 needs { cell.Js } {\n`;
b += `    let c = cell.tsx_request()\n`;
if (S) b += `    let .Some(st) = std.hot.try_box_take<${S}>(ctx) else { cell.tsx_fail("the app's state is busy"); return 1 }\n    let out = tsx_route_sync(mut st, c.name, c.data)\n    std.hot.box_put<${S}>(ctx, move st)\n`;
else b += `    let _ = ctx\n    let out = tsx_route_sync(c.name, c.data)\n`;
b += `    if out.ok { cell.tsx_reply(out.json) } else { cell.tsx_fail(out.json) }\n    0\n}\n\n`;
b += route("tsx_route", calls, "cell.Js, std.sys.Fs, std.sys.Process, std.sys.Env, std.sys.Clock");
b += route("tsx_route_sync", calls.filter((c) => c.sync), "cell.Js");
writeFileSync(join(dir, "services.gen.blood"), b.trimEnd() + "\n");

// ---- typed wrappers
const ts = (t) => {
  t = t.trim();
  if (t === "str") return "string";
  if (/^(i|u|f)(8|16|32|64)$/.test(t)) return "number";
  if (t === "bool") return "boolean";
  const v = t.match(/^Vec<(.+)>$/); if (v) return `${ts(v[1])}[]`;
  const o = t.match(/^Option<(.+)>$/); if (o) return `${ts(o[1])} | null`;
  if (t === "cell.HostResult") return "unknown";
  return structs[t] ? t : "unknown";
};
let d = `// Generated by tools/tsx/services.mjs from the app's @host Blood functions: do not edit.\n// host.call(name, data) runs after the frame is shown (a Promise); "sync" calls answer at once.\nimport { host } from "${process.argv[4] || "cell"}";\n\n`;
for (const [n, fields] of Object.entries(structs)) d += `export interface ${n} {\n${fields.map(([k, t]) => `  ${k}: ${ts(t)};`).join("\n")}\n}\n\n`;
const tree = {};
for (const c of calls) {
  const parts = c.name.split(".");
  let o = tree;
  // "power" and "power.profile" both: the bare call becomes power.get()
  for (const p of parts.slice(0, -1)) { if (typeof o[p] === "string") o[p] = { get: o[p] }; o = o[p] ||= {}; }
  const arg = c.params.find((p) => p.type !== state);
  const r = !c.ret || c.ret === "()" ? "void" : ts(c.ret);
  const leaf = parts.at(-1);
  const slot = typeof o[leaf] === "object" ? o[leaf] : o;
  slot[slot === o ? leaf : "get"] = `/** ${c.doc} */ (${arg ? `data: ${ts(arg.type)}` : ""}): ${c.sync ? r : `Promise<${r}>`} => host.${c.sync ? "callSync" : "call"}("${c.name}"${arg ? ", data" : ", null"})`;
}
const emitObj = (o, ind) => `{\n${Object.entries(o).map(([k, v]) => `${ind}  ${JSON.stringify(k)}: ${typeof v === "string" ? v : emitObj(v, ind + "  ")},`).join("\n")}\n${ind}}`;
d += `export const services = ${emitObj(tree, "")};\n`;
writeFileSync(join(tsDir, "services.gen.ts"), d);
console.log(`services: ${calls.length} calls (${ns}${state ? `, state ${state}` : ""})`);
