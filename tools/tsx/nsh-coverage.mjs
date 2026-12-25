// What CrabOS's TSX apps import from NSH ("nsh", "nsh/base", ...) and whether Bloodcell's NSH-compatible runtime
// (runtime/: index.js, base.js, plot.js, desktop.js, mobile.js) has it. Reads the CrabOS repo (read only).
//   bun tools/tsx/nsh-coverage.mjs [CrabOS apps dir]   -> the table into docs/TSX.md (<!-- GENERATED:NSH --> markers)
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";

const root = join(dirname(new URL(import.meta.url).pathname), "../..");
const apps = process.argv[2] || join(root, "../CrabOS/apps");
const MODS = { "nsh": "index.js", "nsh/base": "base.js", "nsh/base/plot": "plot.js", "nsh/desktop": "desktop.js", "nsh/mobile": "mobile.js" };
const exported = {};
for (const [m, f] of Object.entries(MODS)) {
  const s = readFileSync(join(root, "runtime", f), "utf8");
  const names = new Set();
  for (const x of s.matchAll(/export\s+(?:const|function|let|class)\s+([A-Za-z_$][\w$]*)/g)) names.add(x[1]);
  for (const x of s.matchAll(/export\s*\{([^}]*)\}/g)) for (const n of x[1].split(",")) { const p = n.trim().split(/\s+as\s+/); if (p[0]) names.add((p[1] || p[0]).trim()); }
  exported[m] = names;
}
const walk = (d, out = []) => {
  for (const f of readdirSync(d)) {
    if (f.startsWith(".") || f === "node_modules" || f === "tests") continue;
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p, out); else if (/\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) && !f.endsWith(".d.ts")) out.push(p);
  }
  return out;
};
const uses = new Map();   // "mod\tname" -> Set(app)
let nApps = 0;
for (const app of readdirSync(apps).sort()) {
  const d = join(apps, app);
  if (app === "common" || !statSync(d).isDirectory() || !existsSync(join(d, "App.tsx"))) continue;
  nApps++;
  for (const f of walk(d)) {
    for (const m of readFileSync(f, "utf8").matchAll(/import\s*(type\s*)?\{([^}]*)\}\s*from\s*"(nsh[^"]*)"/g)) {
      if (m[1] || !(m[3] in MODS)) continue;
      for (let n of m[2].split(",")) {
        n = n.trim();
        if (!n || n.startsWith("type ")) continue;
        n = n.split(/\s+as\s+/)[0].trim();
        const k = `${m[3]}\t${n}`;
        if (!uses.has(k)) uses.set(k, new Set());
        uses.get(k).add(app);
      }
    }
  }
}
const rows = [...uses].map(([k, s]) => { const [m, n] = k.split("\t"); return { m, n, apps: s.size, ok: exported[m].has(n) }; })
  .sort((a, b) => b.apps - a.apps || a.m.localeCompare(b.m) || a.n.localeCompare(b.n));
const yes = rows.filter((r) => r.ok).length;
const weighted = rows.reduce((a, r) => a + r.apps, 0), wyes = rows.filter((r) => r.ok).reduce((a, r) => a + r.apps, 0);
let md = `${nApps} CrabOS apps; ${rows.length} distinct imports from NSH modules: **${yes} supported** (${Math.round((100 * wyes) / weighted)}% of uses).\n\n| Module | Name | Used by apps | Bloodcell |\n|---|---|---|---|\n`;
for (const r of rows) md += `| \`${r.m}\` | \`${r.n}\` | ${r.apps} | ${r.ok ? "yes" : "no"} |\n`;
const docPath = join(root, "docs/TSX.md");
const doc = readFileSync(docPath, "utf8");
const a = doc.indexOf("<!-- GENERATED:NSH -->"), b = doc.indexOf("<!-- /GENERATED:NSH -->");
if (a >= 0 && b > a) writeFileSync(docPath, doc.slice(0, a) + "<!-- GENERATED:NSH -->\n" + md + doc.slice(b));
console.log(`nsh coverage: ${yes}/${rows.length} names, ${wyes}/${weighted} uses, ${nApps} apps`);
