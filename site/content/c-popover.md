# Popover

A raised card with a title, text and × to close it.

<figure class="shot"><img src="assets/shots/c-popover.webp" width="316" height="113" alt="Popover" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.popover("tip", s.tip, "Tip", "Press Ctrl+K for the command palette.", 280.0)
```

```blood
if e.pressed("tip") { s.tip = false }
```

## Signature

```blood
pub fn Ui.popover(mut u: Ui, key: str, open: bool, title: str, text: str, w: f32)
```

| Argument | Meaning |
|---|---|
| `open` | shown while true |
| `w` | the card's width in points |

The card is `Theme.raised` with a 1-point border, padding 14 and a shadow.

## Events

| Event | When |
|---|---|
| `e.pressed(key)` | × was pressed. Set `open` to false. |

## Where it sits

| Where | Popover |
|---|---|
| `cell.Ui` | **in the flow** where you write it: it takes room and pushes what follows down |
| Designer form | where you put it, floating over the controls under it |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Popover** on the Feedback page ([Bloodwork › Feedback › Popover](../bloodwork/palette-feedback.html#popover)). Its properties, events and form fields are there.

## On each host

Boxes, text and an icon. Linux draws the shadow; Android does not.

## Parts

The card at the id, title at + 2, × at + 5, text at + 8.

## Limits

- Not anchored to another component: it does not point at anything or follow it.
- A press outside does not close it.
