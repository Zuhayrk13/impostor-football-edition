/* Words & Clues games */
(() => {
  "use strict";
  const G = window.SN_GAMES = window.SN_GAMES || [];
  const { U, SFX, kit } = SN;
  const esc = U.esc;

  const shortPool = (ctx, max = 16) => ctx.Packs.pool({ pack: ctx.opts.pack, diff: ctx.opts.diff, exclude: ["iconic-moments", "transfers", "celebrations-culture", "rivalries-derbies"] }).filter(x => x.w.length <= max);

  async function readyGo(ui, text = "Get ready…") {
    for (const k of [3, 2, 1]) {
      await ui.view({ body: `<div class="center"><p class="kicker">${text}</p><div class="clock pop">${k}</div></div>` }, (r, done) => { SFX.tock(); setTimeout(done, 750); });
    }
    SFX.whistle();
  }
  const rotate = teams => teams.map(() => 0);
  const nextGiver = (teams, ptr, t) => { const m = teams[t].members; const g = m[ptr[t] % m.length]; ptr[t]++; return g; };

  /* ======================= ECHO CHAMBER ======================= */
  G.push({
    id: "echo", name: "Echo Chamber", emoji: "🔁", color: "#38e1d0", section: "words", min: 4, max: 10,
    tagline: "Matching clues cancel out.",
    pitch: "A team game: one-word clues, but any clue someone else also wrote gets deleted.",
    rules: [
      "One player guesses and looks away. Everyone else secretly sees the word.",
      "Each helper types <b>one-word clue</b> on the phone (with 3 helpers, two clues each).",
      "The phone <b>deletes any clue that matches another</b>. Be original, but not too obscure!",
      "The guesser sees the surviving clues and gets one guess.",
      "Correct: +1. Wrong: you also lose the next card. Aim for a perfect score!"
    ],
    options: ["pack", "diff", { id: "cards", label: "Cards", type: "step", min: 5, max: 15, def: 13 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const deck = ctx.Packs.draw(shortPool(ctx, 22), o.cards, "echo");
      let score = 0, played = 0, gi = U.rnd(n);
      const total = deck.length;
      while (deck.length) {
        const card = deck.shift(); played++;
        const guesser = gi++ % n;
        ctx.status(`Card ${played}/${total} · ${score} ✓`);
        await ui.msg({ kicker: `Card ${played} of ${total}`, title: `${esc(N[guesser])}, look away! 🙈`, text: "Everyone else is about to see the word.", btn: `${esc(N[guesser])} isn't looking` });
        const helpers = U.range(n).filter(i => i !== guesser);
        const per = helpers.length <= 3 ? 2 : 1;
        const clues = [];
        for (const h of helpers) {
          await ui.pass(N[h], `Don't let ${esc(N[guesser])} see!`);
          for (let k = 0; k < per; k++) {
            const c = await ui.ask({
              kicker: `${esc(N[h])}${per > 1 ? ` · clue ${k + 1} of ${per}` : ""}`, title: `The word is: ${esc(card.w)}`,
              text: `${card.cat.emoji} ${esc(card.cat.name)}. Type <b>one word</b> as a clue. Matching clues get cancelled!`, placeholder: "One-word clue", maxlength: 24,
              check: v => /\s/.test(v) ? "One word only!" : (U.same(v, card.w) || (U.norm(v).length > 2 && U.norm(card.w).split(" ").includes(U.norm(v)))) ? "That's (part of) the word itself!" : ""
            });
            clues.push({ c, h });
          }
        }
        clues.forEach(x => x.dead = clues.some(y => y !== x && U.same(x.c, y.c)));
        const alive = clues.filter(x => !x.dead), dead = clues.filter(x => x.dead);
        await ui.pass(N[guesser], "Your clues are ready.");
        SFX.reveal();
        await ui.msg({
          kicker: `${U.plural(alive.length, "clue")} survived`, title: "Your clues", center: true,
          html: alive.length ? `<div class="clue-cloud">${U.shuffle(alive).map(x => `<span>${esc(x.c)}</span>`).join("")}</div>` : `<p class="lead">Every clue cancelled out! 😅</p>`,
          text: alive.length ? "Say your guess out loud." : "Take a wild guess.", btn: "Reveal the word"
        });
        const r = await ui.choose({
          kicker: "The word was", title: esc(card.w),
          text: dead.length ? `Cancelled: ${dead.map(x => `<s>${esc(x.c)}</s>`).join(", ")}` : "No clues were cancelled.",
          options: [{ id: "yes", label: "✅ Got it!", cls: "big" }, { id: "no", label: "❌ Wrong guess", cls: "big" }, { id: "skip", label: "⏭ Passed (no guess)" }]
        });
        if (r === "yes") { score++; SFX.good(); }
        else if (r === "no") { SFX.bad(); if (deck.length) { deck.shift(); await ui.msg({ kicker: "Penalty", title: "Wrong guess costs a card", text: "The next card is discarded.", btn: "OK" }); } }
      }
      const rating = score === total ? "PERFECT. Telepathic squad. 🧠" : score >= total * .8 ? "Elite. Champions League level." : score >= total * .6 ? "Solid. Top-half finish." : score >= total * .4 ? "Mid-table. Room to grow." : "Relegation form. 😬";
      return ctx.finish({ title: `${score} / ${total}`, text: rating, html: "" });
    }
  });

  /* ======================= THROUGH BALL ======================= */
  G.push({
    id: "throughball", name: "Through Ball", emoji: "🎯", color: "#ff7a45", section: "words", min: 4, max: 12,
    tagline: "One clue, many targets.",
    pitch: "A 5×5 board of words. Captains link their team's words with one-word clues.",
    rules: [
      "Two teams, each with a <b>captain</b>. Captains secretly see which words belong to whom by holding the key button. Everyone else looks away.",
      "On your turn the captain says <b>one word and a number</b>, like “Lisbon, 2”.",
      "The team taps words (tap twice to confirm). Your colour: keep going. Neutral or the rivals' colour: turn over.",
      "Hit the 💀 <b>Own Goal</b> and you lose instantly.",
      "First team to find all their words wins."
    ],
    options: ["pack", "diff"],
    async run(ctx) {
      const { ui, names: N, opts: o } = ctx;
      const teams = await ctx.teams(2);
      const caps = teams.map(t => U.pick(t.members));
      await ui.msg({ kicker: "Captains", title: `${teams[0].emoji} ${esc(N[caps[0]])} & ${teams[1].emoji} ${esc(N[caps[1]])}`, text: "Captains give the clues. Sit opposite your team, with the phone in the middle.", btn: "Build the board" });
      const words = ctx.Packs.draw(shortPool(ctx, 15), 25, "throughball").map(x => x.w);
      const first = U.rnd(2);
      const key = U.shuffle([...Array(9).fill(first), ...Array(8).fill(1 - first), ...Array(7).fill(2), 3]);
      const open = Array(25).fill(false);
      let turn = first, armed = -1, winner = -1, reason = "";
      const left = t => key.filter((k, i) => k === t && !open[i]).length;
      const COL = [teams[0].color, teams[1].color, "#c9b48a", "#111"];
      await ui.view({
        cls: "tb",
        body: `<div id="tb-top"></div><div class="tb-grid" id="grid"></div>
          <button class="btn ghost peek-btn" id="peek">🔑 Captains: hold to see the key</button>`,
        foot: `<button class="btn" id="end">End turn</button>`
      }, (root, done) => {
        const grid = root.querySelector("#grid"), top = root.querySelector("#tb-top");
        const draw = () => {
          ctx.status(`${teams[turn].emoji} ${teams[turn].name}'s turn`);
          top.innerHTML = `<div class="team-score">${teams.map((t, i) => `<div class="${i === turn ? "on" : ""}" style="--tc:${t.color}">${t.emoji} ${t.name} · capt. ${esc(N[caps[i]])}<b>${left(i)} left</b></div>`).join("")}</div>`;
          grid.innerHTML = words.map((w, i) => `<button class="tb-cell ${open[i] ? "open" : ""} ${armed === i ? "armed" : ""}" data-i="${i}" style="--kc:${COL[key[i]]}">${open[i] && key[i] === 3 ? "💀 " : ""}${esc(w)}</button>`).join("");
          grid.querySelectorAll("[data-i]").forEach(b => b.onclick = () => tap(+b.dataset.i));
        };
        const tap = i => {
          if (open[i] || winner >= 0) return;
          if (armed !== i) { armed = i; SFX.tap(); draw(); return; }
          armed = -1; open[i] = true;
          const k = key[i];
          if (k === 3) { SFX.boom(); ctx.vibrate([300]); winner = 1 - turn; reason = `${teams[turn].name} hit the Own Goal! 💀`; return finish(); }
          if (k === turn) SFX.good(); else { SFX.bad(); turn = 1 - turn; }
          if (left(0) === 0) { winner = 0; return finish(); }
          if (left(1) === 0) { winner = 1; return finish(); }
          draw();
        };
        const finish = () => { root.querySelectorAll(".tb-cell").forEach(c => c.classList.add("open")); setTimeout(() => done(), 1400); draw(); root.querySelectorAll(".tb-cell").forEach(c => c.classList.add("open")); };
        root.querySelector("#end").onclick = () => { if (winner >= 0) return; armed = -1; turn = 1 - turn; SFX.whistle(); draw(); };
        const peek = root.querySelector("#peek");
        const on = e => { e.preventDefault(); grid.classList.add("peek"); }, off = () => grid.classList.remove("peek");
        peek.addEventListener("pointerdown", on); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => peek.addEventListener(ev, off));
        peek.addEventListener("contextmenu", e => e.preventDefault());
        draw();
      });
      return ctx.finish({ title: `${teams[winner].emoji} ${teams[winner].name} win!`, text: reason, winners: teams[winner].members.map(i => N[i]), losers: teams[1 - winner].members });
    }
  });

  /* ======================= INTERCEPT ======================= */
  function codePicker(ui, { kicker, title, text }) {
    return ui.view({
      body: `<div class="stack"><p class="kicker">${kicker}</p><h2 class="title">${title}</h2>${text ? `<p class="lead">${text}</p>` : ""}
        <div class="code-slots">${[0, 1, 2].map(s => `<div class="code-slot"><small>Clue ${s + 1}</small>${[1, 2, 3, 4].map(d => `<button class="code-d" data-s="${s}" data-d="${d}">${d}</button>`).join("")}</div>`).join("")}</div></div>`,
      foot: `<button class="btn" id="ok" disabled>Lock in code</button>`
    }, (root, done) => {
      const code = [0, 0, 0], ok = root.querySelector("#ok");
      root.querySelectorAll(".code-d").forEach(b => b.onclick = () => {
        const s = +b.dataset.s, d = +b.dataset.d;
        code[s] = code[s] === d ? 0 : d; SFX.tap();
        root.querySelectorAll(".code-d").forEach(x => x.classList.toggle("on", code[+x.dataset.s] === +x.dataset.d));
        ok.disabled = code.includes(0) || new Set(code).size < 3;
      });
      ok.onclick = () => done(code.slice());
    });
  }
  G.push({
    id: "intercept", name: "Intercept", emoji: "📡", color: "#5eead4", section: "words", min: 4, max: 12,
    tagline: "Clear to your team, cryptic to rivals.",
    pitch: "Send coded clues your team can decode but the rivals can't crack.",
    rules: [
      "Each team has 4 secret keywords, numbered 1–4. Only your team sees yours.",
      "Each round your encryptor gets a 3-digit code (like 3-1-4) and gives one clue for each of those keywords.",
      "From round 2 the <b>rivals try to intercept</b> first: they guess your code from the clue history.",
      "Then your team guesses. Wrong = miscommunication.",
      "2 interceptions wins. 2 miscommunications loses. After 8 rounds, best balance wins."
    ],
    options: ["pack", "diff"],
    async run(ctx) {
      const { ui, names: N, opts: o } = ctx;
      const teams = await ctx.teams(2);
      const kw = [0, 1].map(t => ctx.Packs.draw(shortPool(ctx, 18), 4, "intercept").map(x => x.w));
      const hist = [0, 1].map(() => [[], [], [], []]);
      const tok = [0, 1].map(() => ({ int: 0, mis: 0 }));
      for (const t of [0, 1]) {
        await ui.msg({ kicker: teams[t].emoji + " " + teams[t].name, title: `${teams[t].name} only!`, text: `${teams[1 - t].name}, look away. ${teams[t].name}, gather round and memorise your keywords.`, btn: "We're ready" });
        await ui.reveal({ kicker: `${teams[t].name}'s keywords`, html: kwHTML(kw[t]) });
      }
      const ptr = rotate(teams);
      let round = 0, outcome = null;
      const histHTML = t => `<div class="hist" style="--tc:${teams[t].color}"><h4>${teams[t].emoji} ${teams[t].name}'s clue history</h4><div class="hist-grid">${[0, 1, 2, 3].map(k => `<div><b>${k + 1}</b>${hist[t][k].map(c => `<span>${esc(c)}</span>`).join("") || "<span class='muted'>·</span>"}</div>`).join("")}</div></div>`;
      const tokHTML = () => `<div class="team-score">${teams.map((tm, i) => `<div style="--tc:${tm.color}">${tm.emoji} ${tm.name}<b>⚪${tok[i].int} ⚫${tok[i].mis}</b></div>`).join("")}</div>`;
      while (!outcome && round < 8) {
        round++; ctx.status(`Round ${round}/8`);
        for (const t of [0, 1]) {
          const enc = nextGiver(teams, ptr, t);
          const code = U.shuffle([1, 2, 3, 4]).slice(0, 3);
          await ui.pass(N[enc], `You're ${teams[t].name}'s encryptor this round.`);
          await ui.reveal({ kicker: "Your code", html: `<div class="big-word" style="letter-spacing:6px">${code.join("·")}</div>${kwHTML(kw[t], code)}` });
          const clues = [];
          for (let s = 0; s < 3; s++) clues.push(await ui.ask({ kicker: `${esc(N[enc])} · clue ${s + 1} of 3`, title: `Clue for keyword ${code[s]}`, text: `Keyword: <b>${esc(kw[t][code[s] - 1])}</b>. Keep it subtle, because the rivals see every clue.`, placeholder: "Your clue", maxlength: 30 }));
          await ui.msg({ kicker: `Round ${round} · ${teams[t].emoji} ${teams[t].name}`, title: "The clues", center: false, html: `<div class="clue-list">${clues.map((c, s) => `<div><span>${s + 1}</span>${esc(c)}</div>`).join("")}</div>${histHTML(t)}`, btn: round > 1 ? `${teams[1 - t].name}: try to intercept` : `${teams[t].name}: decode` });
          let icpt = null;
          if (round > 1) icpt = await codePicker(ui, { kicker: `${teams[1 - t].emoji} ${teams[1 - t].name} intercept`, title: "What's their code?", text: clues.map((c, s) => `${s + 1}. ${esc(c)}`).join(" · ") });
          const guess = await codePicker(ui, { kicker: `${teams[t].emoji} ${teams[t].name} decode`, title: "What's your code?", text: clues.map((c, s) => `${s + 1}. ${esc(c)}`).join(" · ") });
          const same = a => a && a.join() === code.join();
          let notes = [];
          if (same(icpt)) { tok[1 - t].int++; notes.push(`⚪ ${teams[1 - t].name} intercepted!`); SFX.buzz(); }
          if (!same(guess)) { tok[t].mis++; notes.push(`⚫ ${teams[t].name} miscommunicated!`); SFX.bad(); }
          if (!notes.length) { notes.push("Clean decode. Nothing intercepted."); SFX.good(); }
          code.forEach((d, s) => hist[t][d - 1].push(clues[s]));
          await ui.msg({ kicker: "Code was", title: code.join(" · "), center: false, html: `<p class="lead">${notes.join("<br>")}</p>${tokHTML()}${histHTML(t)}`, btn: "Continue" });
          const lose = i => tok[i].mis >= 2, win = i => tok[i].int >= 2;
          if (t === 1 && [0, 1].some(i => lose(i) || win(i))) outcome = true;
        }
      }
      const score = i => (tok[i].int >= 2 ? 10 : 0) - (tok[i].mis >= 2 ? 10 : 0) + tok[i].int - tok[i].mis;
      const s0 = score(0), s1 = score(1);
      const w = s0 === s1 ? -1 : s0 > s1 ? 0 : 1;
      return ctx.finish({
        title: w < 0 ? "It's a draw!" : `${teams[w].emoji} ${teams[w].name} win!`, winners: w < 0 ? [] : teams[w].members.map(i => N[i]), losers: w < 0 ? [] : teams[1 - w].members,
        html: `${tokHTML()}<div class="list">${[0, 1].map(t => `<div class="li"><span>${teams[t].emoji} keywords</span><small>${kw[t].map(esc).join(" · ")}</small></div>`).join("")}</div>`
      });
    }
  });
  const kwHTML = (kws, code) => `<div class="kw">${kws.map((k, i) => `<div class="${code && code.includes(i + 1) ? "hl" : ""}"><b>${i + 1}</b>${esc(k)}</div>`).join("")}</div>`;

  /* ======================= SCOUT REPORT ======================= */
  G.push({
    id: "scoutreport", name: "Scout Report", emoji: "🔭", color: "#f472b6", section: "words", min: 4, max: 10,
    tagline: "Some should get it. Not all.",
    pitch: "Give a clue that some friends find, but not everyone.",
    rules: [
      "Six options appear on screen. The scout secretly picks one.",
      "The scout gives a clue out loud: a word, a sound, a memory, anything.",
      "Everyone else secretly picks which option they think it is.",
      "If <b>everyone or nobody</b> finds it, the scout scores 0 and the others +2.",
      "Otherwise the scout and everyone who found it score <b>+3</b>."
    ],
    options: ["pack", "diff", { id: "laps", label: "Turns each", type: "step", min: 1, max: 3, def: 1 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const board = new ctx.Board(N);
      const pool = shortPool(ctx, 22);
      const turns = o.laps * n;
      for (let t = 0; t < turns; t++) {
        const scout = t % n;
        ctx.status(`Turn ${t + 1}/${turns}`);
        const six = ctx.Packs.draw(pool, 6, "scoutreport").map(x => x.w);
        const listHTML = `<div class="opts cols-2">${six.map((w, i) => `<div class="opt"><span class="opt-emoji">${i + 1}</span><span class="opt-text"><b>${esc(w)}</b></span></div>`).join("")}</div>`;
        await ui.msg({ kicker: `Turn ${t + 1}`, title: `${esc(N[scout])} is scouting`, center: false, html: listHTML, btn: `${esc(N[scout])}: pick secretly` });
        await ui.pass(N[scout]);
        const pick = +(await ui.choose({ kicker: esc(N[scout]), title: "Pick your secret target", cols: 2, options: six.map((w, i) => ({ id: String(i), label: esc(w) })) }));
        await ui.msg({ kicker: "Scout report", title: `${esc(N[scout])}, give your clue!`, center: false, html: listHTML + `<p class="lead">Say it out loud. Aim for <b>some</b> of them to get it, not all.</p>`, btn: "Clue given, so everyone votes" });
        const votes = {};
        for (const i of U.range(n).filter(i => i !== scout)) {
          await ui.pass(N[i], "Vote in secret.");
          votes[i] = +(await ui.choose({ kicker: esc(N[i]), title: "Which one did the scout pick?", cols: 2, options: six.map((w, k) => ({ id: String(k), label: esc(w) })) }));
        }
        const finders = Object.keys(votes).map(Number).filter(i => votes[i] === pick);
        const snap = board.snapshot();
        const others = n - 1;
        let verdict;
        if (finders.length === 0 || finders.length === others) {
          U.range(n).filter(i => i !== scout).forEach(i => board.add(i, 2));
          verdict = finders.length ? "Too obvious! Everyone found it." : "Too cryptic! Nobody found it."; SFX.bad();
        } else { board.add(scout, 3); finders.forEach(i => board.add(i, 3)); verdict = `Perfect pitch! ${U.plural(finders.length, "player")} found it.`; SFX.good(); }
        await ui.msg({
          kicker: "The target was", title: esc(six[pick]), center: false,
          html: `<p class="lead">${verdict}</p><div class="list">${Object.keys(votes).map(Number).map(i => `<div class="li ${votes[i] === pick ? "hl" : ""}"><span>${esc(N[i])}</span><small>${esc(six[votes[i]])}</small></div>`).join("")}</div>${board.html(board.diff(snap))}`,
          btn: t < turns - 1 ? "Next scout" : "Finish"
        });
      }
      return ctx.finish({ board });
    }
  });

  /* ======================= VAR CHECK ======================= */
  const VAR_CARDS = {
    football: [
      ["Anfield", "Liverpool", "Stadium", "Kop", "Red"], ["Hat-trick", "Three", "Goals", "Ball", "Score"], ["Offside", "Line", "Flag", "Behind", "Defender"],
      ["Penalty", "Spot", "Box", "Foul", "Kick"], ["Messi", "Argentina", "Barcelona", "GOAT", "Miami"], ["Cristiano Ronaldo", "Portugal", "Siuuu", "CR7", "Madrid"],
      ["Goalkeeper", "Gloves", "Save", "Net", "Hands"], ["Red card", "Sent off", "Referee", "Yellow", "Foul"], ["World Cup", "Trophy", "FIFA", "Country", "Every four years"],
      ["Champions League", "Europe", "Anthem", "Final", "Trophy"], ["Wembley", "London", "Arch", "England", "Stadium"], ["Corner", "Flag", "Kick", "Cross", "Header"],
      ["Nutmeg", "Legs", "Through", "Skill", "Ball"], ["Bicycle kick", "Overhead", "Air", "Acrobatic", "Rooney"], ["Transfer", "Fee", "Sign", "Club", "Window"],
      ["Captain", "Armband", "Leader", "Team", "Skipper"], ["VAR", "Video", "Screen", "Referee", "Check"], ["Free kick", "Wall", "Foul", "Curl", "Set piece"],
      ["Derby", "Rivals", "Local", "City", "Match"], ["Manager", "Coach", "Boss", "Tactics", "Sack"], ["Haaland", "Norway", "City", "Striker", "Goals"],
      ["Pep Guardiola", "City", "Barcelona", "Bald", "Manager"], ["Old Trafford", "United", "Manchester", "Theatre", "Stadium"], ["Arsenal", "Gunners", "London", "Emirates", "Red"],
      ["Chelsea", "Blues", "London", "Stamford Bridge", "Abramovich"], ["Tottenham", "Spurs", "London", "Lilywhites", "Cockerel"], ["Real Madrid", "Spain", "White", "Bernabéu", "Galácticos"],
      ["Barcelona", "Spain", "Camp Nou", "Messi", "Catalonia"], ["Bayern Munich", "Germany", "Bundesliga", "Red", "Allianz"], ["Ballon d'Or", "Award", "Best", "Golden", "Messi"],
      ["Golden Boot", "Top scorer", "Award", "Goals", "Shoe"], ["Shin pads", "Legs", "Protect", "Socks", "Kit"], ["Kit", "Shirt", "Shorts", "Colours", "Wear"],
      ["Referee", "Whistle", "Cards", "Official", "Match"], ["Throw-in", "Hands", "Line", "Out", "Restart"], ["Extra time", "30 minutes", "Draw", "Overtime", "Added"],
      ["Penalty shootout", "Spot", "Kicks", "Draw", "Goalkeeper"], ["Clean sheet", "Conceded", "Zero", "Goalkeeper", "Nil"], ["Own goal", "Wrong", "Net", "Defender", "Score"],
      ["Panenka", "Chip", "Penalty", "Czech", "Middle"], ["Rabona", "Leg", "Behind", "Cross", "Kick"], ["Header", "Head", "Ball", "Cross", "Air"],
      ["Mbappé", "France", "PSG", "Real Madrid", "Fast"], ["Bellingham", "England", "Madrid", "Dortmund", "Birmingham"], ["Salah", "Egypt", "Liverpool", "Egyptian King", "Mo"],
      ["Sir Alex Ferguson", "United", "Manager", "Scottish", "Hairdryer"], ["Jürgen Klopp", "Liverpool", "German", "Heavy metal", "Dortmund"], ["Mourinho", "Special One", "Chelsea", "Portuguese", "Manager"],
      ["Agüero 93:20", "City", "QPR", "Title", "Goal"], ["Hand of God", "Maradona", "Argentina", "England", "1986"], ["Zidane headbutt", "Materazzi", "Final", "2006", "France"],
      ["Siuuu", "Ronaldo", "Celebration", "Jump", "Shout"], ["Fantasy Premier League", "FPL", "Points", "Team", "Captain"], ["EA FC", "FIFA", "Game", "Ultimate Team", "PlayStation"],
      ["Match of the Day", "BBC", "Highlights", "Lineker", "Saturday"], ["Five-a-side", "Small", "Pitch", "Team", "Mates"], ["Sunday league", "Amateur", "Park", "Hangover", "Pub"],
      ["Season ticket", "Stadium", "Year", "Seat", "Fan"], ["Away end", "Fans", "Visitors", "Stand", "Travel"], ["Dressing room", "Changing", "Team", "Half-time", "Talk"]
    ],
    general: [
      ["Pizza", "Cheese", "Italy", "Slice", "Dough"], ["Birthday", "Cake", "Candles", "Party", "Age"], ["Netflix", "Stream", "Series", "Watch", "Subscription"],
      ["Elephant", "Trunk", "Big", "Grey", "Ears"], ["Christmas", "Santa", "December", "Presents", "Tree"], ["Beach", "Sand", "Sea", "Sun", "Holiday"],
      ["Dentist", "Teeth", "Drill", "Mouth", "Doctor"], ["Harry Potter", "Wizard", "Hogwarts", "Magic", "Glasses"], ["Spider-Man", "Web", "Marvel", "Peter Parker", "Hero"],
      ["TikTok", "App", "Video", "Dance", "Scroll"], ["Airport", "Plane", "Flight", "Passport", "Travel"], ["Coffee", "Drink", "Caffeine", "Cup", "Morning"],
      ["Wedding", "Marriage", "Bride", "Ring", "Dress"], ["Gym", "Weights", "Exercise", "Muscle", "Workout"], ["Snowman", "Snow", "Carrot", "Winter", "Cold"],
      ["Pirate", "Ship", "Treasure", "Parrot", "Captain"], ["Ghost", "Spooky", "Haunted", "Boo", "Dead"], ["Rainbow", "Colours", "Rain", "Sky", "Arc"],
      ["Selfie", "Photo", "Phone", "Camera", "Face"], ["Hospital", "Doctor", "Nurse", "Sick", "Ambulance"], ["Shark", "Fish", "Teeth", "Ocean", "Jaws"],
      ["Burger", "Bun", "Beef", "McDonald's", "Fries"], ["Kangaroo", "Australia", "Jump", "Pouch", "Hop"], ["Penguin", "Bird", "Cold", "Ice", "Waddle"],
      ["Minecraft", "Blocks", "Game", "Build", "Creeper"], ["Eiffel Tower", "Paris", "France", "Tall", "Metal"], ["Superhero", "Cape", "Powers", "Save", "Villain"],
      ["Alarm clock", "Wake", "Morning", "Ring", "Sleep"], ["Rollercoaster", "Ride", "Theme park", "Fast", "Loop"], ["Teacher", "School", "Class", "Lesson", "Homework"],
      ["Volcano", "Lava", "Erupt", "Mountain", "Hot"], ["Popcorn", "Cinema", "Corn", "Butter", "Pop"], ["Umbrella", "Rain", "Wet", "Open", "Shelter"],
      ["Instagram", "Photos", "App", "Likes", "Stories"], ["Chocolate", "Sweet", "Cocoa", "Bar", "Brown"], ["Moon", "Night", "Space", "Sky", "Astronaut"],
      ["Camping", "Tent", "Outdoors", "Fire", "Sleeping bag"], ["Doughnut", "Ring", "Sweet", "Glaze", "Fried"], ["Taxi", "Car", "Driver", "Ride", "Fare"], ["Zombie", "Undead", "Brains", "Walk", "Apocalypse"]
    ]
  };
  async function teamCardGame(ctx, { deckFor, render, seconds, turns, buttons, foulLabel, introFor, steal = false, tilt = false }) {
    const { ui, names: N } = ctx;
    const teams = await ctx.teams(2);
    const sc = [0, 0], ptr = rotate(teams);
    const deck = deckFor();
    let di = 0;
    const next = () => di < deck.length ? deck[di++] : (deck.push(...U.shuffle(deck.slice(0, di))), deck[di++]);
    for (let r = 0; r < turns; r++) for (const t of [0, 1]) {
      ctx.status(`Turn ${r + 1}/${turns}`);
      const giver = nextGiver(teams, ptr, t);
      const rival = U.pick(teams[1 - t].members);
      await ui.msg({ kicker: `${teams[t].emoji} ${teams[t].name} · turn ${r + 1}/${turns}`, title: introFor(N[giver], N[rival], teams[t]), center: true, html: kit.teamStrip(teams, sc, t), btn: "Start the clock ⏱️" });
      if (tilt) await kit.motionPermission();
      await readyGo(ui);
      const res = await kit.timedCards({ kicker: `${teams[t].emoji} ${esc(N[giver])}`, seconds, next, render, buttons, tilt, scoreOf: log => log.filter(x => x.id === "got").length - log.filter(x => x.id === "foul").length });
      const got = res.log.filter(x => x.id === "got").length, fouls = res.log.filter(x => x.id === "foul").length;
      sc[t] += got - fouls;
      let stealNote = "";
      if (steal && res.last) {
        const s = await ui.choose({ kicker: "Steal!", title: `${teams[1 - t].name}: one guess at the last card`, text: `It was <b>${esc(res.last.w || res.last[0])}</b>.`, options: [{ id: "y", label: "🦊 Stolen! +1", cls: "big" }, { id: "n", label: "No steal", cls: "big" }] });
        if (s === "y") { sc[1 - t]++; stealNote = `<p class="lead">${teams[1 - t].name} stole one!</p>`; SFX.good(); }
      }
      await ui.msg({
        kicker: "Time!", title: `${teams[t].emoji} ${got - fouls >= 0 ? "+" : ""}${got - fouls} this turn`, center: false,
        html: `${stealNote}<div class="list">${res.log.map(x => `<div class="li ${x.id === "got" ? "hl" : x.id === "foul" ? "bad" : ""}"><span>${esc(x.card.w || x.card[0])}</span><small>${x.id === "got" ? "✅" : x.id === "foul" ? "🚨 " + foulLabel : "⏭ skipped"}</small></div>`).join("") || `<p class="lead">Nothing this time!</p>`}</div>${kit.teamStrip(teams, sc)}`,
        btn: "Next"
      });
    }
    const w = sc[0] === sc[1] ? -1 : sc[0] > sc[1] ? 0 : 1;
    return ctx.finish({ title: w < 0 ? "It's a draw!" : `${teams[w].emoji} ${teams[w].name} win!`, winners: w < 0 ? [] : teams[w].members.map(i => N[i]), losers: w < 0 ? [] : teams[1 - w].members, html: kit.teamStrip(teams, sc) });
  }
  SN.teamCardGame = teamCardGame;
  SN.readyGo = readyGo;

  G.push({
    id: "varcheck", name: "VAR Check", emoji: "📺", color: "#ffd23d", section: "words", min: 4, max: 20,
    tagline: "Describe it. Don't say the banned words.",
    pitch: "Describe the word without saying any banned words while a rival watches as the VAR.",
    rules: [
      "Two teams. One player describes, and their team shouts guesses.",
      "Each card has <b>4 banned words</b>. Say one (or part of the target) and the VAR flags it.",
      "A rival sits next to the describer as the <b>VAR</b>, watching the screen and hitting 🚨 on a foul.",
      "✅ +1 · ⏭ skip 0 · 🚨 foul −1.",
      "Most points after all turns wins."
    ],
    options: [{ id: "theme", label: "Cards", type: "choice", def: "football", choices: [["football", "⚽ Football"], ["general", "🌍 General"], ["mixed", "🎲 Mix"]] },
      { id: "secs", label: "Turn length", type: "step", min: 30, max: 120, step: 15, def: 60, unit: "s" }, { id: "turns", label: "Turns per team", type: "step", min: 1, max: 6, def: 3 }],
    run(ctx) {
      const o = ctx.opts;
      return teamCardGame(ctx, {
        deckFor: () => ctx.Packs.draw(o.theme === "mixed" ? [...VAR_CARDS.football, ...VAR_CARDS.general] : VAR_CARDS[o.theme], 999, "varcheck", x => x[0]),
        render: c => `<div class="card-target">${esc(c[0])}</div><div class="banned">${c.slice(1).map(b => `<span>🚫 ${esc(b)}</span>`).join("")}</div>`,
        seconds: o.secs, turns: o.turns, foulLabel: "VAR",
        buttons: [{ id: "foul", label: "🚨 VAR", kind: "danger" }, { id: "skip", label: "⏭ Skip", kind: "ghost" }, { id: "got", label: "✅ Got it", kind: "good" }],
        introFor: (g, r, t) => `${esc(g)} describes.<br><small class="lead">${esc(r)} is the VAR: sit next to them and watch for banned words.</small>`
      });
    }
  });

  /* ======================= THREE HALVES ======================= */
  G.push({
    id: "threehalves", name: "Three Halves", emoji: "⏱️", color: "#60a5fa", section: "words", min: 4, max: 20,
    tagline: "Same names. Harder rules.",
    pitch: "The same deck of names, three halves: describe, then one word, then mime.",
    rules: [
      "Two teams take turns against the clock with the same deck of names.",
      "<b>1st half:</b> describe freely. <b>2nd half:</b> ONE word only. <b>3rd half:</b> mime only, no sounds!",
      "A half ends when the whole deck has been guessed. Then the deck reshuffles for the next half.",
      "Remembering the jokes from earlier halves is the whole point.",
      "The team that's behind kicks off each half."
    ],
    options: ["pack", "diff", { id: "size", label: "Deck size", type: "step", min: 10, max: 40, step: 5, def: 25 }, { id: "secs", label: "Turn length", type: "step", min: 30, max: 90, step: 15, def: 45, unit: "s" },
      { id: "own", label: "Players add their own names", sub: "Each player secretly adds 3 to the deck", type: "toggle", def: false }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const teams = await ctx.teams(2);
      let cards = ctx.Packs.draw(ctx.Packs.pool({ pack: o.pack, diff: o.diff, exclude: ["football-terms", "transfers"] }), o.size, "threehalves").map(x => x.w);
      if (o.own) {
        const mine = [];
        for (let i = 0; i < n; i++) { await ui.pass(N[i]); for (let k = 0; k < 3; k++) mine.push(await ui.ask({ kicker: `${esc(N[i])} · ${k + 1} of 3`, title: "Add a name to the deck", text: "A famous person, player, character or in-joke your friends will know.", placeholder: "Name", maxlength: 30 })); }
        cards = U.shuffle([...mine, ...cards.slice(0, Math.max(0, o.size - mine.length))]);
      }
      const sc = [0, 0], ptr = rotate(teams);
      const HALF = [["1st half", "Describe freely", "Say anything except the name itself."], ["2nd half", "ONE word only", "Just one word per card. Make it count."], ["3rd half", "Mime only", "No words, no sounds. Act it out!"]];
      let lastStart = 1;
      for (let h = 0; h < 3; h++) {
        let deck = U.shuffle(cards);
        await ui.msg({ kicker: HALF[h][0], title: HALF[h][1], text: HALF[h][2], html: kit.teamStrip(teams, sc), btn: "Kick off" });
        let t = sc[0] === sc[1] ? 1 - lastStart : sc[0] < sc[1] ? 0 : 1; lastStart = t;
        while (deck.length) {
          ctx.status(`${HALF[h][0]} · ${deck.length} left`);
          const giver = nextGiver(teams, ptr, t);
          await ui.msg({ kicker: `${HALF[h][0]} · ${HALF[h][1]}`, title: `${teams[t].emoji} ${esc(N[giver])} is up`, text: `${deck.length} cards left in this half.`, html: kit.teamStrip(teams, sc, t), btn: "Start the clock ⏱️" });
          await readyGo(ui);
          const res = await kit.timedCards({
            kicker: HALF[h][1], seconds: o.secs,
            next: act => { if (act === "got") deck.shift(); else if (act === "skip") deck.push(deck.shift()); return deck.length ? deck[0] : null; },
            render: c => `<div class="card-target">${esc(c)}</div>`,
            buttons: [{ id: "skip", label: "⏭ Skip", kind: "ghost" }, { id: "got", label: "✅ Got it", kind: "good" }]
          });
          const got = res.log.filter(x => x.id === "got").length;
          sc[t] += got;
          await ui.msg({ kicker: "Time!", title: `${teams[t].emoji} +${got}`, html: kit.teamStrip(teams, sc), btn: deck.length ? "Next team" : "End of half" });
          t = 1 - t;
        }
      }
      const w = sc[0] === sc[1] ? -1 : sc[0] > sc[1] ? 0 : 1;
      return ctx.finish({ title: w < 0 ? "It's a draw!" : `${teams[w].emoji} ${teams[w].name} win!`, winners: w < 0 ? [] : teams[w].members.map(i => N[i]), losers: w < 0 ? [] : teams[1 - w].members, html: kit.teamStrip(teams, sc) });
    }
  });

  /* ======================= BROW BALL ======================= */
  G.push({
    id: "browball", name: "Brow Ball", emoji: "🤯", color: "#fb7185", section: "words", min: 4, max: 20,
    tagline: "Phone on your forehead. Tilt to score.",
    pitch: "Hold the phone to your forehead while your team describes who's on it.",
    rules: [
      "The guesser holds the phone on their forehead, screen facing the team.",
      "The team describes the name. Football twist: <b>career clues only</b> (clubs, stats, trophies).",
      "Tilt the phone <b>down</b> when you get it, tilt <b>up</b> to pass. Teammates can tap the buttons instead.",
      "When time's up, the rivals get <b>one steal guess</b> at the card left on screen.",
      "Most points wins."
    ],
    options: ["pack", "diff", { id: "secs", label: "Turn length", type: "step", min: 30, max: 90, step: 15, def: 60, unit: "s" }, { id: "turns", label: "Turns per team", type: "step", min: 1, max: 6, def: 2 },
      { id: "tilt", label: "Tilt controls", sub: "Uses the motion sensor", type: "toggle", def: true }],
    run(ctx) {
      const o = ctx.opts;
      const people = o.pack === "general" ? ["g-celebs", "g-music", "g-films", "g-animals", "g-jobs"] : o.pack === "football" ? ["current-stars", "legends", "premier-league-icons", "goalkeepers", "managers", "wonderkids", "pundits-owners-refs", "clubs"] : null;
      return teamCardGame(ctx, {
        deckFor: () => ctx.Packs.draw(ctx.Packs.pool({ pack: o.pack, diff: o.diff, cats: people || undefined }), 999, "browball"),
        render: c => `<div class="card-target forehead">${esc(c.w)}</div>`,
        seconds: o.secs, turns: o.turns, foulLabel: "", steal: true, tilt: o.tilt,
        buttons: [{ id: "skip", label: "⏭ Pass", kind: "ghost" }, { id: "got", label: "✅ Got it", kind: "good" }],
        introFor: (g) => `${esc(g)}: phone on your forehead! 🤯<br><small class="lead">Screen facing your team. Tilt down = got it, tilt up = pass.</small>`
      });
    }
  });
})();
