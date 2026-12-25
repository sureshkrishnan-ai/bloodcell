# Windows

Status: **builds, not yet run on Windows.** Blood compiles the app with Blood ui's Direct3D 12 host to LLVM IR
here; the bundle is finished on the Windows machine.

## Build

```sh
sh tools/desktop/build-bundle.sh path/to/app windows-x64      # or windows-arm64
```

On Windows: install LLVM (clang) and Visual Studio Build Tools (for the Windows SDK), then in the bundle run
`powershell -ExecutionPolicy Bypass -File bootstrap.ps1`. Keep `assets/` beside the program.

## Not yet

- An installer (MSIX), an icon in the program, code signing.
- Trying it on a Windows machine and measuring it.
- Windows' own controls; Bloodcell draws its own with Direct3D 12.
