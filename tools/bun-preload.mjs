// Bun: resolve the app bundle's runtime imports to Bloodcell's modules (runtime/).
import { plugin } from "bun";
import { resolve } from "path";
const dir = resolve(import.meta.dir, "../runtime");
const map = { "nsh": "index.js", "nsh:rt": "rt.js", "nsh/base": "base.js", "nsh/base/plot": "plot.js", "nsh/desktop": "desktop.js", "nsh/mobile": "mobile.js" };
plugin({
  name: "bloodcell",
  setup(build) {
    build.onResolve({ filter: /^nsh(:rt|\/.*)?$/ }, (a) => {
      if (!map[a.path]) throw new Error(`Bloodcell has no module ${a.path}`);
      return { path: resolve(dir, map[a.path]) };
    });
  },
});
