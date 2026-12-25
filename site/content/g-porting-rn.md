# Porting a React Native screen

Bloodcell's core uses React Native's layout rules and style names, so much of a screen carries over. This page
says what maps and what does not.

## Two ways to port

| Port to | When |
|---|---|
| TSX on Bloodcell | keep the code: components, signals, styles stay; replace what is missing |
| Blood with `cell.Ui` | a rewrite: smaller, runs on Linux, Windows, macOS, the web and Android today; layout from rows and columns |

## Elements

| React Native | TSX on Bloodcell | Blood `cell.Ui` |
|---|---|---|
| `View` | `View` | `ui.col`, `ui.row` |
| `Text` | `Text` | `ui.label`, `ui.caption`, `ui.title` |
| `TextInput` | `Input` (base) | `ui.text_box` |
| `TextInput multiline` | `TextArea` | `ui.text_area` |
| `TextInput secureTextEntry` | `Input secureTextEntry` | `ui.password` |
| `ScrollView` | `Scroll` | `ui.scroll` |
| `FlatList` | `each` over rows in a `Scroll` | `ui.list` |
| `Image` | `Image` (`source`, `resizeMode`) | `ui.picture` |
| `Switch` | `Switch` (base) | `ui.switch` |
| `ActivityIndicator` | `ActivityIndicator` | `ui.spinner` |
| `Pressable`, `TouchableOpacity` | `View` with `onPress` | `ui.button`, `ui.link` |
| `Modal` | a full-size `View` with `position: absolute` | `ui.dialog`, `ui.sheet` |
| `Button` | `Button` (base) | `ui.button`, `ui.primary` |

## Styles

| Works | Does not |
|---|---|
| flex keys, `gap`, padding, margin, width/height and min/max, `%` sizes | `transform`, `zIndex`, `overflow`, `aspectRatio` |
| `position: absolute` with offsets | `position: relative` offsets |
| `backgroundColor`, `borderRadius`, `borderWidth`, `borderColor`, `opacity` | per-side borders, per-corner radii |
| `boxShadow` (blur only) | `shadowColor`, `shadowOffset`, `elevation` |
| `fontSize`, `fontWeight`, `textAlign`, `color` | `lineHeight`, `letterSpacing`, `fontFamily`, `textDecorationLine` |
| `StyleSheet`-like objects and arrays of styles | `StyleSheet.create` itself is not provided: use plain objects |

Full list: [Style keys](api-style.html).

## Events

| React Native | Bloodcell TSX | Blood |
|---|---|---|
| `onPress` | yes | `e.pressed(key)` |
| `onChangeText` | yes | `e.changed(key)`, `e.text` |
| `onLayout` | yes (Linux) | none |
| `onLongPress` | flagged, but sends `onPress` handlers only | none |
| `onSubmitEditing`, `onFocus`, `onBlur`, `onScroll` | not sent | none |

## APIs

| React Native | Bloodcell |
|---|---|
| `useState` | `signal` |
| `useEffect` | `effect` |
| `useMemo` | `computed` |
| `AsyncStorage` | `Storage` |
| `Clipboard` | `Clipboard` |
| `Appearance.getColorScheme()` | `colorScheme()` |
| `Dimensions.get("window")` | `windowSize()` |
| `Platform.select` | `platform.select` |
| `Animated` | `createAnimatedValue` jumps to its target (no frames) |
| `fetch` | not provided |

## A worked example

```tsx
// React Native
<View style={styles.row}>
  <Text style={styles.label}>Wi-Fi</Text>
  <Switch value={on} onValueChange={setOn} />
</View>
```

```blood
// Blood
ui.switch("wifi", "Wi-Fi", s.wifi)                 // the row, label and switch in one call
```
