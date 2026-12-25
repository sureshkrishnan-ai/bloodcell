# Project layout

A Bloodcell app is an ordinary Blood package that depends on `cell`, whether it is written in Blood, drawn in the
designer, or written in TSX. There are three kinds of project; all three keep their settings (name, version,
capabilities) in **`package.blood`**. There is no separate JSON manifest.

| | Blood app | Form project | TSX app |
|---|---|---|---|
| Settings | `package.blood` | `package.blood` | `package.blood` |
| Code | `*.blood` | `*.form` + `*.blood` handlers + generated `gen/` | `App.tsx` and modules |
| Built into | a program / APK / wasm | the same | `app.js` (Bun), run by QuickJS |
| Pictures | `assets/` | `assets/` | `assets/` |
| Made by | `blood new app`, Bloodwork ▸ New ▸ Blood app | Bloodwork ▸ New ▸ Form app | by hand today; Bloodwork's TSX project type is planned |

## A Blood app

```
my-work/
  workspace.blood            Workspace { members: ["bloodcell", "apps/*"] }
  bloodcell/
  apps/notes/
    package.blood
    notes.blood              namespace notes: state, view, on, main
    assets/                  pictures named asset:/…
```

```blood
Package {
    name: "notes"
    version: "0.1.0"
    entry: "notes.main"
    caps: [.Fs]
    deps: [
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "bloodcell", source: .Path { path: "../../bloodcell" }, allow_ffi: true }
    ]
}
```

| Field | Why |
|---|---|
| `caps: [.Fs]` | `cell.run` reads pictures from files |
| `ui` dependency | the window and GPU drawing (Blood's own UI package) |
| `cell` dependency | Bloodcell, by a path inside the same workspace |

Run `blood pkg lock` once in the workspace after adding the dependencies.

## A form project

What the Bloodwork makes:

| File | Is | Edit it? |
|---|---|---|
| `package.blood` | the project | yes |
| `main.blood` | `fn main`: opens the main form | yes |
| `main_form.form` | the form the designer edits (JSON) | through the designer |
| `main_form.blood` | your data (`MainFormData`) and handlers | yes |
| `gen/main_form.gen.blood` | the form's fields, screen, presses and edits | never |
| `gen/main_form.host.gen.blood` | the form as a `cell.App` and its `main_form_run()` | never |
| `assets/` | pictures | yes |

See [The .form file](../bloodwork/form-file.html).

## A TSX app

```
apps/greeter-tsx/
  package.blood            name, version, caps (the same fields as a Blood app; see below)
  App.tsx                  the root component; calls mount(App)
  tsconfig.json            JSX settings and the runtime's module paths, for type checking
  app.js                   the built bundle (tools/build-tsx.sh), not edited
  assets/
```

```blood
Package {
    name: "greeter"
    version: "0.1.0"
    caps: [.Fs]
    deps: [ Dep { name: "bloodcell", source: .Path { path: "../.." }, allow_ffi: true } ]
}
```

**Why no JSON manifest.** A TSX app's settings are the same as a Blood app's (name, version, capabilities, the
packages it uses), and a TSX app will often grow Blood parts (services the TSX calls). Keeping one file means one
format, one lock and one place for capabilities. What JSON manifests carry elsewhere maps onto it:

| JSON manifest field | In Bloodcell |
|---|---|
| name, id, version, build | `Package { name, version }`; the Android id is `CELL_APP_ID` when building |
| window title and size | arguments to `cell.run`, or to `cell-demos gpu` for a TSX bundle |
| capabilities | `caps: [...]` |
| icon, theme, appearance | not yet (see [Roadmap](roadmap.html)) |

Today the TSX runner takes the title and size on its command line (`cell-demos gpu app.js runtime "Greeter" 480 640`)
and the example TSX apps in `apps/` have no `package.blood` yet; reading it is on the [Roadmap](roadmap.html).

## Pictures

`asset:/x.png` is read from `assets/x.png`. For a Blood app on Linux the folder is found from the **current
folder**, so run the app from its package folder. See [Pictures and assets](g-pictures.html).
