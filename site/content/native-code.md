# Native code (C)

Blood calls C directly, so a Bloodcell app can use any C library, or a platform API with a C interface, without a
bridge layer. Bloodcell itself does this for QuickJS and the GTK host.

## Declare the functions

An `extern service` lists C functions with their Blood types; `@target` limits each to the platforms that have it.

```blood
namespace myapp

/// libsensors, through a small C file of ours.
pub shareable extern service Sensors {
    @target(os = "linux")
    priv fn cpu_temp_raw() -> f64 = "myapp_cpu_temp";
}

pub fn cpu_temp() -> f64 needs { Sensors } { Sensors.cpu_temp_raw() }
```

## Link it

In `package.blood`, name the symbols the package may call and the C files and libraries to build with:

```blood
Package {
    name: "myapp"
    version: "0.1.0"
    entry: "myapp.main"
    caps: [.Fs]
    deps: [ ... ]
    ffi: Ffi {
        symbols: ["myapp_*"]
        linux: Link {
            c_sources: ["native/sensors.c"]
            libs: ["sensors"]
        }
    }
}
```

`main` provides the service (`provide { myapp.Sensors } { ... }`), and the rest of the app reads it through
`needs { Sensors }`, so tests can provide a fake one. Byte buffers pass as `[u8]` (pointer and length), numbers as
Blood's sized types. Blood's FFI guide (`blood guide ffi`) has the full rules: `fails { std.os.Errno }`, callbacks
(`allow_callbacks`), Objective-C selectors and `@objc_block`.

## Examples in Bloodcell

| Where | Calls |
|---|---|
| `src/js/quickjs.blood` + `native/quickjs/` | QuickJS: evaluate modules, call JS, read results |
| `src/hosts/gtk/` + `native/gtk/` | GTK 4 widgets (the first host) |
| `platforms/android/blood/jni.blood` | JNI, to and from Java, with no C of ours |

## On each platform

| Target | How C gets in |
|---|---|
| Linux | `c_sources` and `libs` under `linux: Link` |
| Android | the same C, built by the NDK's clang for arm64; Java through JNI |
| Windows, macOS | the bundle builds C sources on the target with clang (`windows:` / `macos:` links) |
| Web | C compiled to wasm alongside the app (no system libraries) |

## Not yet

- Swift and Kotlin helpers generated for you; today Java goes through JNI by hand and Objective-C through Blood's
  objc support.
- Prebuilt native libraries per platform in a package.
