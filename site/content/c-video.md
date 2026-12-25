# Video

A video with play controls.

<figure class="shot"><img src="assets/shots/c-video.png" width="694" height="422" alt="Video on Android" loading="lazy"><figcaption>On Android (Pixel 3 XL), from examples/docshots. A test clip, paused on its first frame.</figcaption></figure>

```blood
ui.video("asset:/clip.mp4", 200.0)
```

## Signature

```blood
pub fn Ui.video(mut u: Ui, src: str, height: f32)
```

| Argument | Meaning |
|---|---|
| `src` | a file, an `asset:/` name, or a URL (`https://…`) |
| `height` | the box in points |

No key, no events.

## On each host

| Linux | Android |
|---|---|
| **a placeholder**: a black box showing ▶ and the name (no video player yet) | Android's `VideoView` with its own `MediaController`; it shows the first picture and waits for play |

On Android an `asset:/` video is copied out of the APK to the app's cache once (the player needs a file).

## In Bloodwork

Also on Bloodwork's Tool Palette: **MediaPlayer** on the Media page ([Bloodwork › Media › MediaPlayer](../bloodwork/palette-media.html#mediaplayer)). Its properties, events and form fields are there.

## Parts

The `video` element at the id (prop `src`), its name text at + 1.

## Limits

- No play, pause or seek from code; no events (ended, progress).
- A file that does not play shows an empty player.
