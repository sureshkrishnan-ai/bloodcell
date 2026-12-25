import { If, mount, signal, Text, View } from "cell";
import { Input } from "cell/base";

function App() {
  const name = signal("");
  return (
    <View style={{ gap: 12 }}>
      <Text>What is your name? (TSX)</Text>
      <Input value={name()} placeholder="Type your name" onChange={(v: string) => name.set(v)} />
      <Text>{name() ? `Hello, ${name()}! (${name().length} letters)` : "Hello, stranger."}</Text>
      <If when={name() !== ""}>
        <View onPress={() => name.set("")}>
          <Text>Clear</Text>
        </View>
      </If>
    </View>
  );
}

mount(App);
