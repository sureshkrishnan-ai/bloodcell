# Utility classes

Short class names in the manner of Tailwind, for quick styling: `p-4 gap-2 flex-row items-center rounded-lg`.
The core turns the classes into ordinary [style keys](api-style.html) when it applies the screen, so they work the
same on every host and in Blood, TSX and screens written with `FormOps`.

## In Blood

`cell.Layout` takes `cls` for rows, columns and scroll views; `ui.class` gives classes to the component written
last (after a `col`, `row`, `card` or `scroll`, to that container).

```blood
ui.col(cell.Layout { cls: "p-6 gap-3" }) { mut ui =>
    ui.label("Inbox")
    ui.class("text-2xl font-bold")
    ui.row(cell.Layout { cls: "items-center gap-2 p-3 rounded-lg bg-[#1c1c1e] hover:bg-[#2c2c2e]" }) { mut ui =>
        ui.label("Unread")
        ui.spacer()
        ui.badge("${s.count}")
    }
    ui.primary("more", "One more")
    ui.class("rounded-full px-6")
}
```

`Layout`'s own fields (`gap`, `pad`, ...) are applied first, then `cls`; `ui.class` and
[`ui.style`](styling.html) come after the component's recipe, so they win over its defaults.

## In TSX

`class` or `className` (a string, or an array whose empty entries are skipped):

```tsx
<View className="flex-row items-center gap-2 p-3 rounded-lg bg-[#1c1c1e] hover:bg-[#2c2c2e]">
  <Text className="text-lg font-semibold">Unread</Text>
</View>
```

## With FormOps

```blood
o.style(id, "class", "p-4 rounded-xl bg-[#2c2c2e]")
```

## The classes

Numbers are steps of 4 points (`p-4` is 16), `[...]` gives any value, `0.5` steps work (`p-0.5` is 2).

| Classes | Style keys |
|---|---|
| `p-N px-N py-N pt-N pr-N pb-N pl-N` | `padding`, `paddingHorizontal`, ... |
| `m-N mx-N my-N mt-N mr-N mb-N ml-N` | `margin`, ... |
| `gap-N gap-x-N gap-y-N` | `gap`, `columnGap`, `rowGap` |
| `w-N h-N size-N min-w-N max-w-N min-h-N max-h-N basis-N` | sizes; also `w-full`, `w-1/2`, `w-[120]`, `w-px` |
| `flex-row flex-col flex-wrap flex-1 grow shrink-0` | flex keys |
| `items-start/center/end/stretch/baseline`, `self-*` | `alignItems`, `alignSelf` |
| `justify-start/center/end/between/around/evenly` | `justifyContent` |
| `absolute relative top-N right-N bottom-N left-N` | position |
| `hidden` | `display: none` |
| `bg-[#hex] bg-white bg-black bg-transparent` | `backgroundColor` |
| `text-xs sm base lg xl 2xl 3xl 4xl 5xl`, `text-[18]` | `fontSize` (12 … 48) |
| `text-[#hex] text-white text-black` | `color` |
| `text-left text-center text-right` | `textAlign` |
| `font-normal font-medium font-semibold font-bold font-mono` | `fontWeight`, `fontFamily` |
| `rounded rounded-sm/md/lg/xl/2xl/3xl/full/none`, `rounded-[10]` | `borderRadius` |
| `border border-0/2/4/8 border-[#hex]` | `borderWidth`, `borderColor` |
| `shadow-sm shadow shadow-md shadow-lg shadow-xl shadow-none` | `boxShadow` |
| `opacity-N` | `opacity` (N / 100) |
| `hover:...`, `active:...` | the same keys in the hover or pressed style group |

Unknown classes set nothing. When the classes change, the keys the old classes set are removed first.

## Not yet

- Tailwind's colour palette (`bg-blue-500`): write the colour in brackets, or use `cell.Theme` colours with `ui.style`.
- Theme tokens as classes (`bg-accent`).
- Responsive and platform prefixes (`md:`, `android:`, `dark:`).
- `classList` objects and a build-time check for misspelt classes.
- Gradients, transforms, transitions and animation classes (the core has no such styles yet: [Styling](styling.html)).
