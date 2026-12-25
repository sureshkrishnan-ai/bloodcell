// Parity of TSX with Blood: every Bloodcell component must have a TSX element.  bun tools/tsx/parity.mjs
//   1. the IDE palette (Bloodwork's bloodcli.PAGES: the 100 GUI components on 9 pages, and the TUI page)
//   2. every `pub fn Ui.*` in src/ (cell.Ui methods): a TSX element (tsx/spec.mjs) or a listed reason
// Prints what is missing; exit 1 when anything is missing that has no listed exception.
import { COMPONENTS, NOT_COMPONENTS, TUI_EXCEPTION } from "../../tsx/spec.mjs";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";

const root = join(dirname(new URL(import.meta.url).pathname), "../..");
const bloodwork = process.env.BLOODWORK || join(root, "../bloodwork/ide");
const byPalette = new Map();
for (const [tag, , , , , , palette] of COMPONENTS) for (const p of palette) byPalette.set(p, tag);
const uiMethods = new Set(COMPONENTS.map((c) => c[1].replace("*", "")));
let missing = 0;

// ---- 1. the palette
let pages = [];
if (existsSync(join(bloodwork, "src/bloodwork_ide/bloodcli.py"))) {
  const py = `import sys, json; sys.path.insert(0, ${JSON.stringify(join(bloodwork, "src"))}); from bloodwork_ide import bloodcli as b; print(json.dumps(b.PAGES))`;
  pages = JSON.parse(execFileSync("python3", ["-c", py], { encoding: "utf8" }));
} else console.log("palette: Bloodwork not found (BLOODWORK=...): skipped");
let gui = 0, guiOk = 0, tui = 0;
for (const [page, names] of pages) {
  for (const n of names) {
    if (page === "TUI") { tui++; continue; }
    gui++;
    if (byPalette.has(n)) guiOk++;
    else { console.log(`MISSING palette ${page}/${n}: no TSX element`); missing++; }
  }
}
if (pages.length) console.log(`palette: ${guiOk}/${gui} GUI components have a TSX element; ${tui} TUI components: exception (${TUI_EXCEPTION})`);

// ---- 2. cell.Ui methods
const files = [];
for (const d of ["src/app", "src/effects"]) for (const f of readdirSync(join(root, d))) if (f.endsWith(".blood")) files.push(join(root, d, f));
const methods = new Set();
for (const f of files) for (const m of readFileSync(f, "utf8").matchAll(/^pub fn Ui\.(\w+)\(/gm)) methods.add(m[1]);
let ok = 0, except = 0;
for (const m of [...methods].sort()) {
  if (uiMethods.has(m)) ok++;
  else if (NOT_COMPONENTS[m]) except++;
  else { console.log(`MISSING cell.Ui.${m}: no TSX element and no reason in NOT_COMPONENTS`); missing++; }
}
console.log(`cell.Ui: ${methods.size} methods: ${ok} TSX elements, ${except} not components (reasons in tsx/spec.mjs NOT_COMPONENTS)`);
for (const u of uiMethods) if (!methods.has(u) && !["text", "every", "shortcut", "sparkline"].includes(u)) console.log(`note: spec names Ui.${u}, which src/ does not have`);
console.log(missing ? `${missing} missing` : "parity: nothing missing");
process.exit(missing ? 1 : 0);
