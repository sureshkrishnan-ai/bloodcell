# Picture

A picture from a file or the app's assets: png, jpeg, webp, gif or bmp.

<figure class="shot"><img src="assets/shots/c-picture.webp" width="364" height="156" alt="Picture" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.picture("asset:/photo.jpg", 120.0, 90.0, "cover")
```

## Signature

```blood
pub fn Ui.picture(mut u: Ui, src: str, w: f32, h: f32, fit: str)
```

| Argument | Meaning |
|---|---|
| `src` | a file path, or `asset:/name.png` from the app's `assets/` folder |
| `w`, `h` | the box in points |
| `fit` | `"contain"`: all of the picture inside the box; `"cover"`: fill the box |

No key, no events.

## Where pictures come from

| `src` | Linux | Android |
|---|---|---|
| `asset:/x.png` | `assets/x.png` under the current folder (Blood apps) or next to the bundle (TSX apps) | the APK's `assets/` (`CELL_ASSETS` when building) |
| `/path/x.png` | read from the file system | read from the file system |

`cell.run` reads pictures with `std.sys.Fs`, so `main` provides `std.sys.SystemFs` and `package.blood` declares
`caps: [.Fs]`. See [Pictures and assets](g-pictures.html).

## In Bloodwork

Also on Bloodwork's Tool Palette: **Image** on the Basic page ([Bloodwork › Basic › Image](../bloodwork/palette-basic.html#image)). Its properties, events and form fields are there.

## In TSX

```tsx
<Image source="asset:/photo.jpg" resizeMode="cover" style={{ width: 120, height: 90 }} />
```

`source` and `src` are the same prop.

## On each host

| | Linux | Android |
|---|---|---|
| Decoding | Blood's `image` package, uploaded to the window once per file | `BitmapFactory`, once per file |
| `contain` | scaled to fit, centred | `FIT_CENTER` |
| `cover` | scaled to fill the box, centred, cropped | `CENTER_CROP` (fills and crops) |
| `stretch` | stretched to the box | `FIT_XY` |
| Radius | clipped to the radius | clipped to the radius |

## Limits

- A file that cannot be read or decoded shows as an empty box.
- No remote (http) pictures. No load events.
