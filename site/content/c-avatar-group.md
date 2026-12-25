# Avatar group

Overlapping circles of initials, at most a few, then "+n" for the rest.

<figure class="shot"><img src="assets/shots/c-avatar-group.webp" width="138" height="66" alt="Avatar group" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.avatar_group("Ada Lovelace\nAlan Turing\nGrace Hopper\nMargaret Hamilton", 3, 34.0)   // AL AT GH +1
```

## Signature

```blood
pub fn Ui.avatar_group(mut u: Ui, names: str, limit: i64, size: f32)
```

| Argument | Meaning |
|---|---|
| `names` | one per line; each shows its [initials](api-helpers-text.html) |
| `limit` | how many circles before "+n" (at least 1) |
| `size` | each circle's width and height; they overlap by 30 % |

Circles take the chart palette's colours in turn, with a 2-point ring in `Theme.bg`; "+n" is grey (`#636366`). No
key, no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **AvatarGroup** on the Feedback page ([Bloodwork › Feedback › AvatarGroup](../bloodwork/palette-feedback.html#avatargroup)). Its properties, events and form fields are there.

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android.

See also: [Avatar](c-avatar.html).
