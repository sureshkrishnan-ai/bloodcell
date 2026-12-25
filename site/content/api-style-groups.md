# Style groups

An element has four sets of style keys. Operation `y id group key value` names the group.

| Group | TSX prop | Is |
|---|---|---|
| `s` | `style` | the element's style |
| `h` | `hoverStyle` | while the pointer is over it |
| `a` | `activeStyle` | while it is pressed |
| `c` | `contentStyle` | a scroll view's content |

## Hover and pressed

Only `backgroundColor` is read from `h` and `a`. Linux draws them; Android ignores them.

```tsx
<View style={{ backgroundColor: "#2c2c2e" }} hoverStyle={{ backgroundColor: "#3a3a3c" }}
      activeStyle={{ backgroundColor: "#48484a" }} onPress={go} />
```

## Scroll content

Read from `c`: `padding*`, `gap`, `flexDirection` (`row`), `flexWrap` (`wrap`), `alignItems`.

`FormOps.style` writes group `s` only; write the content style as a raw line with `FormOps.line`:

```blood
o.line("y\t2000\tc\tpadding\t4")         // scroll view 2000: 4 points around its content
```

In `cell.Ui`, [`ui.scroll`](c-scroll.html) sets the content's `gap` and `padding` from its Layout.

TSX apps use `contentStyle`.
