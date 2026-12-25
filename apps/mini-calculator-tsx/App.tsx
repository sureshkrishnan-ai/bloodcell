// A small calculator on Bloodcell: TSX, native widgets (GTK on Linux).
import { Each, mount, signal, Text, View } from "cell";

type Key = { label: string; kind: "fn" | "num" | "op"; wide?: boolean };

const ROWS: Key[][] = [
  [{ label: "C", kind: "fn" }, { label: "±", kind: "fn" }, { label: "%", kind: "fn" }, { label: "÷", kind: "op" }],
  [{ label: "7", kind: "num" }, { label: "8", kind: "num" }, { label: "9", kind: "num" }, { label: "×", kind: "op" }],
  [{ label: "4", kind: "num" }, { label: "5", kind: "num" }, { label: "6", kind: "num" }, { label: "−", kind: "op" }],
  [{ label: "1", kind: "num" }, { label: "2", kind: "num" }, { label: "3", kind: "num" }, { label: "+", kind: "op" }],
  [{ label: "0", kind: "num", wide: true }, { label: ".", kind: "num" }, { label: "=", kind: "op" }],
];

const COLORS = {
  fn: { bg: "#a5a5a5", fg: "#000000" },
  num: { bg: "#333333", fg: "#ffffff" },
  op: { bg: "#ff9f0a", fg: "#ffffff" },
};

function show(x: number): string {
  if (!Number.isFinite(x)) return "Error";
  const s = String(Number(x.toPrecision(12)));
  return s.length > 12 ? x.toExponential(6) : s;
}

function apply(a: number, op: string, b: number): number {
  switch (op) {
    case "+": return a + b;
    case "−": return a - b;
    case "×": return a * b;
    case "÷": return a / b;
    default: return b;
  }
}

function App() {
  const display = signal("0");
  const acc = signal(0);
  const op = signal("");
  const fresh = signal(true);

  const press = (k: Key) => {
    const d = display();
    if (k.kind === "num") {
      if (k.label === ".") {
        if (fresh()) { display.set("0."); fresh.set(false); }
        else if (!d.includes(".")) display.set(d + ".");
      } else if (fresh() || d === "0") { display.set(k.label); fresh.set(false); }
      else if (d.length < 12) display.set(d + k.label);
      return;
    }
    if (k.label === "C") { display.set("0"); acc.set(0); op.set(""); fresh.set(true); return; }
    if (k.label === "±") { display.set(show(-Number(d))); return; }
    if (k.label === "%") { display.set(show(Number(d) / 100)); fresh.set(true); return; }
    // + − × ÷ =
    if (!fresh() || k.label === "=") {
      const r = apply(acc(), op(), Number(d));
      acc.set(r);
      display.set(show(r));
    }
    op.set(k.label === "=" ? "" : k.label);
    fresh.set(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#000000", padding: 12, gap: 10 }}>
      <Text style={{ color: "#ffffff", fontSize: 56, textAlign: "right", paddingTop: 24, paddingRight: 8 }}>
        {display()}
      </Text>
      <Each of={ROWS}>
        {(row) => (
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Each of={row()}>
              {(k) => (
                <View
                  onPress={() => press(k())}
                  style={{
                    flex: k().wide ? 2 : 1,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: COLORS[k().kind].bg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: COLORS[k().kind].fg, fontSize: 26 }}>{k().label}</Text>
                </View>
              )}
            </Each>
          </View>
        )}
      </Each>
    </View>
  );
}

mount(App);
