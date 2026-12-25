# Inputs and checking values

Fields show what your state holds. Checking a value is code in `on` and a message in `view`.

## Text

```blood
ui.text_box("email", s.email, "you@example.com")
if s.email != "" && !s.email.contains("@") {
    ui.caption("That does not look like an email address")
}
```

```blood
if e.changed("email") { s.email = e.text.clone() }
```

## Numbers

A number field sends text. Parse it and keep the last good value:

```blood
if e.changed("age") {
    let n = std.num.parse_f64(e.text) ?? s.age
    s.age = if n < 0.0 { 0.0 } else if n > 130.0 { 130.0 } else { n }
}
```

When the user types something that is not a number, the field shows the old value again on the next screen.

## A form with a Save button

```blood
fn ok(s: Signup) -> bool { s.name.trim() != "" && s.email.contains("@") && s.agree }

fn view(s: Self, mut ui: cell.Ui) {
    ui.col(cell.Layout { gap: 10.0, pad: 20.0 }) { mut ui =>
        ui.text_box("name", s.name, "Name")
        ui.text_box("email", s.email, "Email")
        ui.password("pw", s.pw, "Password")
        ui.check("agree", "I agree to the terms", s.agree)
        if s.tried && !ok(s) { ui.alert("error", "Please fill in every field", "") }
        ui.primary("save", "Create account")
    }
}

fn on(mut s: Self, e: cell.Event) {
    if e.changed("name") { s.name = e.text.clone() }
    if e.changed("email") { s.email = e.text.clone() }
    if e.changed("pw") { s.pw = e.text.clone() }
    if e.pressed("agree") { s.agree = !s.agree }
    if e.pressed("save") { s.tried = true; if ok(s) { s.saved = true } }
}
```

`cell.Ui` has no disabled buttons: check in `on`, as here.

## Placing a message

A message that appears pushes what follows down. To keep the screen still, always write the line and leave it
empty: `ui.caption(if bad { "Too short" } else { "" })`. This also keeps the ids after it stable.

## Limits

- No input types (email, phone, number keyboard), no max length, no submit on Enter.
- No focus control: the user moves between fields by clicking or tapping.
- On Linux, password fields edit only at the end ([Password](c-password.html)).
