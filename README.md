# NicominecithTV

A lean, standalone Twitch client web app (HTML/CSS/JS), optimized for the TV and mobile devices. Developed by Nicominecith and shipped as:

- **LG webOS** app (`.ipk`) for LG smart TVs
- **Android / Android TV** app (WebView shell, `.apk`)

The UI is available in **English (default) and German** - switch under Settings -> *Language*.

---

## Features

| Feature | Description & usage |
|---|---|
| **Custom AFK message** | Settings -> *AFK message* (max. 40 characters, empty = "AFK") |
| **Extended emote menu** | Twitch + 7TV + BetterTTV (via the emoji button next to the chat, the `E` key or `/emotes`) |
| **Dynamic tabs** | Disabling 7TV or BetterTTV in the settings hides the matching tabs |
| **Locked emotes with hint** | Sub / follower / bits emotes you cannot use are greyed out with a lock (tap for details) |
| **Sub button & QR code** | The star button opens a QR code for `twitch.tv/subs/<channel>` |
| **Copy messages** | Long-press a message |
| **Mod menu by gesture** | Triple-tap a message (moderators only) |
| **Reply to messages** | Swipe a message to the right |
| **Centered AFK screen** | With minimal anti burn-in protection |
| **Live notifications** | Overlay at the top right when a channel you follow goes live (Settings -> *Live notifications* / *Notification style*) |
| **Chat commands** | Type `/` in the chat for hints with usage, or press the **/ Befehle** (`/ Commands`) button in the player. `/help` opens the full list. |
| **Remote-friendly input** | On TVs the on-screen keyboard only opens after you press OK on a text field |
| **Update check** | Automatic on startup, or manually under Settings -> *System: Check for updates* |
| **Repositories** | Settings -> *Repositories*: manage update sources, add the repo to Homebrew Channel |
| **Language** | Settings -> *Language*: English / German |

> **Note on sign-in:** To show which emotes *you* own (and mark all others as locked), the app needs the `user:read:emotes` scope. Sign out and back in once after updating.

---

## Installing on LG webOS TVs

The app is **completely free**.

### Option A - Homebrew Channel (recommended, updates included)

1. Open Homebrew Channel -> Settings -> *Repositories* -> *Add repository*.
2. Enter: `https://raw.githubusercontent.com/Nicominecith/Nicominecithtv/main/repo/nicotv.repo.json`
3. Install **Nicominecith TV** from the app list. Updates show up there as an "Update" button.

You can also do step 1-2 from inside the app: Settings -> *Repositories* -> *Add to Homebrew Channel*.

### Option B - manual

1. Download the latest `.ipk` from the **[Releases tab](https://github.com/Nicominecith/Nicominecithtv/releases)**.
2. Enable **Developer Mode** on your LG TV (official webOS Developer app).
3. Connect your PC to the TV and install the app with the graphical **[webOS Dev Manager](https://github.com/webosbrew/dev-manager-desktop)** or with `ares-install` on the command line.

---

## Updates & repositories

- The app checks for updates automatically on startup (at most every 6 hours; toggle under Settings -> *Automatic update check*) and manually via *System: Check for updates*. A newer version shows a dialog and a bell on the gear button.
- Settings -> *Repositories* lists the update sources. Default: `https://raw.githubusercontent.com/Nicominecith/Nicominecithtv/main/repo/nicotv.repo.json`. You can add your own Homebrew Channel repository links (an `owner/repo` shorthand is also accepted).
- The app cannot install itself: the update dialog opens Homebrew Channel, where you press "Update".
- **Release workflow:** bump the version in `webos/` -> `python3 tools/build.py ipk` -> upload `dist/NicominecithTV_WebOS_based_TV.ipk` as a release asset (keep the file name, the repo links to it) -> commit and push `repo/`.

---

## Releases (GitHub Actions)

Publishing a GitHub release runs `.github/workflows/release.yml`, which

1. builds the webOS IPK and refreshes `repo/nicotv.repo.json` (Homebrew Channel manifest with the new hash),
2. builds the signed Android APK (`NicominecithTV.apk`, works on phones, tablets and Android TV),
3. attaches both files to the release and commits the refreshed `repo/` folder.

**To release:** bump the version in `webos/appinfo.json`, `webos/packageinfo.json`, `webos/control` and `APPV` in both `index.html` files, push to the default branch, then create a release (tag e.g. `v1.9.0`). You can also start the workflow manually from the Actions tab.

The APK is signed with the sideload key in `android/signing/` so updates install over each other. Use your own key by adding the secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD` and `ANDROID_KEY_ALIAS`.

## Homebrew Channel listing

The app page in Homebrew Channel (description, banner and screenshots) comes from `repo/nicotv.repo.json` (`shortDescription`, `fullDescriptionUrl`) and `repo/description.html`. The images live in `repo/assets/`; replace them with real TV screenshots using the same file names (`tools/make_assets.py` generates mock-ups).

---

## Security & transparency

This app is **100% safe and free of malware**.
- The entire source code is open in this repository.
- The app talks directly to the official APIs only (no hidden backend that collects data).

---

## Repository structure

```
android/www/   Web app for the Android APK (index.html + assets)
webos/         Web app + metadata for the webOS IPK
repo/          Homebrew Channel repository + listing page and images
android/       Android WebView project (app/) and sideload signing key (signing/)
.github/       Release workflow (IPK + APK)
tools/build.py Build helper (IPK)
tools/make_assets.py Listing graphics and Android icons
```

`android/www/index.html` and `webos/index.html` share the same code and only differ in the `<head>` (viewport and platform handling). UI strings are written in German in the source; `i18n.js` translates them to English at runtime (default) unless German is selected.

---

## Authentication & network access

Sign-in uses the official Twitch OAuth device-code flow (`id.twitch.tv`). The app connects directly to:
- **Twitch:** Helix API, GQL, Usher (streams), IRC chat, badges and emote CDN
- **7TV:** `7tv.io`, `cdn.7tv.app`
- **BetterTTV:** `api.betterttv.net`, `cdn.betterttv.net`
- **Google Fonts:** `fonts.googleapis.com`
- **GitHub (update check):** `raw.githubusercontent.com`

---

## Build & local development

Requirement: Python 3. The APK build additionally needs `openssl` in your `PATH`.

### Build the webOS IPK
```bash
python3 tools/build.py ipk
# -> writes the IPK to dist/ and refreshes repo/nicotv.repo.json
```

### Build the Android APK
```bash
cp -r android/www android/app/src/main/assets/www
gradle -p android :app:assembleRelease -PappVersionName=2.20.0 -PappVersionCode=22000
# -> android/app/build/outputs/apk/release/app-release.apk
```
Requires JDK 17, the Android SDK and Gradle 8.7+ (the GitHub workflow does all of this for you).

### Test locally in the browser
```bash
python3 -m http.server -d android/www
```
*Append `?m=phone` to the URL to force the phone layout.*

---

## License

Developed by Nicominecith. All rights reserved.
