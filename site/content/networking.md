# Networking

## Blood apps

Blood's own `http` package has HTTP/1.1 and HTTP/2 clients, TLS 1.3 and WebSockets, written in Blood. A Bloodcell
app can use it like any Blood package: add it with `blood pkg add http`, paste the `Dep` and `Grant` it prints into
`package.blood`, run `blood pkg lock`, and give the package the `.Net` capability.

Blood marks its TLS and cryptography as early and unaudited: do not send secrets over it yet.

A request in `on` blocks the window until it finishes. Until Bloodcell has background tasks, keep requests short
(a small JSON file) and show a [spinner](c-spinner.html) on the screen before you start, or fetch on a tick.

## TSX apps

`fetch` and `WebSocket` are not provided by the runtime yet.

## Pictures from the network

Not loaded by `ui.picture`; download them first ([Images and assets](images-and-assets.html)).

## Not yet

- Requests off the UI thread with the result as an event (`e.loaded(key)`), cancelling and timeouts.
- `fetch`, `FormData`, streaming and WebSocket in TSX.
- A list of hosts an app may reach, enforced by the host.
- On the web build, requests through the browser's `fetch`.

Until requests land, the [Weather app](app-weather.html) shows how an app can be built now and switched to real data later: its forecasts are simulated (`sky.blood`), behind the same shape a real forecast service would return.
