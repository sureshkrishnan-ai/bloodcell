# Gallery (TSX)

Every Bloodcell component from TSX, each with a working demo, on the pages of the Blood gallery (Basic, Lists,
Inputs, Dates, Data, Feedback, Media, Layout, Menus, Effects, App). Each element is the Blood component (its
`cell.Ui` call), drawn by the same host as the Blood apps; see `docs/TSX.md`.

```sh
tools/tsx/build.sh apps/gallery-tsx bundle
./cell-demos ui apps/gallery-tsx/.bloodwork/app.js "Gallery" 1100 760
```
