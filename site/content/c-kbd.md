# Key cap

A key on the keyboard, for showing shortcuts.

<figure class="shot"><img src="assets/shots/c-kbd.webp" width="196" height="58" alt="Key cap" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.row(cell.Layout { gap: 4.0, align: "center" }) { mut ui =>
    ui.caption("Press")
    ui.kbd("Ctrl")
    ui.kbd("K")
}
```

## Signature

```blood
pub fn Ui.kbd(mut u: Ui, text: str)
```

A box 22 points tall, `Theme.field` with a 1-point `Theme.raised` border, the text 12 points semibold. No key, no
events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **KeyCap** on the Feedback page ([Bloodwork › Feedback › KeyCap](../bloodwork/palette-feedback.html#keycap)). Its properties, events and form fields are there.

## On each host

A box and text: the same on Linux, Windows, macOS, the web and Android.

See also: [Shortcuts and timers](api-shortcuts-timers.html).
