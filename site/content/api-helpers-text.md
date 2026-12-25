# Text and item helpers

Small pure functions from the recipes.

| Function | Returns |
|---|---|
| `item_text(s: str) -> str` | the text of an item: `"star:Favourites"` gives `"Favourites"`. The part before the first `:` goes only when it is an icon-style name (lowercase letters, digits, `-`, `_`): `"Note: buy milk"` and `"Buy now: milk"` stay whole, `"todo:milk"` shows `"milk"`. |
| `initials(name: str) -> str` | `"Ada Lovelace"` gives `"AL"`: the first letter of up to two words, ASCII upper case |
| `depth_of(line: str) -> u64` | a tree line's level: leading spaces / 2 |
| `is_expanded(expanded: str, i: u64) -> bool` | whether line i is in an open set like `",2,5,"` |
| `tree_toggle(expanded: str, i: u64) -> str` | the open set with line i opened or closed |
| `page_of_part(part: u64, current: i64, pages: i64) -> i64` | the page a pagination part asks for, kept in 0 … pages − 1 |
| `alert_colour(kind: str) -> str` | `#0a84ff` info, `#30d158` success, `#ff9f0a` warning, `#ff453a` error |
| `is_picture(src: str) -> bool` | whether `src` ends in `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.bmp` |
| `css_colour(s: str) -> Option<Rgba>` | a CSS colour ([Look and colours](api-look.html)) |
| `matching(items: str, query: str) -> Vec<u64>` | the lines of `items` that contain `query` (any case): what the command palette and combobox list |
| `plain(s: str) -> str` | text without Markdown's `**`, `__` and `` ` `` |
| `swatch(i: u64) -> str` | the colour picker's swatch i (0 … 17; `#000000` past the end) |
| `chart_colour(colors: str, i: u64) -> str` | colour i of a comma-separated list, else the chart palette's |

## Trees in a form

```blood
/// btn_open_all.on_click
fn btn_open_all_click(mut frmMain: MainForm) {
    let lines = frmMain.tv_files_items.split("\n")
    let open = ""
    for i in 0..lines.len() {
        if i + 1 < lines.len() && cell.depth_of(lines[i + 1]) > cell.depth_of(lines[i]) {
            open = cell.tree_toggle(open, i)
        }
    }
    frmMain.tv_files_expanded = open
}
```

## Items with an icon name

Lists, segmented, select, tabs, menu, breadcrumb and steps show `item_text` of each line, so an item list written
for an icon-aware designer (`"folder:Documents"`) shows its words.
