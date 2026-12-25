# FormOps

The builder behind every component. A `FormOps` collects [screen operations](operations.html) as text; each
recipe adds the elements of one component.

```blood
pub struct FormOps { out: str = "" }

pub fn FormOps.ops(o: FormOps) -> str
```

`cell.Ui` and designer forms both call these recipes; you can call them too, then hand the result to
[Ui.screen](api-ui-screen.html).

## Placing: designer or flow

Every recipe takes `parent, id, x, y, w, h`:

| `x` | Means |
|---|---|
| `x >= 0` | the designer's place: `position: absolute` at `left: x`, `top: y` inside `parent` |
| `cell.FLOW` (`-1.0`) | next in the parent's row or column (what `cell.Ui` uses) |

`w` or `h` below 0 means natural size.

```blood
pub const FLOW: f32 = -1.0
```

## The id scheme

| Id | Is |
|---|---|
| 1 | the form (the root) |
| k × 1000 | control k's own element |
| k × 1000 + 1 … + 999 | its parts |

A press on a part comes back as that part's id. `id / 1000 * 1000` finds the control; `id % 1000` the part. See
[Ids and parts](ids-and-parts.html) and the [table of part ids](api-formops-parts.html).

`cell.Ui` numbers its blocks from 2000 in the order components are written; the designer numbers controls from
2000 in the form's order.

## Pages

- [Building blocks](api-formops-basic.html): `form`, `create`, `add`, `style`, `prop`, `text`, `place`, `quit`.
- [Recipes](api-formops-recipes.html): every component.
- [Part ids](api-formops-parts.html).
