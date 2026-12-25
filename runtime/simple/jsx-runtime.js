// JSX automatic runtime for Bloodcell: <X a={1}>kids</X> -> { type: X, props: { a: 1, children }, key }.
export { Fragment } from "./index.js";
export function jsx(type, props, key) { return { type, props: props || {}, key: key ?? null }; }
export const jsxs = jsx;
export const jsxDEV = jsx;
