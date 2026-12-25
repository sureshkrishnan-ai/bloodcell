# Packages

Bloodcell apps are Blood packages, and they reuse code through Blood's package system. There is no separate
Bloodcell module format.

## Using a package

```blood
Package {
    name: "notes"
    version: "0.1.0"
    entry: "notes.main"
    caps: [.Fs]
    deps: [
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "bloodcell", source: .Path { path: "../../bloodcell" }, allow_ffi: true }
        Dep { name: "md", source: .Blood }
    ]
}
```

| Source | Is |
|---|---|
| `.Blood` | a package that ships with Blood (`ui`, `http`, `md`, `sql`, `image`, `svg`, `motion`, `tui`, ...: [the list](https://github.com/anomalyco/blood/tree/main/pkg)) |
| `.Path { path }` | a folder, usually in the same workspace |
| `.Git { ... }` | a repository at a commit (see `blood guide packages`) |

`blood pkg add <name>` prints the `Dep` (and any `Grant`) to paste; `blood pkg lock` writes `package.lock`, which
pins every package by hash. A dependency that calls C needs `allow_ffi: true`.

## Workspaces

Several apps and Bloodcell itself can share one `workspace.blood` and one lock:

```blood
Workspace { members: ["bloodcell", "apps/*"] }
```

## Sharing components

A package of components is an ordinary Blood package that depends on `cell` and exports functions taking
`mut ui: cell.Ui` ([Your own components](g-custom.html)). TSX components are ordinary modules bundled into the app.

## Capabilities travel with packages

A package says what it may touch (`caps`), and a dependency cannot do more than its `Dep` allows, so adding a
package never silently grants it the network or the file system ([Sandbox and capabilities](sandbox-and-capabilities.html)).

## Not yet

- A registry of Bloodcell component packages.
- Signed packages that add screens to an installed app ([Updates and extensions](updates-and-extensions.html)).
