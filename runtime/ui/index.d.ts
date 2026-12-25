// Types of "cell", Bloodcell's TSX runtime. The components' props are generated (components.gen.d.ts) from
// tsx/spec.mjs, the same table the Blood side is generated from.
export * from "./components.gen";

/** What a component renders: elements, text, numbers, arrays of them; null / false / true render nothing. */
export type Child = Element | string | number | boolean | null | undefined | Child[];
export interface Element { readonly t: unknown; readonly p: unknown; readonly k?: unknown }

/** A cell.Event, as Blood apps get it: kind ("press", "change", "choose", ...), the component's key, text, index. */
export interface CellEvent { kind: string; key: string; text: string; index: number; err: string }

/** A canvas op: ["line", x1, y1, x2, y2, colour, width], ["rect", x, y, w, h, colour, lineWidth],
 * ["fill_rect", x, y, w, h, colour], ["circle", cx, cy, r, colour, width], ["fill_circle", cx, cy, r, colour],
 * ["arc", cx, cy, r, a0, a1, colour, width], ["pie", cx, cy, r, a0, a1, colour], ["text", x, y, text, colour, size],
 * ["polyline", colour, width, x, y, ...], ["fill_poly", colour, x, y, ...] */
export type PaintOp = (string | number)[];

/** Ui.style keys (React Native names) applied to the component after its call. */
export type Style = Record<string, string | number | undefined>;

/** What every element takes. */
export interface CommonProps {
  /** Its key (events name it); default: its place in the tree. */
  id?: string;
  key?: string | number;
  style?: Style;
  /** Utility classes (Ui.class): "text-lg font-bold", "hover:bg-[#e8ebe9]". */
  className?: string;
  shadow?: { blur?: number; dy?: number; alpha?: number };
  gradient?: { from?: string; to?: string; vertical?: boolean };
  clip?: boolean;
  /** Which body of the parent it goes in: "second" for a two-pane parent's second pane, a dock tab's name. */
  slot?: string;
  children?: Child;
  /** Every event of this component, as the Blood app gets it. */
  onEvent?: (e: CellEvent) => void;
}

/** cell.Layout of containers. */
export interface LayoutProps {
  gap?: number; padding?: number;
  align?: "" | "start" | "center" | "end"; justify?: "" | "start" | "center" | "end" | "between";
  bg?: string; radius?: number; grow?: boolean; width?: number; height?: number;
}
/** cell.TableView of a DataTable. */
export interface TableViewProps { sort?: number; desc?: boolean; selected?: number; checks?: boolean; checked?: string; empty?: string; height?: number }
/** cell.Glass of a Glass panel. */
export interface GlassLookProps { tint?: string; blur?: number; radius?: number; rim?: number; shadow?: number; backdrop?: string; pill?: boolean }

export declare const Fragment: (p: { children?: Child }) => Child;
export declare function createElement(type: unknown, props?: unknown, ...children: Child[]): Element;
export declare function useState<T>(init: T | (() => T)): [T, (next: T | ((prev: T) => T)) => void];
export declare function useReducer<S, A>(reducer: (s: S, a: A) => S, init: S): [S, (a: A) => void];
export declare function useMemo<T>(fn: () => T, deps?: unknown[]): T;
export declare function useCallback<T extends Function>(fn: T, deps?: unknown[]): T;
export declare function useRef<T>(v: T): { current: T };
export declare function useEffect(fn: () => void | (() => void), deps?: unknown[]): void;
export interface Context<T> { Provider: (p: { value: T; children?: Child }) => Element }
export declare function createContext<T>(def: T): Context<T>;
export declare function useContext<T>(ctx: Context<T>): T;
export declare function forceUpdate(): void;
export declare function mount(app: (props: any) => Child, props?: object): void;
export declare function quit(): void;
export declare function colorScheme(): "light" | "dark";

/** A failed Blood service call. */
export declare class HostError extends Error { call: string }
/** The app's own Blood services (CrabOS's host API shape): JSON in and out. */
export declare const host: {
  /** True when the app was built with Blood services. */
  available(): boolean;
  /** Runs after this frame is shown; resolves with the answer, rejects with a HostError. */
  call<T = unknown>(name: string, data?: unknown): Promise<T>;
  /** Answers now (quick calls). Throws a HostError. */
  callSync<T = unknown>(name: string, data?: unknown): T;
  /** Blood -> TSX pushes (cell.tsx_push); returns the unsubscribe. */
  on(name: string, fn: (data: any) => void): () => void;
};
export declare function onBlood(name: string, fn: (data: any) => void): () => void;
export declare function useBlood<T>(name: string, init: T): T;

export declare namespace JSX {
  type Element = import("./index").Element;
  interface ElementChildrenAttribute { children: {} }
  interface IntrinsicElements {}
}
