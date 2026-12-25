# Terminal

A terminal-style view: lines of output in monospace with ANSI colours, following the end, and an input line with a
prompt. It runs nothing itself: your `on` answers each command. For consoles, logs, chat with a tool, a REPL.

See it live in the [Gallery](gallery.html) (Terminal).

```blood
fn answer(cmd: str) -> str {
    if cmd == "help" { "\u{1b}[32mdate\u{1b}[0m, \u{1b}[32mclear\u{1b}[0m" } else if cmd == "date" { "2026-12-24" } else { "\u{1b}[31mnot found:\u{1b}[0m ${cmd}" }
}

fn view(s: Self, mut ui: cell.Ui) {
    ui.terminal("term", s.out, s.cmd, 320.0)
}
fn on(mut s: Self, e: cell.Event) {
    if e.changed("term") { s.cmd = e.text.clone() }
    if e.submitted("term") {
        let c = e.text.trim()
        s.out = if c == "clear" { "" } else { "${s.out}\n$$ ${c}\n${answer(c)}" }
        s.cmd = ""
    }
}
```

## Signature

```blood
pub fn Ui.terminal(mut u: Ui, key: str, output: str, input: str, height: f32)
```

| Argument | Meaning |
|---|---|
| `output` | the lines shown; ANSI colour codes (the 16 colours, 256 colours, 24-bit colours, bold) become colours; other escape sequences are dropped |
| `input` | the input line's text (keep it in your state) |
| `height` | points tall; the output scrolls and follows its end |

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | typing: the input line in `e.text` |
| `e.submitted(key)` | Enter: the command in `e.text` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Console** on the Data page ([Bloodwork › Data › Console](../bloodwork/palette-data.html#console)). Its properties, events and form fields are there.

## Limits

- Not a terminal emulator: no cursor movement, no full-screen programs, no PTY. To run real commands, start them
  from `on` with your own code and append what they print.
- It shows the last 400 lines of `output`; it takes ten blocks of ids.
- No history with ↑ and ↓ (keep one in your state if you need it).
