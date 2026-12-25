# Toast

A short message at the bottom of the screen.

<figure class="shot"><img src="assets/shots/c-toast.webp" width="194" height="412" alt="Toast" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x). The toast sits at the bottom of the screen, under the button that showed it.</figcaption></figure>

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.col(cell.Layout { pad: 24.0 }) { mut ui =>
        ui.button("copy", "Copy")
    }
    ui.toast("Copied", s.copied)      // last: it draws over what comes before
}
fn on(mut s: Self, e: cell.Event) {
    s.copied = e.pressed("copy")      // any other press hides it
}
```

## Signature

```blood
pub fn Ui.toast(mut u: Ui, text: str, shown: bool)
```

The toast is a rounded dark box 28 points above the bottom, centred. It shows while `shown` is true. No key, no
events.

## Hiding it

A toast does not hide by itself. Hide it on the next event, as above, or after a while with a tick (Linux):

```blood
if s.copied { ui.every(2000) }                 // in view: one tick two seconds on
if e.ticked() { s.copied = false }             // in on
```

## In Bloodwork

Also on Bloodwork's Tool Palette: **Toast** on the Feedback page ([Bloodwork › Feedback › Toast](../bloodwork/palette-feedback.html#toast)). Its properties, events and form fields are there.

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android.

## Limits

- Fixed colours (`#3a3a3c` in dark, `#1c1c1e` in light, white text).
- Placed against the window (the form's root), whatever column you write it in.
