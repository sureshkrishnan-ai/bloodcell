# Forms and the keyboard

## Fields are controlled

A field shows the value you pass; what the user types comes as `e.changed(key)` with the whole text in `e.text`.
Store it, or the next screen writes the old value back.

```blood
pub struct SignUp {
    name: str = ""
    email: str = ""
    pw: str = ""
    agree: bool = false
    sent: bool = false
}

fn email_ok(e: str) -> bool { e.contains("@") && e.contains(".") }

impl cell.App for SignUp {
    fn view(s: Self, mut ui: cell.Ui) {
        ui.shortcut("send", "mod+enter")
        ui.shortcut("clear", "escape")
        ui.col(cell.Layout { gap: 10.0, pad: 20.0 }) { mut ui =>
            ui.text_box("name", s.name, "Name")
            ui.text_box("email", s.email, "Email")
            if s.email != "" && !email_ok(s.email) { ui.caption("That does not look like an email address") }
            ui.password("pw", s.pw, "Password (8 or more)")
            ui.check("agree", "I agree to the terms", s.agree)
            ui.primary("send", "Create account")
            if s.sent { ui.alert("success", "Done", "Welcome, ${s.name}.") }
        }
    }
    fn on(mut s: Self, e: cell.Event) {
        if e.changed("name") { s.name = e.text.clone() }
        if e.changed("email") { s.email = e.text.clone() }
        if e.changed("pw") { s.pw = e.text.clone() }
        if e.pressed("agree") { s.agree = !s.agree }
        if e.pressed("clear") { s.name = ""; s.email = ""; s.pw = "" }
        if e.pressed("send") { s.sent = s.name != "" && email_ok(s.email) && s.pw.len() >= 8u64 && s.agree }
    }
}
```

Inputs: [text box](c-text-box.html), [text area](c-text-area.html), [password](c-password.html),
[search](c-search.html), [number](c-number.html), [one-time code](c-otp.html), [tag input](c-tag-input.html),
[combobox](c-combobox.html), [date picker](c-date-picker.html), [time field](c-time-field.html),
[shortcut input](c-shortcut-input.html). Checking values: [Inputs and checking values](g-inputs.html).

## Keyboard shortcuts

`ui.shortcut(name, combo)` binds a key combination for the screen; it arrives as `e.pressed(name)`. `mod` is Ctrl
on Linux and Windows, Cmd on macOS. See [Shortcuts and timers](api-shortcuts-timers.html). TSX apps use
`keymap.bind("mod+s", save)`.

## Focus and moving between fields

Tab moves to the next field on the GPU host; Android uses the keyboard's Next key. A text area keeps the keyboard
while you type across its lines.

## The on-screen keyboard

On Android fields are real `EditText` views: the system keyboard, autocorrect, selection, copy and paste and
scrolling the field into view are Android's own. Password fields use the password keyboard.

## Not yet

- Enter in a single-line field as an event (`onSubmit`); bind `mod+enter` or use a button.
- Focusing a field from code, reading or setting the selection and caret.
- Keyboard types (`email`, `number`, `phone`), autofill hints and the return key's label.
- Pasting images and files.
- Shortcuts on Android (hardware keyboards).
- A bar over the on-screen keyboard.
