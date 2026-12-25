// What the runtime asks of the host (clipboard, focus, window), drained by the host each turn, and the gap log:
// every call to something Bloodcell does not do yet, once per kind.
export const requests = [];
const gaps = new Set();
export function gap(what) { if (!gaps.has(what)) { gaps.add(what); requests.push({ kind: "gap", what }); } }
globalThis.__cell.requests = () => { if (!requests.length) return ""; const s = JSON.stringify(requests); requests.length = 0; return s; };
globalThis.__cell.gaps = () => [...gaps].join("\n");
