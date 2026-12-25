# Tree

The core's copy of the screen: every element with its tag, text, props and styles, and a worked-out
[Look](api-look.html).

```blood
pub struct Tree {
    elems: Vec<Elem>
    root: u64
    keys: Vec<str>              // shortcuts from operation K
    dark: bool                  // operation M
    icons: Map<str, Icon>
    assets: str                 // the assets folder pictures are read from
    wanted_images: Vec<str>     // pictures for the host to load
    images: Map<str, u64>       // host handles, by src
    quit: bool                  // operation Q
    metrics: Metrics            // text widths
    version: u64                // bumped by every change
    …
}
```

## Applying operations

```blood
pub fn Tree.apply_ops(mut t: Tree, ops: str)
```

Applies [screen operations](operations.html), one per line, without any host service, then works out the Look of
every element they touched. Unknown operations are skipped. A built-in icon is parsed as soon as an `image` names
it; a picture is added to `wanted_images` for the host.

## Elements

```blood
pub struct Elem {
    alive: bool
    tag: str
    text: str                   // a #text's text
    parent: u64
    kids: Vec<u64>
    props: Map<str, str>
    style: Map<str, str>
    hover: Map<str, str>
    active: Map<str, str>
    content: Map<str, str>      // a scroll view's content style
    look: Look
    segs: Vec<Seg>              // a plot's strokes
}
```

## Ids and slots

Apps choose element ids freely; the tree keeps elements in dense **slots**.

| Function | Is |
|---|---|
| `Tree.slot(mut t, id) -> u64` | the slot of `id`, made when new (0 for id 0) |
| `Tree.find(t, id) -> u64` | the slot of `id`, or 0 |
| `Tree.id_of(t, slot) -> u64` | the app's id of a slot |
| `Tree.text_of(t, slot) -> str` | the text an element shows (its `#text` children, joined) |

Frames from [Tree.layout](api-layout-engine.html) are indexed by slot: `frames.frames[t.find(id)]`.

## Other functions

| Function | Is |
|---|---|
| `Tree.sync(mut t, ops) -> str` | apply a full screen as a diff: [Tree.sync](api-tree-sync.html) |
| `Tree.layout(t, w, h, m) -> Frames` | lay the tree out: [Tree.layout](api-layout-engine.html) |
| `Tree.natural(t, slot, room_w, room_h, m) -> Size2` | one element's natural size |
| `is_widget(tag) -> bool` | `checkbox`, `radio`, `switch`, `slider`, `progress`, `spinner` |
