## 2.19.1
- Reworked the ban/timeout overlay into a smoother, lightweight lock animation for TV screens.
- Kept the ban overlay animated in performance mode without re-enabling other expensive effects.
- Added an explicit launcher visibility setting and a clearer Homebrew Channel app description.

# Changelog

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
