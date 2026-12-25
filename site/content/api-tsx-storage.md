# Storage and clipboard

## Storage

Keys and string values kept between runs. Every call returns a Promise.

| Call | Does |
|---|---|
| `Storage.getItem(key)` | the value, or `null` |
| `Storage.setItem(key, value)` | stores `String(value)` |
| `Storage.removeItem(key)` | removes it |
| `Storage.keys()` | all keys |
| `Storage.clear()` | removes everything |

```tsx
import { Storage } from "nsh";

const saved = await Storage.getItem("draft");
await Storage.setItem("draft", text());
```

The GPU host writes the whole store as JSON after any event that changed it. `cell-demos gpu` keeps it in
`~/.local/share/bloodcell-storage.json`: one file for every app run that way.

## Clipboard

| Call | Does |
|---|---|
| `Clipboard.writeText(t)` | asks the host to set the clipboard |
| `Clipboard.write({ text })` | the same |
| `Clipboard.readText()` | the host's clipboard text, or the last text written |
| `Clipboard.hasText()` | whether there is text |

Writes go to the host as a request; reading gives what the host set in `__cell_clipboard`, else the last text the
app wrote.

## For Blood apps

Blood apps use Blood's own standard library (`std.sys.Fs` and friends); Bloodcell adds nothing there.
