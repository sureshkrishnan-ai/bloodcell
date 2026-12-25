# Web view and video

```blood
ui.web_view("https://example.com", 300.0)
ui.video("asset:/intro.mp4", 220.0)
```

| | Android | GPU host (Linux, Windows, macOS, web) |
|---|---|---|
| [Web view](c-web-view.html) | Android `WebView`, JavaScript on, links open inside it | a placeholder box with the address |
| [Video](c-video.html) | `VideoView` with play, pause and seek controls | a placeholder box with the name |

On the web build, a web view could become an `<iframe>` and a video a `<video>` element placed over the canvas;
that is planned, not built.

## Not yet

- A web engine on Linux, Windows and macOS (WebKitGTK, WebView2, WKWebView) placed where the core says.
- Back and forward, the page's title, load events, messages between the page and the app, request headers,
  allowed hosts.
- Video controls from code (play, pause, position), events (ended, progress), audio-only playback.
- Video on the GPU host (a decoder feeding a texture, e.g. libmpv).
