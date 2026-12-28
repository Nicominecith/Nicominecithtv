## 2.28.1
- Fix: the name in the top bar is never cut off

## 2.28.0
- webOS: open the current YouTube video in the TV's YouTube app
- Refreshed design
- More English texts, video titles stay untouched

## 2.27.0
- Glass design
- More English texts
- YouTube player: focus stays in the player, Back closes it

## 2.26.0
- Shorts: up/down (and CH+/-) on the TV remote scrolls to the next short
- Fix: sign-in dialog no longer stops waiting when its text changes (e.g. translation)
- Fix: IPK layout accepted by the webosbrew package check

## 2.25.0
- YouTube channel view: Videos / Shorts / Live, sorted by newest, popular or oldest
- Shorts player with up/down, swipe and mouse wheel
- YouTube mini player
- Subtitle and audio track selection
- Live chat: send button, input no longer covered by the player bar
- Ad blocking inside the YouTube player on desktop and Android (not possible on webOS)

## 2.24.1
- New Homebrew Channel description, screenshots and banner
- More English texts in YouTube mode

## 2.24.0
- YouTube uses the Twitch top bar, cards, sign-in dialog and alerts
- YouTube videos (new uploads, search, categories), category tiles
- In-app bell per channel: alerts for new videos

## 2.23.9
- Fix: YouTube sign-in calls the Netlify function directly (HTTP 400 missing form)

## 2.23.8
- Fix: Twitch→YouTube switch with the TV remote; start question appears after the boot animation and follows the app language

## 2.23.7
- Fix: player bar position (Bar/Leiste button) now works with the TV remote

## 2.23.6
- Fix: streams on PC (hls.js is loaded automatically where the browser cannot play HLS); Windows portable .exe build

## 2.23.5
- Fix: remote navigation in YouTube mode; first start asks Twitch or YouTube as default

## 2.23.4
- Fix: Homebrew "Invalid file checksum" (manifest now points to the exact release file)
- New banner and YouTube screenshot, updated description

## 2.23.3
- YouTube mode now looks like the Twitch view; clearer sign-in errors; privacy page updated

## 2.23.1
- Privacy policy page

## 2.23.0
- Fix: YouTube switch did nothing on webOS 5.x
- Twitch/YouTube toggle, live alerts, categories, keyboard only after OK

## 2.22.0
- YouTube mode: top bar switch, device code sign-in, live lists, search, player, live chat, subscribe, favorites

## 2.21.0
- AFK screen follows the app language, new animation
- All emojis rendered as SVG
- Full account name in the header
- Movable stream bar that no longer covers chat
- In-app update via Homebrew Channel service, chat opacity, stream clock

# Changelog

## 2.20.0 (release v1.9.0)
- New: the top bar no longer overflows the screen. The settings button is a real icon (the old emoji did not render on the TV) and the bar fits at any width, including after leaving a stream.
- New: on TVs the on-screen keyboard only opens after you press OK on a text field (search, chat, dialogs); Back/Enter closes it again. Phones and tablets are unchanged.
- New: chat commands reworked: one catalog with usage hints, hints while typing `/`, a **/ Commands** button in the player and a full, selectable command list in `/help` (mod commands for mods).
- New: GitHub Actions workflow builds the signed Android APK and the webOS IPK on every release and refreshes the Homebrew Channel manifest.
- New: Homebrew Channel listing with description, banner and screenshots (`repo/description.html`, `repo/assets/`).
- Fix: horizontal page shift after closing the player.
- Fix: removed emoji from texts that could not be displayed on the TV (settings hint texts now say "in Settings").

## 2.19.0 (release v1.8.0)
- New: live notifications for channels you follow on Twitch. A card with profile picture, name, stream title, category and "is now live" slides in at the top right for a few seconds, on every screen (including during playback).
- Uses the existing sign-in (Helix `streams/followed`, checked every 60 s). Streams already live at app start do not trigger a notification; stream IDs are remembered to avoid duplicates.
- Settings: "Live notifications" (on/off, saved), "Notification style" (overlay / automatic LG system toast / LG system only) and "Test live notification". This replaces the old favorites-only "Live alerts" toggle (same saved on/off value).

## 2.18.0 (release v1.7.0)
- New: language setting (Settings -> "Language"). English is the default, German is one click away. The app reloads after switching.
- Repository, README and changelog are now in English. The app keeps its German source strings and translates them at runtime (`i18n.js`).
- Repository description in the Homebrew Channel manifest is now English.

## 2.17.0 (release v1.6.0)
- New: update check. On startup (at most every 6 h) the app checks the configured repositories; a newer version shows a dialog and a bell on the gear button.
- New: Settings -> "System: Check for updates" (manual) and "Automatic update check" (on/off).
- New: Settings -> "Repositories": manage sources, add/remove custom repo links, add the repo to Homebrew Channel, open Homebrew Channel.
- New: `repo/nicotv.repo.json` (Homebrew Channel repository). `python3 tools/build.py ipk` updates version, size and SHA-256 automatically.
- Fix: Back key inside settings sub-pages goes up one level.
- Fix: update-check network requests have a timeout (no hanging on a bad connection).
- Fix: local storage writes during the update check are guarded (no crash if writing fails).

## 2.16.4
- Stream list: sort and filter dialogs (language, tags).

## 2.16.3
- Swipe a chat message to the right to reply to it (sends a real Twitch reply).
- Locked channel emotes (sub / follower / bits) are shown greyed out with a lock; tapping explains what is needed.
- New "Sub" button with a QR code to the channel's subscribe page.

## 2.16.2
- Long-press a chat message to copy it.
- Triple-tap a chat message to open the moderation menu (mods only).

## 2.16.1
- Emote menu: always list the channel's emotes (sub / follower / bits).
- AFK screen is centered (only a tiny anti burn-in drift remains).

## 2.16.0
- Custom AFK message (Settings -> "AFK message").
- Emote menu with Twitch, 7TV and BetterTTV tabs and search. The 7TV / BetterTTV tabs follow the corresponding settings.
- `/emotes` command and `E` shortcut.
- Added the `user:read:emotes` OAuth scope (re-login needed to see your own emotes).

## 2.15.0
- Original upstream version.
