/* Tools: Fingertip Kick-off, Red Card Roulette */
(() => {
  "use strict";
  const G = window.SN_GAMES = window.SN_GAMES || [];
  const { U, SFX } = SN;
  const esc = U.esc;
  const FCOL = ["#ff4d5e", "#3d8bff", "#ffd23d", "#2ee59d", "#c084fc", "#fb923c", "#22d3ee", "#f472b6", "#a3e635", "#ffffff"];

  /* ======================= FINGERTIP KICK-OFF ======================= */
  G.push({
    id: "fingertip", name: "Fingertip Kick-off", emoji: "☝️", color: "#22d3ee", section: "tools", min: 1, max: 20,
    tagline: "Fingers on the screen. Fate decides.",
    pitch: "Everyone puts a finger on the screen. The phone picks a starter, makes teams, or tests reflexes.",
    rules: [
      "Everyone puts <b>one finger</b> on the screen and keeps it there.",
      "When nobody has moved for 3 seconds, the phone decides.",
      "<b>Pick one:</b> chooses who goes first (or who pays).",
      "<b>Teams:</b> splits the fingers into two colours.",
      "<b>Reflex:</b> wait for GO, then lift. Lift too early or last, and you lose."
    ],
    options: [{ id: "mode", label: "Mode", type: "choice", def: "one", choices: [["one", "👆 Pick one"], ["teams", "🔴🔵 Teams"], ["reflex", "⚡ Reflex"]] }],
    noPlayers: true,
    async run(ctx) {
      const { ui, opts: o } = ctx;
      for (;;) {
        const res = await ui.view({
          cls: "full touch", noHeader: true,
          body: `<div class="ft" id="ft"><button class="ft-quit" id="q">✕</button><p class="ft-msg" id="msg">Fingers on the screen!</p><div class="ft-ring" id="ring"></div></div>`
        }, (root, done) => {
          const area = root.querySelector("#ft"), msg = root.querySelector("#msg");
          root.querySelector("#q").onclick = e => { e.stopPropagation(); SN.getHeader() && SN.getHeader().onQuit(); };
          const touches = new Map(); // id -> {el, x, y, col}
          let stable = null, phase = "wait", goAt = 0, goTimer = null, lifted = [];
          let colIdx = 0;
          const setMsg = t => msg.innerHTML = t;
          const arm = () => {
            clearTimeout(stable); stable = null;
            if (phase !== "wait") return;
            const need = o.mode === "teams" ? 2 : 2;
            if (touches.size >= need || (o.mode === "one" && touches.size >= 2)) {
              setMsg("Hold still…");
              stable = setTimeout(decide, 3000);
            } else setMsg(touches.size ? "Waiting for more fingers…" : "Fingers on the screen!");
          };
          const decide = () => {
            const ids = [...touches.keys()];
            if (o.mode === "one") {
              phase = "done";
              const win = U.pick(ids);
              let k = 0; const steps = 14 + U.rnd(ids.length);
              const spin = () => {
                touches.forEach((t, id) => t.el.classList.toggle("hot", id === ids[k % ids.length]));
                SFX.tick(); k++;
                if (k < steps) { const t = setTimeout(spin, 60 + k * 12); SN.onCleanup(() => clearTimeout(t)); }
                else {
                  touches.forEach((t, id) => { t.el.classList.toggle("hot", id === win); t.el.classList.toggle("out", id !== win); });
                  SFX.good(); SN.vibrate([80, 40, 160]); setMsg("👑 Chosen!");
                  const t = setTimeout(() => done("shown"), 1800); SN.onCleanup(() => clearTimeout(t));
                }
              };
              // make sure the spin lands on the winner
              while (ids[(steps - 1) % ids.length] !== win) ids.push(ids.shift());
              spin();
            } else if (o.mode === "teams") {
              phase = "done";
              const sh = U.shuffle(ids);
              sh.forEach((id, k) => { const t = touches.get(id); t.el.style.setProperty("--fc", k % 2 ? "#3d8bff" : "#ff4d5e"); t.el.classList.add("hot"); t.el.textContent = k % 2 ? "BLUE" : "RED"; });
              SFX.good(); SN.vibrate(120); setMsg("🔴 Red vs Blue 🔵");
              const t = setTimeout(() => done("shown"), 2200); SN.onCleanup(() => clearTimeout(t));
            } else {
              phase = "ready"; setMsg("Wait for it…");
              goTimer = setTimeout(() => { phase = "go"; goAt = Date.now(); area.classList.add("go"); setMsg("LIFT!"); SFX.whistle(); SN.vibrate(200); }, 1500 + Math.random() * 4000);
              SN.onCleanup(() => clearTimeout(goTimer));
            }
          };
          const reflexEnd = (loserId, why) => {
            phase = "done"; clearTimeout(goTimer); area.classList.remove("go");
            touches.forEach((t, id) => { t.el.classList.toggle("hot", id === loserId); t.el.classList.toggle("out", id !== loserId); });
            if (loserId != null && touches.get(loserId)) touches.get(loserId).el.textContent = "😬";
            SFX.bad(); SN.vibrate([200, 80, 200]); setMsg(why);
            const t = setTimeout(() => done("shown"), 2200); SN.onCleanup(() => clearTimeout(t));
          };
          area.addEventListener("pointerdown", e => {
            if (e.target.closest("#q")) return;
            e.preventDefault();
            if (phase !== "wait") return;
            if (touches.size >= 10) return;
            const el = document.createElement("div");
            el.className = "ft-dot"; el.style.setProperty("--fc", FCOL[colIdx++ % FCOL.length]);
            el.style.left = e.clientX + "px"; el.style.top = e.clientY + "px";
            area.appendChild(el);
            touches.set(e.pointerId, { el });
            try { area.setPointerCapture(e.pointerId); } catch {}
            SFX.tap(); arm();
          });
          area.addEventListener("pointermove", e => {
            const t = touches.get(e.pointerId); if (!t) return;
            t.el.style.left = e.clientX + "px"; t.el.style.top = e.clientY + "px";
          });
          const up = e => {
            const t = touches.get(e.pointerId); if (!t) return;
            if (phase === "wait") { t.el.remove(); touches.delete(e.pointerId); arm(); return; }
            if (phase === "ready") { reflexEnd(e.pointerId, "Too early! 🟥"); return; }
            if (phase === "go") {
              if (!lifted.includes(e.pointerId)) { lifted.push(e.pointerId); t.el.classList.add("out"); t.el.textContent = `${((Date.now() - goAt) / 1000).toFixed(2)}s`; }
              if (lifted.length === touches.size - 1) {
                const last = [...touches.keys()].find(id => !lifted.includes(id));
                reflexEnd(last, "Slowest finger! 🐢");
              }
            }
          };
          ["pointerup", "pointercancel"].forEach(ev => area.addEventListener(ev, up));
          SN.onCleanup(() => clearTimeout(stable));
          area.addEventListener("contextmenu", e => e.preventDefault());
        });
        const r = await ui.choose({ kicker: "Fingertip Kick-off", title: "Again?", options: [{ id: "again", label: "🔁 Go again", cls: "big" }, { id: "lobby", label: "Change mode" }, { id: "hub", label: "All games" }] });
        if (r !== "again") return r;
      }
    }
  });

  /* ======================= RED CARD ROULETTE ======================= */
  const CLEAN = [
    "Speak only in football commentary until your next turn.", "Do your best goal celebration, full commitment.", "Do 10 keepy-uppies with a balled-up sock (or 10 squats if you fail).",
    "Sing the chorus of a song chosen by the person on your left.", "Talk like a post-match interview for the next 2 minutes.", "Let the group pick your new nickname for the rest of the night.",
    "Do your best impression of a famous manager on the touchline.", "Hold a plank for 30 seconds.", "Give everyone in the room a genuine compliment.",
    "Reenact a famous dive, with slow-motion replay.", "Swap seats with the person of the group's choice.", "Show the last photo in your camera roll (you can skip one embarrassing one).",
    "Speak in an accent of the group's choice until the next round.", "Do an advert for the snack nearest to you.", "Read out your last sent text message (no names).",
    "Do your best referee impression giving someone a red card.", "Name 10 Premier League clubs in 20 seconds.", "Narrate everything the person on your right does for 1 minute.",
    "Do a 30-second wall sit.", "Moonwalk across the room.", "Hum a national anthem; the group has to guess it.", "Let the group set your phone wallpaper for 24 hours (keep it clean).",
    "Attempt a cartwheel (or a forward roll if you value your life).", "Give a dramatic 30-second team talk to the group.", "Talk without using the letter S for the next round.",
    "Do 15 star jumps.", "Make a TikTok-style dance up on the spot for 15 seconds.", "Tell the group your most embarrassing football moment.", "Impersonate another player until someone guesses who.",
    "Balance a spoon on your nose for 10 seconds (3 attempts).", "Say the alphabet backwards. Go.", "Do your best kit man voice announcing tonight's line-up.",
    "Act out a penalty miss, then the reaction.", "Do a 20-second freestyle rap about the person on your left.", "You're the group's waiter for the next round.",
    "Describe your perfect match day in exactly 3 words, then mime it.", "Do your best stadium announcer voice for the next player's name.", "Hold a yoga tree pose for 20 seconds.",
    "Let the person on your right post a (clean) story on your account, or do 20 squats instead.", "Make an animal noise every time someone says your name, until next round.",
    "Speak only in questions until your next turn.", "Recreate a famous football celebration of the group's choice.", "Do your best pundit breakdown of the last 5 minutes in this room.",
    "Tell a joke. If nobody laughs, tell another.", "Do 10 push-ups (knees allowed).", "Name a player for every letter from A to J. 30 seconds.", "Whisper everything you say until next round.",
    "Give the group a tour of your phone's home screen.", "Sing 'happy birthday' like an opera singer.", "Be the group's personal hype man for 2 minutes.",
    "Pretend to be a goalkeeper and save 3 imaginary penalties dramatically.", "Do a slow-motion run across the room with sound effects.", "Swap one item of clothing (shoe, hat, jacket) with someone for the next round.",
    "Hop on one leg for the next 30 seconds.", "Compliment your worst enemy in the group. Mean it.", "Explain the offside rule like you're talking to a toddler.",
    "Do a 10-second commentary of the most boring 0-0 imaginable.", "Pull your best Ballon d'Or acceptance speech.", "Stand up and do your best Siuuu.", "Get a free pass. Lucky you. 😇"
  ];
  const SAVAGE = [
    "Let the group read your last 5 Google searches.", "Show your screen time for this week. Explain yourself.", "Let the person on your left send a (harmless) text to anyone in your contacts.",
    "Do your worst-ever dance for 20 seconds while everyone films.", "Call someone in your contacts and sing them happy birthday. It's not their birthday.",
    "Let the group go through your camera roll for 20 seconds.", "Post a story saying 'my mates are better than me at football'. Leave it up for an hour.",
    "Read your last DM out loud, in a dramatic voice.", "Let the group change your profile picture for the night.", "Rate everyone in the group out of 10 for football skill. Honestly.",
    "Tell the group who in the room you'd least want as a teammate, and why.", "Text your group chat 'I think I'm the worst player here'.", "Show the last 3 people you messaged.",
    "Do a voice note to someone of the group's choice saying 'I miss you'.", "Speak in a baby voice until the next round.", "Do 30 seconds of stand-up comedy. Silence is allowed.",
    "Let the group pick an emoji you must use in every message tonight.", "Confess the worst football opinion you secretly hold.", "Let someone draw on your hand with a pen.",
    "Admit the most embarrassing club or player you used to support.", "Wear your clothes back-to-front for the next round.", "Show your most-played song this month.",
    "Like the 10th photo on the Instagram of someone the group chooses.", "Reply to the last message you got with only 'ok 👍'.", "Do 25 burpees. Every 5, shout your name.",
    "Let the group choose your next profile bio.", "Swipe through your gallery to a random photo and explain it.", "Tell everyone your phone's most embarrassing autocorrect.",
    "Hand your phone to the left for 1 minute (no messages sent).", "Do a dramatic reading of your own Notes app.", "Call a friend and explain the offside rule badly. Don't break.",
    "Narrate your own life in third person until next round.", "Let the group pick a song you have to dance to, start to finish.", "Admit your most cringe football moment on camera.",
    "Spin round 10 times, then take a penalty against the group."
  ];
  window.SN_FORFEITS = { clean: CLEAN, savage: SAVAGE };

  G.push({
    id: "redcard", name: "Red Card Roulette", emoji: "🟥", color: "#ff4d5e", section: "tools", min: 1, max: 20,
    tagline: "Forfeits and dares on tap.",
    pitch: "A deck of forfeits and silly dares for anyone who loses a round, in any game.",
    rules: [
      "Tap the deck to draw a card. Do the forfeit, or the group decides your punishment.",
      "Use it on its own, or for losers of any other game.",
      "<b>Clean</b> is fine for any crowd. <b>Savage</b> adds phone-and-pride dares. Nothing rude, nothing with drinks.",
      "Anyone can veto a card: just draw again."
    ],
    options: [{ id: "deck", label: "Deck", type: "choice", def: "clean", choices: [["clean", "😇 Clean"], ["savage", "😈 Savage"], ["both", "🔥 Both"]] },
      { id: "who", label: "Pick a victim", sub: "Spin for a random player each card", type: "toggle", def: true }],
    async run(ctx) {
      const { ui, names: N, opts: o } = ctx;
      const deck = o.deck === "clean" ? CLEAN : o.deck === "savage" ? SAVAGE : [...CLEAN, ...SAVAGE];
      let count = 0;
      for (;;) {
        const r = await ui.view({
          body: `<div class="center"><p class="kicker">${count ? `${count} card${count > 1 ? "s" : ""} drawn` : "Ready?"}</p>
            <button class="deck" id="deck"><span>🟥</span><b>Tap to draw</b></button></div>`,
          foot: `<button class="btn ghost" data-go="lobby">Change deck</button><button class="btn ghost" data-go="hub">All games</button>`
        }, (root, done) => { root.querySelector("#deck").onclick = () => done("draw"); });
        if (r !== "draw") return r;
        const card = ctx.Packs.draw(deck, 1, "redcard-" + o.deck)[0];
        count++;
        let who = "";
        if (o.who && N.length > 1) {
          who = await ui.view({ body: `<div class="center"><p class="kicker">Red card for…</p><div class="huge-name" id="nm">?</div></div>` }, (root, done) => {
            const el = root.querySelector("#nm"); let k = 0; const final = U.rnd(N.length), steps = 16;
            const go = () => {
              el.textContent = N[k === steps - 1 ? final : U.rnd(N.length)]; SFX.tick(); k++;
              if (k < steps) { const t = setTimeout(go, 50 + k * 14); SN.onCleanup(() => clearTimeout(t)); }
              else { const t = setTimeout(() => done(N[final]), 700); SN.onCleanup(() => clearTimeout(t)); }
            };
            go();
          });
        }
        SFX.buzz(); SN.vibrate([120, 60, 120]);
        await ui.view({
          body: `<div class="center"><p class="kicker">${who ? `🟥 ${esc(who)}` : "🟥 Red card"}</p><div class="big-card red flip">${esc(card)}</div></div>`,
          foot: `<button class="btn" data-go="ok">Done ✅</button>`
        });
      }
    }
  });
})();
