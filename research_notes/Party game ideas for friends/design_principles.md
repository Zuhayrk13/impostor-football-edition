# Design Principles of Great In-Person Party Games (4+ players)

Research note: web *fetching* was blocked in this session (boardgamedesignlab.com, mechanicsofmagic.com, wikipedia.org all failed to resolve), so findings below are taken from search-result summaries rather than full page reads. Rules details from third-party rules sites vary by edition; flagged where sources disagree. Items written from general design knowledge (not verified this session) are placed under Inferences or Gaps and labelled.

## 1. What makes hidden-role / social-deduction games work?

### Takeaway
The engine is a deliberate information asymmetry: an informed minority vs. an uninformed majority, with enough clues to suspect but never enough to be certain, so talking/reading people fills the gap. For word-based impostor games, balance comes from (a) ratio of impostors to players, (b) what the impostor gets (nothing, a hint, or a "close but different" word), and (c) a "last-chance guess" that lets a caught impostor still win.

### Cited Findings
- Genre template from Mafia: (1) informed minority vs. uninformed majority, (2) roles assigned secretly, (3) a mechanic letting the evil team secretly impede the good team. — [Medium: On Games – Social deduction](https://medium.com/@zaxayon/on-games-part-2-social-deduction-games-cf4212740a92)
- Compensation logic: villagers have more players/votes; Mafia compensates with more information and the power to kill. "This asymmetry is what drives the entire game." — [Medium: On Games](https://medium.com/@zaxayon/on-games-part-2-social-deduction-games-cf4212740a92)
- Games deliberately give "some information to make some deductions, but not enough information to make game-winning deductions with certainty"; the gap is bridged socially. — [Social deduction game (Wikipedia, via search)](https://Www.Wikipedia.org/wiki/Social_deduction_game)
- Secret Hitler analysis: the most compelling roles (Seer, Merlin) are those that change how information flows; the policy deck hides cards so no one has perfect information. — [Hidden Information in Secret Hitler](https://medium.com/@tommygents/hidden-information-in-secret-hitler-f71d0251ee82); [Designing the policy deck](https://medium.com/@tommygents/designing-the-policy-deck-in-secret-hitler-827a0f7d165c)
- One blog suggests ~1/3 informed to 2/3 uninformed as a rule of thumb (single-source, not a standard). — [Minifiniti: Designing hidden roles](https://minifiniti.pages.dev/blogs/game-talk/designing-games-hidden-roles/)
- Undercover-style roles: Civilians share a word; Undercover gets a slightly different word; Mr. White gets no word. Civilians win by eliminating all Undercovers/Mr. Whites; impostors win by reducing Civilians to one. Mr. White can win by guessing the Civilians' word. — [Yanstar Studio: Undercover how to play](https://yanstarstudio.com/undercover-how-to-play); [Undercover FAQ](https://yanstarstudio.com/undercover-faq)
- Special roles (Lovers, Revenger) only unlock from 5 players in the Undercover app. — [Undercover Special Roles](https://yanstarstudio.com/undercover-special-roles)
- Impostor-count guidance from one app: 3–4 players → 1 impostor, no Mr. White; 5–8 → 1 impostor + optional Mr. White; 9–14 → 2 impostors; 15–20 → 3–5 impostors. Mr. White gets one guess after being voted out; correct guess wins. — [TOZ app: Imposter](https://toz-app.com/en/games/imposter)
- Spyfall tension: non-spies must prove they know the location without revealing it; too explicit helps the spy, too vague looks suspicious. The spy's location guess is blind unless answers leak clues; one consistently-too-obvious player "can ruin the whole game." — [Cardsrealm Spyfall review](https://board.cardsrealm.com/it-ch/articles/spyfall-review-a-game-in-which-bluffing-makes-a-difference); [Medium critical play: Spyfall](https://medium.com/game-design-fundamentals/critical-play-spyfall-4f1c5e561b67)
- Spyfall scoring varies by source (e.g., spy correct guess = 2 pts; agents 1 pt each otherwise). — [Zatu Spyfall review](https://zatu.com/blogs/reviews/spyfall-review); [Meeple Like Us](https://www.meeplelikeus.co.uk/spyfall-2014/)
- Insider: Master knows the word, a secret Insider also knows it, Commons don't. Phase 1: everyone asks yes/no questions with a ~5-minute timer; if word is not found, *everyone* loses. Phase 2: timed discussion to find the Insider, then vote. A too-easy word "really ruins the game." — [Casual Game Revolution: Insider](https://casualgamerevolution.com/node/3135); [Opinionated Gamers review](https://opinionatedgamers.com/2017/02/17/insider-game-review-by-chris-wray/); [Shut Up & Sit Down: Insider](https://www.shutupandsitdown.com/games/insider)
- Fake Artist Goes to New York: if the fake is not the clear top vote-getter (ties count as not caught, per one FAQ), fake + Question Master each get 2 pts; if caught, the fake can still win by naming the title. Tie rules differ between printings. — [RulesPal rulebook](https://rulespal.com/a-fake-artist-goes-to-new-york/rulebook); [RulesPal tie FAQ](https://rulespal.com/a-fake-artist-goes-to-new-york/faq/tie-for-most-votes-for-fake-artist); [Dice Tower](https://dicetower.com/board-game/135779)
- Elimination drives behaviour: Ted Alspach (Ultimate Werewolf) argues the threat of elimination governs everything players say. — [Bezier Games: Why limited player elimination is a good thing](https://beziergames.com/blogs/news/why-limited-player-elimination-is-a-good-thing)

### Inferences
- **Two balance levers for word-impostor games:** (1) *No word / category-only hint* — impostor bluffs from scratch; needs a catch-up "guess the word to steal the win" rule (Mr. White, Spyfall, Fake Artist all use it). (2) *Close-but-different word* (Undercover) — the impostor may not even know they're the impostor, which creates richer confusion and lets the impostor survive longer; works better at higher player counts.
- **Word pair quality is the real balance knob**: pairs should overlap enough to sustain vague clues (e.g., two strikers of similar style) but differ on at least one describable trait. Too-similar = impostor undetectable; too-different = caught in round 1. Insider's "too-easy word ruins it" applies equally.
- **Category hint for the impostor** (showing the category, not the word) is a gentle difficulty slider — expose it as a setting.
- **Ties should favour the impostor** (Fake Artist precedent) — rewards bluffing and avoids anticlimactic coin-flips.
- **"Everyone loses" clause** (Insider) prevents the informed side from sandbagging and forces cooperation before suspicion.
- Suggested default ratio (synthesised from TOZ app + Minifiniti): 1 impostor for 3–6, 1 impostor + 1 blank (Mr. White) for 7–9, 2 impostors for 10–14.

### Gaps
- No published win-rate statistics per ratio were found; ratio advice is app/blog guidance, not tested data.
- Couldn't read The Resistance rules directly this session; generally known (unverified here) that it avoids elimination by using team mission votes instead.

## 2. Core tricks of classic party games and how they translate to one phone / each phone

### Takeaway
Nearly every classic party game is one simple "trick" — a scoring rule that punishes being too obvious *and* too obscure, a hidden-information split, or a repeated-content memory loop. Most translate to a single pass-the-phone device because they only need secret reveals + a timer + a scorekeeper.

### Cited Findings
- **Dixit (storyteller sweet-spot scoring):** if nobody or everybody guesses the storyteller's card, the storyteller scores 0 and others score 2; otherwise storyteller and correct guessers score 3; decoys score 1 per vote. This forces clues "obtuse enough to attract just one person's vote." Exact variant numbers differ by edition. — [Wikipedia: Dixit](https://en.wikipedia.org/wiki/Dixit_(board_game)); [Official Game Rules: Dixit](https://officialgamerules.org/game-rules/dixit/)
- **Just One (duplicate cancellation):** helpers secretly write one-word clues; identical or invalid clues are erased before the guesser sees them; guesser gets one guess. Players are pushed to be original, not obvious. — [Official Just One rules](https://officialgamerules.org/game-rules/just-one/); [Wikipedia: Just One](https://wikipedia.com/wiki/Just_One_(board_game)); [UltraBoardGames](https://ultraboardgames.com/just-one/game-rules.php)
- **Wavelength (spectrum guess):** a Psychic sees a hidden target on a spectrum between two opposite concepts, gives a clue; team turns a dial; scoring by wedge (bull's-eye 4 pts); opposing team scores 1 by guessing left/right. Downtime for the non-active team is "the biggest criticism." — [GameRules.com: Wavelength](https://gamerules.com/rules/wavelength/); [Meeple Like Us](https://www.meeplelikeus.co.uk/wavelength-2019/); [Wikipedia: Wavelength](https://en.wikipedia.org/wiki/Wavelength_(game))
- Alex Hague's (Wavelength co-designer) party-game design talk covers simplicity, expectations, scoring systems and time constraints (episode summary only). — [Board Game Design Lab](https://boardgamedesignlab.com/designing-party-games-with-alex-hague/)
- **Monikers / Time's Up (escalating restriction on repeated content):** same deck over three rounds: free description → one word → silent charades; trailing team goes first in round two. Repetition builds in-jokes and memory payoffs. — [GeekyHobbies: Monikers rules](https://www.geekyhobbies.com/monikers-rules/); [Co-op Board Games: Monikers](https://coopboardgames.com/cooperative-board-game-reviews/monikers/); [Wikipedia: Time's Up!](https://en.wikipedia.org/wiki/Time%27s_Up!_(game))
- **Herd Mentality (match the majority):** everyone writes an answer; you score for matching the majority; the "Pink Cow" goes to the lone outlier as a soft penalty with no elimination; scales 4–20 players; breaks down under 4. — [Tabletop Gaming review](https://www.tabletopgaming.co.uk/reviews/herd-mentality-review/); [Co-op Board Games: Herd Mentality](https://coopboardgames.com/cooperative-board-game-reviews/herd-mentality-game)
- **Wits & Wagers (bet on others' guesses):** trivia nobody knows exactly; players bet on whichever answer they think is closest, so a non-expert can win by reading the table. — [Gaming Trend: Vegas Wits & Wagers](https://gamingtrend.com/feature/reviews/everyone-wins-when-theres-no-house-vegas-wits-and-wagers-review)
- **Cockroach Poker (pass-and-claim bluff):** hand a face-down card claiming what it is; receiver calls true/false or passes it on; tension grows as everyone inches toward losing; criticised as repetitive. **Skull** is the gentler choice for groups uncomfortable with in-your-face lying. — [Bumbling Through Dungeons](https://bumblingthroughdungeons.com/?p=1431); [Meeple Mountain: Cockroach Poker Royal vs Skull](https://www.meeplemountain.com/articles/bluffing-game-faceoff-cockroach-poker-royale-vs-skull/)
- **Insider / Spyfall / Fake Artist** — see section 1.
- **Jackbox model (each phone as controller):** players join from their own browser with no app; rules "very easy to pick up"; packs follow a "bell curve" where most games are quick/easy laughs plus one or two unusual ones; audience play-along lets extra people join. — [Built In: Jackbox design principles](https://www.builtinchicago.org/articles/jackbox-games-design-party-pack); [Uproxx: Mike Bilder](https://uproxx.com/edge/jackbox-party-pack-explained-mike-bilder); [Jackbox for events](https://hello.jackboxgames.com/jackbox-for-events); [Common Sense Media](https://www.commonsensemedia.org/game-reviews/jackbox-party-starter)

### Inferences (generic "core tricks" for original designs)
| Pattern | Generic trick | One-phone fit |
|---|---|---|
| Sweet-spot scoring (Dixit) | Clue-giver scores only if *some but not all* get it | Excellent — phone shows secret target, tallies votes |
| Collision cancel (Just One) | Identical secret answers are discarded | Good — pass phone to type clues privately; app auto-cancels duplicates (a feature paper can't do) |
| Spectrum (Wavelength) | Place a hidden point on a subjective scale | Excellent — phone shows target only to clue-giver, slider for team |
| Same content, tighter rules (Monikers) | Replay one pool under escalating restrictions | Excellent — app tracks deck and timer |
| Majority match (Herd Mentality) | Score for thinking like the group; outlier gets a joke penalty | Best with each-phone; on one phone, pass to type secretly |
| Crowd-bet (Wits & Wagers) | Bet on others' answers, not just your own | Good; numerical answers easy to enter |
| Pass-and-claim (Cockroach Poker) | Hand a hidden thing with a claim; accept/reject/pass | Good for pass-the-phone — the phone *is* the card |
| Odd-one-out word (Undercover/Spyfall) | Everyone but X shares secret info | The core of the existing app |
| Hidden helper (Insider) | Co-op puzzle with a secret saboteur/helper, then a hunt | Excellent — the phone picks the Master & Insider |
| One-stroke fake (Fake Artist) | Each contributes a tiny piece; the fake must blend in | Works with a shared drawing canvas on one phone |
- From general knowledge (not verified this session): **Codenames** = one clue word linking multiple targets while avoiding an "assassin"; **Decrypto** = give clues your team decodes but opponents, seeing all your past clues, can intercept (clue must be clear to friends, opaque to rivals); **Telestrations** = draw → guess → draw chain, comedy from drift; **Skull** = bid how many safe tiles you can flip, bluffing with one hidden skull; **The Resistance** = team votes on missions, saboteurs secretly fail them, no elimination.
- Recurring meta-trick: the best clue mechanics punish **both** over-obviousness and over-obscurity (Dixit, Just One, Spyfall, Decrypto, Wavelength's opponent guess).

### Gaps
- Primary designer statements for Just One, Codenames, Decrypto, Telestrations, Skull were not retrieved.

## 3. What makes a party game replayable?

### Takeaway
Replayability comes from content volume plus systems where the fun is generated by the *people* (their clues, bluffs, opinions), not the content itself — combined with sub-1-minute rules, short rounds, and near-zero downtime.

### Cited Findings
- Jackbox philosophy: remove friction, get people "in and having fun as quickly as possible"; rules very easy to pick up; jump in/out between rounds; heavy prototyping and paper testing. — [Built In](https://www.builtinchicago.org/articles/jackbox-games-design-party-pack); [Common Sense Media](https://www.commonsensemedia.org/game-reviews/jackbox-party-starter)
- Simultaneous play or "zippy turns" are the most direct fixes for downtime; everyone acting at once keeps energy high. — [Game Developer: Down time vs dead time](https://gamedeveloper.com/design/down-time-vs-dead-time-in-sequential-games); [Minifiniti: competition vs cooperation](https://minifiniti.pages.dev/blogs/game-talk/competition-vs-cooperation-game-design-tips)
- Monikers' repeated deck creates cumulative callbacks across rounds. — [Co-op Board Games: Monikers](https://coopboardgames.com/cooperative-board-game-reviews/monikers/)
- Cockroach Poker is criticised for repetitive core gameplay — a single loop without variation wears thin. — [Bumbling Through Dungeons](https://bumblingthroughdungeons.com/?p=1431)
- Content difficulty matters: a too-easy Insider word ruins the round. — [Opinionated Gamers](https://opinionatedgamers.com/2017/02/17/insider-game-review-by-chris-wray/)

### Inferences
- Checklist: rules explainable in <60 s; round length 2–6 min; everyone acts every round; secret info shown only on screen (no moderator needed — the phone is the moderator); a running scoreboard across rounds; a "one more round" button with no setup.
- Content: large pools, tagged by difficulty and category; avoid repeating within a session (track used words); let players toggle categories.
- Variety via "twist modes" on the same core (e.g., double impostor, impostor knows the category, everyone-is-impostor round, silent round).

### Gaps
- No quantitative replay data found.

## 4. Common pitfalls and fixes

### Takeaway
The main killers are elimination boredom, downtime, runaway leaders, one loud player dominating, and content too obscure/too easy; each has known fixes.

### Cited Findings
- **Elimination:** One Night Ultimate Werewolf compresses play into one night with a single vote, fixing elimination; Ultimate Werewolf Inquisition drops elimination entirely; Ultimate Werewolf Extreme gives the first-eliminated player an Ivory Tower token protecting them next game. — [Bezier Games](https://beziergames.com/blogs/news/why-limited-player-elimination-is-a-good-thing); [GeekDad: ONUW](https://geekdad.com/2014/03/one-night-ultimate-werewolf/); [League of Game Makers: Problems with Werewolf](https://leagueofgamemakers.com/the-problems-with-werewolf)
- Herd Mentality avoids elimination; its Pink Cow outlier penalty "adds tension without frustration." — [Tabletop Gaming](https://www.tabletopgaming.co.uk/reviews/herd-mentality-review/)
- **Runaway leaders:** catch-up mechanics, standings-scaled difficulty, random events; some designers call catch-up a band-aid for a flawed core; casual audiences benefit more from catch-up. — [Minifiniti](https://minifiniti.pages.dev/blogs/game-talk/competition-vs-cooperation-game-design-tips); [League of Game Makers: catch-up](https://leagueofgamemakers.com/ask-the-league-should-games-have-a-catch-up-mechanic); [Inside Up Games](https://insideupgames.com/?p=12842)
- Monikers lets the trailing team go first in round two (built-in catch-up). — [GeekyHobbies](https://www.geekyhobbies.com/monikers-rules/)
- **Downtime:** Wavelength's biggest criticism is downtime for both teams. — [Meeple Like Us](https://www.meeplelikeus.co.uk/wavelength-2019/)
- **One player breaks it:** a consistently too-obvious Spyfall player ruins the round. — [Medium: Spyfall critical play](https://medium.com/game-design-fundamentals/critical-play-spyfall-4f1c5e561b67)
- **Discomfort with lying:** some groups dislike direct lying; Skull is gentler. — [Meeple Mountain](https://www.meeplemountain.com/articles/bluffing-game-faceoff-cockroach-poker-royale-vs-skull/)

### Inferences
- Prefer **one vote per round, then new round** (no elimination) for 4–6 players; scores carry over.
- Anti-dominance: enforce turn order (phone indicates whose turn), one-word clue limits, timers on discussion, simultaneous secret voting on the phone (prevents bandwagoning).
- Anti-analysis-paralysis: visible countdown timers (Insider's sand timer model).
- Anti-obscurity: difficulty tags; "skip word" button before the round starts; optional category hint.
- Catch-up: last-place picks the category next round, or bonus points for catching the impostor when behind.

### Gaps
- No data on how commonly each pitfall occurs.

## 5. Adapting for 4 vs 8 vs 12 players

### Takeaway
Scale the number of hidden roles, the clue-round length, and the structure (free-for-all vs. teams); small groups need tighter info and fewer roles, large groups need more impostors, teams, or simultaneous input to avoid downtime.

### Cited Findings
- Impostor counts: 3–4 → 1 impostor; 5–8 → 1 + optional Mr. White; 9–14 → 2; 15–20 → 3–5. — [TOZ app](https://toz-app.com/en/games/imposter)
- Undercover special roles only from 5 players. — [Undercover Special Roles](https://yanstarstudio.com/undercover-special-roles)
- Herd Mentality scales 4–20 but majority-matching breaks under 4. — [Tabletop Gaming](https://www.tabletopgaming.co.uk/reviews/herd-mentality-review/)
- Just One gives each player two clues in a 3-player game to compensate for small count. — [Official Just One rules](https://officialgamerules.org/game-rules/just-one/)
- Insider plays 4–8. — [Casual Game Revolution](https://casualgamerevolution.com/node/3135)
- A 9-player local video game design article discusses problems specific to large local groups. — [Game Developer: Runbow](https://www.gamedeveloper.com/design/designing-for-local-hordes-problems-and-solutions-for-9-player-design-in-runbow)

### Inferences
- **4 players:** 1 impostor, close-but-different word or category hint to give the impostor a fair shot; 1–2 clue laps; no special roles; duplicate players' clues as in Just One's small-count fix.
- **8 players:** 1 impostor + optional blank (Mr. White) or 2 impostors; one clue lap is enough (8 clues is plenty of info); add special roles; consider timers to limit discussion length.
- **12 players:** 2–3 impostors; consider splitting into teams (Wavelength/Monikers-style) or simultaneous entry on each phone; on a single phone, pass-around reveal time becomes a bottleneck (~12 reveals), so keep reveal screens fast (tap to reveal, tap to hide & pass).
- Pass-the-phone scales worst at high counts; each-phone (Jackbox-style browser join) scales best.

### Gaps
- No playtest data found on optimal round length per player count.
