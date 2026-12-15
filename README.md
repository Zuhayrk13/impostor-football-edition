# ⚽ Impostor: Football Edition

A one-phone, pass-it-around party game. Everyone gets the same secret football word (a player, club, manager, stadium, moment…) except the **impostor**, who has to bluff their way through.

**1,218 words across 18 categories**, each tagged Easy / Medium / Hard, researched and current as of December 2026.

## How to play
1. Enter everyone's names and choose how many impostors.
2. Pass the phone. Each player **holds the card** to see their word, lets go, and passes it on.
3. Go round giving one clue each, discuss, then vote on the impostor.
4. If caught, the impostor gets one guess at the word. Guess right and they still win.

## Android app (APK)
Download **[ImpostorFC.apk](ImpostorFC.apk)** on your Android phone, open it, and allow "Install unknown apps" when asked.

To rebuild it after changing the game (needs the Android SDK):
```bash
cd android && gradle assembleRelease && cp app/build/outputs/apk/release/app-release.apk ../ImpostorFC.apk
```

## Play it on your phone (web version, works on iPhone too)
It's a web app (PWA). Once it's hosted you can **Add to Home Screen**. It then opens full-screen like a normal app and works offline.

Free hosting with GitHub Pages: repo **Settings → Pages → Deploy from a branch →** pick the branch and `/ (root)` → Save. A minute later it's live at `https://<username>.github.io/impostor-football-edition/`.

## Editing the words
The words live in `reports/Football impostor game word lists.md` under `## Word lists` (`- Word | E/M/H`). After editing, rebuild `words.js`:

```bash
node build-words.js "reports/Football impostor game word lists.md"
```

The full research report (sources, 2025-26 season context, caveats) is in `reports/`, and the raw notes are in `research_notes/`.
