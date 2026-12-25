# The Mounter

`platforms/android/java/dev/bloodcell/Mounter.java` applies screen operations to real Android views.

## Per step

1. Reads the frames (`id x y w h` lines, `S id x y w h` for scroll content).
2. Reads the operations (`c`, `a`, `t`, `p`, `y` with group `s`, `R`, `Q`) into nodes.
3. Builds the root: for every node, reuses the view it made for that id when the kind is the same, else makes a
   new one.
4. Sizes the root to the form, scaled down to fit the screen (never up), centred; paints the window the form's
   colour.
5. Removes views whose ids are gone.

`M` and `K` are ignored; `Q` finishes the activity.

## Views by kind

| Kind | View |
|---|---|
| `text` | `TextView`: single line, no font padding |
| `input` | `EditText`, single line, no background |
| `textarea` | `EditText`, multi-line, sentence capitals, gravity top |
| `checkbox`, `switch`, `radio` | `CheckBox`, `Switch`, `RadioButton`: no text, no padding, scaled into the box |
| `slider` | `SeekBar` (max 1000), centred on the box at its own height |
| `progress` | horizontal `ProgressBar` (max 1000) |
| `spinner` | small indeterminate `ProgressBar` |
| `image` (built-in icon) | `IconView` |
| `image` (picture) | `ImageView` |
| `scroll` | `ScrollView` / `HorizontalScrollView` around one `FrameLayout` |
| `view` | `FrameLayout` when frames are given; otherwise a `LinearLayout` row or column |

## Look

| Style | Becomes |
|---|---|
| `backgroundColor`, `borderRadius`, `borderWidth`, `borderColor` | a `GradientDrawable` |
| `padding*` | view padding, only when there are no frames (with frames, the boxes already include it) |
| `color`, `fontSize`, `fontWeight`, `textAlign` | `TextView` colour, size, `sans-serif` / `sans-serif-medium`, gravity |
| `tintColor` | widget tint lists |
| `$press` | a click listener sending the id |

Sizes are form points × density × the fit scale.

## Events

| Event | Sent |
|---|---|
| a click on a view with `$press`, or on a toggle | `press ID` |
| text changed in an `EditText` (not while applying) | `edit ID TEXT` |
| a `SeekBar` moved by the user | `edit ID VALUE` (`min + (max − min) × p / 1000`) |

## What it keeps

An `EditText` keeps its view (so its focus and cursor) while its id and kind stay; its text is set only when it
differs. Pictures are decoded once per `src`.

## Not read

Hover and pressed styles, content styles (frames cover them), `opacity`, `boxShadow`, the `K` (shortcuts) and `M`
operations.
