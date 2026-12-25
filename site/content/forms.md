# Designing forms visually

Bloodcell apps can also be drawn instead of written. **Bloodwork**, the Blood IDE, has a form designer in the
classic RAD style: you place Bloodcell components from its Tool Palette on a form, set their properties in the
Object Inspector, double-click a button and write its handler in Blood. Bloodwork's form framework is called
**Visual Blood**.

<figure class="shot"><img src="assets/shots/bloodwork-ide.webp" width="1200" height="760" alt="Bloodwork with a form open" loading="lazy"><figcaption>Bloodwork: Structure and Object Inspector on the left, the form in the middle, the Tool Palette on the right.</figcaption></figure>

```blood
/// btn_order.on_click
fn btn_order_click(mut frmMain: MainForm) {
    frmMain.data.orders = frmMain.data.orders + 1
    frmMain.lbl_status = "Ordered ${frmMain.data.orders}"
}
```

A form is a `.form` file; Bloodwork turns it into plain Blood code that uses Bloodcell's components, so the same
form runs on Linux, Android, the web, Windows and macOS, and terminal forms run in a terminal.

**Everything about the IDE and Visual Blood is in [the Bloodwork docs](../bloodwork/index.html):**

| Bloodwork page | Covers |
|---|---|
| [Tutorial: a tip calculator](../bloodwork/tutorial.html) | a form app from an empty form to a running window |
| [Tool Palette](../bloodwork/palette.html) | every control, with its properties, events and fields |
| [Object Inspector](../bloodwork/inspector.html) | properties, the "…" editors and events |
| [Events and handlers](../bloodwork/events.html), [Fields at run time](../bloodwork/fields.html) | the code you write |
| [The .form file](../bloodwork/form-file.html) | the file format |
| [Run targets](../bloodwork/run-targets.html) | desktop, Android, web, Windows, macOS, iOS, terminal |

The component pages of this site say which Tool Palette entry each component is.
