# Look and colours

What drawing needs of an element, worked out from its style when it changes (`look_of` in
`src/core/style.blood`).

```blood
// the fields, grouped by use
pub struct Look {
    row: bool                       // flexDirection row
    w: Len, h: Len                  // width, height
    flex: f32, shrink: f32, basis: f32, wrap: bool
    gap: f32
    pad: Edges, margin: Edges
    align: Align, stretch: bool, justify: Justify, self_align: str, align_items: str
    bg: Option<Rgba>, hover_bg: Option<Rgba>, active_bg: Option<Rgba>
    color: Option<Rgba>, tint: Option<Rgba>
    font: f32, face: u8, text_align: TextAlign
    radius: f32, border_w: f32, border: Option<Rgba>, opacity: f32, shadow: f32
    min_w: f32, max_w: f32, min_h: f32, max_h: f32
    absolute: bool, left: f32, top: f32, right: f32, bottom: f32
    hidden: bool                    // display none, or visible false
    press: bool                     // $press
    content_pad: Edges, content_gap: f32, content_row: bool, content_wrap: bool
    content_align: Align, content_stretch: bool
}
```

## Types

```blood
pub enum Len { Auto, Pt(f32), Full, Pct(f32) }          // "100%" and more is Full
pub enum Align { Start, Center, End }
pub enum Justify { Start, Center, End, SpaceBetween, SpaceAround, SpaceEvenly }
pub enum TextAlign { Left, Center, Right }
pub struct Edges { left: f32, top: f32, right: f32, bottom: f32 }
pub struct Rgba { rgb: u32, a: f32 }                    // 0xRRGGBB and alpha 0 … 1

pub const FACE_REGULAR: u8 = 0u8
pub const FACE_MEDIUM: u8 = 1u8
pub const FACE_SEMIBOLD: u8 = 2u8
pub const FACE_BOLD: u8 = 3u8
```

## css_colour

```blood
pub fn css_colour(s: str) -> Option<Rgba>
```

Reads `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()` and `rgba()` (commas, spaces or `/`), `transparent`,
`white`, `black`, and the first colour of a gradient. `""`, `none` and anything else give `.None`.

```blood
let c = cell.css_colour("#dc1f3a") ?? cell.Rgba {}      // Rgba { rgb: 0xdc1f3a, a: 1.0 }
```

Unset lengths are -1 in `left`/`top`/`right`/`bottom` and `basis`; 0 in min and max (0 max means none).
