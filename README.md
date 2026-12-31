# ⚽ Impostor: Football Edition + 🌙 Squad Night

This repo holds three one-phone party apps:

- **Lakaz** (`family/`): 38 family games in English, French and Kreol Morisien. Download **[Lakaz.apk](Lakaz.apk)**.
- **Squad Night** (`party/`): 34 party games in one app. Download **[SquadNight.apk](SquadNight.apk)**.
- **Impostor: Football Edition** (the repo root): the original single game. Download **[ImpostorFC.apk](ImpostorFC.apk)**.

## 🏠 Lakaz (family edition)

38 pass-and-play games for all ages, no football. Everything (menus, rules, words, questions) is in English, French and Kreol Morisien, and each player can have their own language.

- **Words:** `family/data/words.js`, one per line: `emoji | English | French | Kreol | level | description EN | FR | KR`.
- **Questions, riddles, dares...:** `family/data/prompts.js`, `prompts2.js` and `teams.js` (team games), every text written `"English|French|Kreol"`.
- **Games:** `family/games/`. Each has illustrated steps (`how`), an example (`ex`) and one `run()` function.
- **Rebuild the APK:** `cd family/android && gradle assembleRelease && cp app/build/outputs/apk/release/app-release.apk ../../Lakaz.apk`

The Fredoka font is bundled under the SIL Open Font License (`family/fonts/LICENSE.txt`).

## 🌙 Squad Night

34 pass-and-play games for 2–20 friends on one phone, in six sections:

| Section | Games |
|---|---|
| 🕵️ Bluff & Deduction | Impostor (Classic / Close Call, Mr. White), Different Question, The Inside Man, Secret Brief, Shirt Swap, Matchdays, Dressing Room, Fake Fan Artist |
| 💬 Words & Clues | Echo Chamber, Through Ball, Intercept, Scout Report, VAR Check, Three Halves, Brow Ball |
| 🔥 Opinions & Debates | Pitch Dial, Team Sheet, Same Page, Blind Draft, Banter Battle, Deadline Day |
| 🧠 Quiz & Numbers | Fee Fight, Fake Pundit, Matchday Live Quiz, Grid Lock |
| ⚡ Action & Reflexes | Hot Ball, Steady Hands, Spot Kick, Mime the Moment, Terrace Hum, Snap Scout, Sketch Relay |
| 🧰 Squad Tools | Fingertip Kick-off, Red Card Roulette |

Most games have a ⚽ Football / 🌍 General / 🎲 Mix theme. Everything works offline. Steady Hands and Brow Ball's tilt mode use the motion sensor, Snap Scout uses the camera, and Terrace Hum's whisper mode uses the microphone (all optional, and the app asks first).

**Code layout:** `party/index.html` loads `data/` (word packs), `js/core.js` (screens, scoring, storage), `js/kit.js` (timers, tilt, drawing, mic), one file per game section in `games/`, then `js/app.js` (home, lobby, settings, game runner). Each game is one `async run(ctx)` function.

**Rebuild the APK** (needs the Android SDK):
```bash
cd party/android && gradle assembleRelease && cp app/build/outputs/apk/release/app-release.apk ../../SquadNight.apk
```

---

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
