# Style keys

Every style key the core reads (`src/core/style.blood`). Keys use React Native's names. A key the core does not
know is kept in the tree but has no effect.

## Numbers

Lengths are points: `12` or `12px`. Sizes also take `%` of the parent (`50%`; `100%` and more means the whole
room). Anything else counts as unset.

## Groups

| Page | Keys |
|---|---|
| [Flex](api-style-flex.html) | `flexDirection`, `justifyContent`, `alignItems`, `alignSelf`, `flex`, `flexGrow`, `flexShrink`, `flexBasis`, `flexWrap`, `gap`, `rowGap`, `columnGap` |
| [Size](api-style-size.html) | `width`, `height`, `minWidth`, `maxWidth`, `minHeight`, `maxHeight` |
| [Spacing](api-style-spacing.html) | `padding*`, `margin*` |
| [Position](api-style-position.html) | `position`, `left`, `top`, `right`, `bottom`, `display` |
| [Colours](api-style-colours.html) | `backgroundColor`, `backgroundImage`, `color`, `tintColor`, `opacity` |
| [Borders and shadow](api-style-borders.html) | `borderRadius`, `borderWidth`, `borderColor`, `boxShadow` |
| [Text](api-style-text.html) | `fontSize`, `fontWeight`, `textAlign` |
| [Style groups](api-style-groups.html) | hover (`h`), pressed (`a`), scroll content (`c`) |

## Where styles come from

| App kind | Writes styles with |
|---|---|
| Blood (`cell.Ui`) | the components and [cell.Layout](api-layout.html); everything else through [Ui.screen](api-ui-screen.html) |
| Recipes | `FormOps.style(id, key, value)` |
| TSX | the `style`, `hoverStyle`, `activeStyle` and `contentStyle` props |

## Keys that have no effect yet

`transform`, `zIndex`, `overflow`, `aspectRatio`, `lineHeight`, `letterSpacing`, `textDecorationLine`,
`fontFamily`, `fontStyle`, per-side borders and corners, `direction`, transitions and animations.
