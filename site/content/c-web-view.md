# Web view

A web page inside the screen.

<figure class="shot"><img src="assets/shots/c-web-view.png" width="694" height="598" alt="Web view on Android" loading="lazy"><figcaption>On Android (Pixel 3 XL), from examples/docshots. Showing example.com.</figcaption></figure>

```blood
ui.web_view("https://example.com", 300.0)
```

## Signature

```blood
pub fn Ui.web_view(mut u: Ui, url: str, height: f32)
```

| Argument | Meaning |
|---|---|
| `url` | an `http(s)` address, or `asset:/page.html` from the app's assets |
| `height` | the box in points |

No key, no events.

## On each host

| Linux | Android |
|---|---|
| **a placeholder**: a rounded box showing the address (Linux has no web engine here) | Android's `WebView` with JavaScript on; links open inside it |

On Android `asset:/page.html` loads `file:///android_asset/page.html`. The APK asks for the `INTERNET` permission.

## In Bloodwork

Also on Bloodwork's Tool Palette: **WebBrowser** on the Media page ([Bloodwork › Media › WebBrowser](../bloodwork/palette-media.html#webbrowser)). Its properties, events and form fields are there.

## Parts

The `web` element at the id (prop `src`), its address text at + 1.

## Limits

- No page events (loaded, title, navigation), no back and forward, no messages between the page and the app.
- The page loads again only when the address changes.
