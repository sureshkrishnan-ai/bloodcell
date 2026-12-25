# One-time code

Boxes for a short code, one character each, like a sign-in code.

<figure class="shot"><img src="assets/shots/c-otp.webp" width="321" height="84" alt="One-time code" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.otp("code", s.code, 6)
```

```blood
if e.changed("code") {
    s.code = e.text.clone()
    if s.code.char_count() > 6 { s.code = first_chars(s.code, 6) }     // your own helper
}
```

## Signature

```blood
pub fn Ui.otp(mut u: Ui, key: str, value: str, length: i64)
```

| Argument | Meaning |
|---|---|
| `value` | what is typed so far |
| `length` | how many boxes, 1 … 12 |

Boxes are 48 points tall; the next box to fill has a 2-point border. Characters show large and semibold.

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | the whole text typed in `e.text` |

The field does not stop at `length`: keep only the first `length` characters yourself.

## In Bloodwork

Also on Bloodwork's Tool Palette: **OtpInput** on the Inputs page ([Bloodwork › Inputs › OtpInput](../bloodwork/palette-inputs.html#otpinput)). Its properties, events and form fields are there.

## On each host

The boxes are views; the typing goes to a transparent text field laid over them.

| Linux | Android |
|---|---|
| a Blood `ui` field over the boxes | an `EditText` over the boxes |

## Parts

The input at id + 1 (edits), box i at id + 10 + i × 4.

## Limits

- No number keyboard on Android.
