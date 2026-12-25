# Base components

Components from the base module (`nsh/base`). They are written in JavaScript from the runtime's elements and have
their own look (a blue accent, `#2f6fd0` light or `#5b8cc8` dark), separate from [cell.Theme](api-theme.html).

| Component | Props |
|---|---|
| `Input` | the `input` element: `value`, `placeholder`, `secureTextEntry`, `onChangeText`, `onChange`, `style` |
| `Select` | `items` (`{ value, title, disabled }` or strings; also `entries`, `options`), `value`, `onChange({ value })`, `onSelect(value)`, `searchable`, `disabled` |
| `Switch` | `value` (or `checked`), `onValueChange(on)` (or `onChange({ value })`), `disabled` |
| `Checkbox` | `checked` (or `value`), `onChange({ value })` (or `onValueChange(on)`), `disabled` |
| `RadioButton` | `selected` (or `checked`), `onPress`, `label`, `disabled` |
| `RadioGroup` | `items` (`{ value, label }`), `value`, `onChange({ value })`, `gap`, `horizontal` |
| `Slider` | `value`, `min` (0), `max` (1), `step`, `onValueChange(v)` / `onChange({ value })`, `tintColor`, `disabled` |
| `ProgressBar` | `value` 0 … 1 (or `progress`), `color` |
| `Button` | `title` or children, `onPress`, `disabled`, `variant` (`"primary"`), `style` |
| `Tabs` | `items` (`{ value, title }` or strings), `value`, `onChange({ value })` |
| `ToggleButton` | `value` (down), `onValueChange(on)`, `title` |
| `Scrollbar` | renders nothing (scroll views draw their own) |

```tsx
import { Button, Switch, Select } from "nsh/base";

<View style={{ gap: 12, padding: 16 }}>
  <Switch value={wifi()} onValueChange={(on) => wifi.set(on)} />
  <Select items={["Small", "Medium", "Large"]} value={size()} onChange={({ value }) => size.set(value)} />
  <Button title="Save" variant="primary" onPress={save} />
</View>
```

Charts: [Plot](c-plot.html) from `nsh/base/plot`.
