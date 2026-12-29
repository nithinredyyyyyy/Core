# Capacitor native build requirements

The web app uses Node.js 22+ and npm. Run `npm ci` before building. Build the web assets before syncing them into a native project.

## Android

### Toolchain

- Android Studio Otter 2025.2.1 or newer (Capacitor 8 requirement).
- JDK 17 (Android Gradle Plugin 8.13 requirement). Android Studio's bundled JBR 17 is suitable.
- Android SDK Platform API 36, Android SDK Build-Tools 35.0.0 or newer compatible tools, Android SDK Platform-Tools, and Android SDK Command-line Tools.
- Optional: an API 36 emulator image or a physical Android device with USB debugging for runtime checks.
- Project Gradle wrapper: 8.14.3; Android Gradle Plugin: 8.13.0. Gradle 8.14.3 satisfies AGP 8.13's Gradle 8.13 minimum.
- App SDK settings: `compileSdkVersion = 36`, `targetSdkVersion = 36`, `minSdkVersion = 24`.

### Reproducible debug build

From the repository root in PowerShell:

```powershell
npm ci
npm run build
npx cap sync android
Push-Location android
.\gradlew.bat assembleDebug
Pop-Location
```

On macOS/Linux, replace the Gradle step with:

```sh
cd android
./gradlew assembleDebug
cd ..
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. Set `JAVA_HOME` to JDK 17 if Gradle cannot find the JDK. Set `ANDROID_HOME` or `ANDROID_SDK_ROOT` to the Android SDK location when building outside Android Studio.

For an interactive emulator/device launch, build/sync first, then use `npm run android` or Android Studio. A release APK/AAB additionally requires app signing configuration; signing keys must stay out of source control.

## iOS

### Toolchain and signing

- A Mac running a macOS version supported by the selected Xcode release.
- Xcode 26.0+ and Xcode Command Line Tools (Capacitor 8 requirement).
- iOS deployment target 15.0+ (the project currently sets 15.0 in its Xcode project settings).
- CocoaPods is not configured in this project; use the existing Xcode project/Swift Package Manager setup unless native plugins require Pods.
- A simulator can be used for an unsigned debug run. A physical device or App Store archive requires an Apple Developer team, signing certificate, and provisioning profile configured in Xcode.

### Reproducible sync and launch

On macOS:

```sh
npm ci
npm run build
npx cap sync ios
npx cap open ios
```

Select a simulator/device and run from Xcode. `npm run ios` invokes `cap run ios` and requires the same macOS/Xcode toolchain.

## Existing Capacitor identity

`capacitor.config.ts` sets `appName: "CORE ESPORTS"`, `webDir: "dist"`, Android's HTTPS scheme, and iOS automatic content inset. The application identifier remains `com.coreesports.app` across native project files to preserve the existing app identity. Changing it would create a different native app identity and should be planned separately.

## Public data connection

The native build is configured to read published tournament, match, standings, team and news data from the canonical Pages API using the native HTTP bridge. It never sends admin credentials through that bridge. Admin management stays in the authenticated web interface; offline/native network failures use the existing local catalogue fallback, with clear error handling. This must still be verified on real Android and iOS devices, including sharing and image downloads.

## Verification status in this environment

The Dec 29 Windows inventory shows Android Studio and its bundled JDK, Android SDK build-tools 36.0.0, and SDK platform 37.0. The project requires platform API 36, which was not installed, and JAVA_HOME/ANDROID_HOME were unset. ADB reported no connected device. Install the matching platform using Android Studio SDK Manager (with required licence acceptance), then set temporary environment variables for the build and test a connected device. iOS needs a Mac with Xcode. No native build or device pass is claimed.
