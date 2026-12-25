# Glossary

| Word | Means |
|---|---|
| **app** | your state type implementing `cell.App` (`view` and `on`) |
| **block** | the 1000 ids a component owns: k × 1000 … k × 1000 + 999 |
| **core** | Bloodcell's tree, styles, layout and diff, in pure Blood |
| **content box** | a scroll view's inside, laid out with no limit along the scroll axis |
| **designer** | the Bloodwork's form editor |
| **element** | one node of the tree: `view`, `text`, `input`, `image`, … |
| **event** | what the user did, as a `cell.Event`: press, change, choose |
| **flow** | placing an element next in its parent's row or column (`cell.FLOW`), as opposed to a designer position |
| **form** | a screen made in the designer: a `.form` file and its generated Blood |
| **frame** | an element's box in window points, from layout |
| **host** | the platform part that shows frames and reports input: the Linux GPU host, the Android Mounter |
| **key** | the name you give a component; events name it back |
| **Look** | what drawing needs of an element, worked out from its style |
| **Metrics** | the table of character widths layout measures text with |
| **Mounter** | the Java class that turns operations into Android views |
| **natural size** | the size an element takes without a size of its own |
| **operation** | one line of the screen format: `c`, `a`, `t`, `p`, `y`, `R`, … |
| **part** | an element inside a component's block; its id says what was pressed |
| **recipe** | a `FormOps` function that writes one component as operations |
| **root** | element 1: the screen |
| **shortcut** | a key combination a screen binds with `Ui.shortcut`; it arrives as a press with its name |
| **slot** | where the tree keeps an element; frames are indexed by it |
| **step** | one call from Android's Java side into Blood: state and event in, state and screen out |
| **sync** | comparing a full screen with the tree and applying only the differences |
| **tick** | the timer event `Ui.every` asks for: `e.ticked()` |
| **theme** | the colours `cell.Ui` components use (`cell.Theme`) |
| **tree** | the core's copy of the screen |
| **Ui** | the screen being written in `view` (`cell.Ui`) |
