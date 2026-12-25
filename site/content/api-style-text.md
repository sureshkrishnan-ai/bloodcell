# Text keys

| Key | Values | Default |
|---|---|---|
| `fontSize` | points | 14 |
| `fontWeight` | `400`/`normal`, `500`, `600`, `700`/`bold` | 400 |
| `textAlign` | `left`, `center`, `right` (or `end`) | `left` |
| `color` | a colour | the host's text colour |

## Weights

The core keeps four faces: regular (below 500), medium (500), semibold (600), bold (700 and up).

| Host | Regular | Medium | Semibold, bold |
|---|---|---|---|
| Linux | Blood `ui`'s regular | medium | semibold, bold |
| Android | `sans-serif` | `sans-serif` | `sans-serif-medium` |

On Android `"bold"` counts as 700 and `"normal"` as 400, as in the core.

## Spans

A `text` inside a `text` is a run with its own style:

```tsx
<Text style={{ fontSize: 22 }}>0.62 <Text style={{ fontSize: 12 }}>mi</Text></Text>
```

Linux draws the runs side by side with their bottoms lined up. Android shows them in one `TextView` as styled
spans: each run's `color`, `fontSize` and a bold style for weights of 600 and up.

## Not supported

`lineHeight`, `letterSpacing`, `fontFamily`, `fontStyle`, `textDecorationLine`, `textTransform`, `numberOfLines`
(sent as a prop, not drawn).
