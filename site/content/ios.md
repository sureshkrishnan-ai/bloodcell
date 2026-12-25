# iOS

Status: **Blood supports iOS** (`blood build --target ios-arm64`; drawing with Metal through Blood ui's `ui.ios` surface). The build needs Xcode's iPhone SDK, so an iOS app is finished on a Mac; it has not been run on a device yet.

## How it works

Blood ui already has an iOS surface (`ui.ios.Surface`, a `BloodViewController`) that draws with Metal, the same
way the GPU host draws on macOS. A Bloodcell iOS app is:

1. the app, Bloodcell's core and the GPU host compiled by Blood for `arm64-apple-ios`;
2. Blood ui's view controller in a small Xcode project;
3. a script like the Android one (`tools/ios/build-app.sh`) that makes an `.app` and signs it.

A second step, as on Android, could place real UIKit views (`UILabel`, `UITextField`, `UISwitch`) where the core
says, through Blood's Objective-C support.

## Not yet

Everything: the build script, signing, TestFlight, safe areas, the keyboard, a device to test on.
