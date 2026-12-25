# Password

A one-line field that shows dots.

<figure class="shot"><img src="assets/shots/c-password.webp" width="400" height="72" alt="Password" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.password("pin", s.pin, "Password")
```

```blood
if e.changed("pin") { s.pin = e.text.clone() }
```

## Signature

```blood
pub fn Ui.password(mut u: Ui, key: str, value: str, placeholder: str)
```

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | the real text (not the dots) in `e.text` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **PasswordBox** on the Inputs page ([Bloodwork › Inputs › PasswordBox](../bloodwork/palette-inputs.html#passwordbox)). Its properties, events and form fields are there.

## In TSX

```tsx
<Input value={pin()} secureTextEntry onChangeText={setPin} />
```

`secureTextEntry` becomes the prop `secure`.

## On each host

| Linux | Android |
|---|---|
| a field that shows one `•` per character; Bloodcell keeps the real text | Android's own password field (`TYPE_TEXT_VARIATION_PASSWORD`) |

## Limits

- **Linux:** typing at the end and deleting from the end work. Editing in the middle of the dots does not: the
  host keeps the characters for the dots that are left and adds what follows them.
- **Linux:** pasting into the middle has the same problem.
- No "show password" eye. Swap to a [text box](c-text-box.html) with a [toggle](c-toggle.html) if you need one.
