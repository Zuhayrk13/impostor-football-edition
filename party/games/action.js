/* Action & Reflex games */
(() => {
  "use strict";
  const G = window.SN_GAMES = window.SN_GAMES || [];
  const { U, SFX, kit } = SN;
  const esc = U.esc;

  /* ======================= HOT BALL ======================= */
  const HOT = {
    football: ["Premier League clubs", "Goalkeepers", "Clubs that have won the Champions League", "Brazilian footballers", "Football managers", "Football stadiums",
      "Countries that have hosted a World Cup", "Players who've played for Real Madrid", "Football words and terms", "Things in a football kit bag", "Famous strikers",
      "Italian clubs", "Spanish clubs", "German clubs", "French footballers", "England players (any era)", "Players who've played for Barcelona", "Football trophies",
      "Football pundits", "African footballers", "Argentine footballers", "Clubs in London", "Dutch footballers", "Portuguese footballers", "Football boot brands",
      "Players who've played for Chelsea", "Players who've played for Man United", "Players who've played for Liverpool", "Players who've played for Arsenal",
      "Ballon d'Or winners", "Famous goal celebrations", "Clubs with 'United' in the name", "Clubs with 'City' in the name", "National team nicknames", "Football video games"],
    general: ["Fast-food chains", "Rappers", "Marvel characters", "Fruits", "Countries in Europe", "Things in a kitchen", "Car brands", "Disney films", "Pizza toppings",
      "Things that are red", "Sports (not football)", "Words that rhyme with 'ball'", "Breakfast foods", "Capital cities", "Video games", "Pokémon", "Things at the beach",
      "Jobs", "Clothing", "Colours", "Sea creatures", "Body parts", "School subjects", "Board games", "Chocolate bars", "Social media apps", "Singers",
      "Things with wheels", "Animals that can fly", "TV shows", "Famous YouTubers", "Vegetables", "Things in a bathroom", "Cartoon characters", "Musical instruments"]
  };
  G.push({
    id: "hotball", name: "Hot Ball", emoji: "💣", color: "#ef4444", section: "action", min: 3, max: 20,
    tagline: "Name one and pass, before it blows.",
    pitch: "Category hot potato with a hidden fuse. Name one, pass the phone, don't be holding it when it blows.",
    rules: [
      "A category appears, like “Premier League goalkeepers”.",
      "Name one thing that fits, then pass the phone to the next player. Quick!",
      "There's a <b>hidden fuse</b>. The ticking speeds up, but nobody knows exactly when it'll blow.",
      "Holding it when it blows? You lose a life. Repeats or wrong answers can be challenged by the group.",
      "Lose all your lives and you're out. Last player standing wins."
    ],
    options: ["theme", { id: "lives", label: "Lives", type: "step", min: 1, max: 5, def: 3 }, { id: "fuse", label: "Fuse", type: "choice", def: "normal", choices: [["short", "⚡ Short"], ["normal", "⏱️ Normal"], ["long", "🐢 Long"]] }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const lives = N.map(() => o.lives);
      const list = o.theme === "mixed" ? [...HOT.football, ...HOT.general] : HOT[o.theme];
      const [lo, hi] = { short: [8, 20], normal: [14, 38], long: [25, 60] }[o.fuse];
      const alive = () => U.range(n).filter(i => lives[i] > 0);
      const strip = () => `<div class="list">${N.map((nm, i) => `<div class="li ${lives[i] ? "" : "bad"}"><span>${esc(nm)}</span><span>${lives[i] ? "❤️".repeat(lives[i]) : "💀 out"}</span></div>`).join("")}</div>`;
      let starter = U.pick(alive());
      while (alive().length > 1) {
        await ui.msg({ kicker: "Hot Ball", title: `${esc(N[starter])} starts`, center: false, html: strip(), btn: "Light the fuse 🔥" });
        const fuse = (lo + Math.random() * (hi - lo)) * 1000;
        await ui.view({
          body: `<div class="center"><p class="kicker">Name one…</p><div class="big-card" id="cat"></div><div class="bomb" id="bomb">💣</div><p class="lead">Name one, then pass!</p></div>`,
          foot: `<button class="btn ghost" id="skip">🔄 New category</button>`
        }, (root, done) => {
          const cat = root.querySelector("#cat"), bomb = root.querySelector("#bomb");
          const setCat = () => { cat.textContent = ctx.Packs.draw(list, 1, "hotball")[0]; };
          setCat();
          root.querySelector("#skip").onclick = () => { SFX.tap(); setCat(); };
          const start = Date.now(); let t;
          const tick = () => {
            const el = Date.now() - start, f = el / fuse;
            if (f >= 1) { SFX.boom(); ctx.vibrate([400, 100, 400]); bomb.textContent = "💥"; bomb.classList.add("boom"); setTimeout(done, 900); return; }
            (Math.floor(el / 300) % 2 ? SFX.tick : SFX.tock)();
            bomb.style.transform = `scale(${1 + f * 0.5})`;
            t = setTimeout(tick, Math.max(110, 650 - f * 560));
          };
          tick();
          SN.onCleanup(() => clearTimeout(t));
        });
        const who = await ui.pickPlayer({ kicker: "💥 BOOM!", title: "Who was holding it?", names: N, only: alive() });
        lives[who]--;
        SFX.bad();
        await ui.msg({ kicker: lives[who] ? "−1 life" : "Knocked out!", title: lives[who] ? `${esc(N[who])}: ${"❤️".repeat(lives[who])} left` : `${esc(N[who])} is out! 💀`, center: false, html: strip(), btn: alive().length > 1 ? "Next round" : "Finish" });
        starter = lives[who] ? who : U.pick(alive());
      }
      const w = alive()[0];
      return ctx.finish({ title: `${esc(N[w])} survives!`, winners: [N[w]], losers: U.range(n).filter(i => i !== w), html: strip() });
    }
  });

  /* ======================= STEADY HANDS ======================= */
  const TASKS = ["Name a club starting with B", "Say your favourite player", "Name a goalkeeper", "Say a country that's won the World Cup", "Name a manager",
    "Say a stadium", "Do a quiet goal celebration", "Name a London club", "Say a number between 1 and 99", "Name a fruit", "Whisper a famous chant",
    "Name a Brazilian player", "Name a pizza topping", "Say a famous number 10", "Name an animal", "Say your dream club to play for", "Name a rapper",
    "Say a word that rhymes with 'goal'", "Name a superhero", "Name a fast-food chain", "Say a colour", "Name a city in Spain", "Name a Disney film",
    "Say a famous derby", "Name a trophy", "Say a player with a famous haircut", "Name a car brand", "Say a famous celebration", "Name a TV show", "Name a board game"];
  G.push({
    id: "steadyhands", name: "Steady Hands", emoji: "😴", color: "#a78bfa", section: "action", min: 3, max: 20,
    tagline: "Don't wake the ref.",
    pitch: "Pass the phone round without jolting it. The ref is sleeping, and he's a light sleeper.",
    rules: [
      "The phone is a sleeping referee. 😴 Each holder does a tiny task, then passes it on <b>gently</b>.",
      "The motion sensor feels every jolt. Jolt it and you get a 🟨 booking.",
      "The ref gets more sensitive with every pass.",
      "Two bookings = 🟥 sent off.",
      "After all the passes, fewest cards wins."
    ],
    options: [{ id: "passes", label: "Passes", type: "step", min: 10, max: 40, step: 5, def: 20 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      ui.view({ body: `<div class="center"><div class="ref">😴</div><p class="kicker">Checking the motion sensor…</p></div>` }).catch(() => {});
      await kit.motionPermission(); // iPhone needs this; elsewhere we just listen for real sensor data
      const cards = N.map(() => 0);
      // check the sensor works
      let works = false;
      const sense = e => { const a = e.acceleration || e.accelerationIncludingGravity; if (a && a.x != null) works = true; };
      window.addEventListener("devicemotion", sense);
      try { await ui.sleep(1200); } finally { window.removeEventListener("devicemotion", sense); }
      if (!works) {
        await ui.msg({ kicker: "No motion sensor", title: "This device can't feel jolts", text: "Steady Hands needs a phone's motion sensor. Try it on a phone (the Android app works best).", btn: "Back" });
        return "lobby";
      }
      const playing = () => U.range(n).filter(i => cards[i] < 2);
      let holder = U.rnd(n), passes = 0;
      while (passes < o.passes && playing().length > 1) {
        const thr = Math.max(2.6, 7 - passes * (4.4 / o.passes));
        ctx.status(`Pass ${passes + 1}/${o.passes}`);
        const task = U.pick(TASKS);
        const r = await ui.view({
          body: `<div class="center"><p class="kicker">Pass ${passes + 1} of ${o.passes} · sensitivity ${Math.round((7 - thr) / 4.4 * 100)}%</p>
            <div class="huge-name">${esc(N[holder])}</div><div class="ref" id="ref">😴</div><div class="big-card alt">${esc(task)}</div>
            <div class="meter"><i id="mt"></i></div></div>`,
          foot: `<button class="btn" id="done">Done, now pass it gently 🤫</button>`
        }, (root, done) => {
          const mt = root.querySelector("#mt"), ref = root.querySelector("#ref");
          const t0 = Date.now(); let g = null;
          const h = e => {
            if (Date.now() - t0 < 700) return;
            let m;
            const a = e.acceleration;
            if (a && a.x != null) m = Math.hypot(a.x, a.y, a.z);
            else { const b = e.accelerationIncludingGravity; if (!b) return; if (!g) g = { x: b.x, y: b.y, z: b.z }; g.x = g.x * .9 + b.x * .1; g.y = g.y * .9 + b.y * .1; g.z = g.z * .9 + b.z * .1; m = Math.hypot(b.x - g.x, b.y - g.y, b.z - g.z); }
            mt.style.width = Math.min(100, m / thr * 100) + "%";
            mt.style.background = m > thr * .7 ? "var(--danger)" : "var(--g)";
            if (m > thr * .7) ref.textContent = "😟"; else ref.textContent = "😴";
            if (m > thr) done("jolt");
          };
          window.addEventListener("devicemotion", h);
          SN.onCleanup(() => window.removeEventListener("devicemotion", h));
          root.querySelector("#done").onclick = () => done("ok");
        });
        if (r === "jolt") {
          cards[holder]++; SFX.whistle(); ctx.vibrate([300, 80, 300]);
          await ui.msg({ kicker: "😠 The ref woke up!", title: cards[holder] >= 2 ? `🟥 ${esc(N[holder])} is sent off!` : `🟨 Booking for ${esc(N[holder])}`, btn: "Back to sleep…" });
        }
        passes++;
        const pl = playing(); if (pl.length <= 1) break;
        let nx = (holder + 1) % n; while (cards[nx] >= 2) nx = (nx + 1) % n;
        holder = nx;
      }
      const fewest = Math.min(...cards), most = Math.max(...cards);
      return ctx.finish({
        title: "Full time!", winners: U.range(n).filter(i => cards[i] === fewest).map(i => N[i]), losers: most > fewest ? U.range(n).filter(i => cards[i] === most) : undefined,
        html: `<div class="list">${N.map((nm, i) => `<div class="li ${cards[i] >= 2 ? "bad" : ""}"><span>${esc(nm)}</span><span>${cards[i] >= 2 ? "🟨🟥" : cards[i] ? "🟨" : "✅ clean"}</span></div>`).join("")}</div>`
      });
    }
  });

  /* ======================= SPOT KICK ======================= */
  const DIRS = [["L", "⬅️", "Left"], ["C", "⬆️", "Middle"], ["R", "➡️", "Right"]];
  G.push({
    id: "spotkick", name: "Spot Kick", emoji: "🥅", color: "#10b981", section: "action", min: 2, max: 16,
    tagline: "Bluff and read the shootout.",
    pitch: "A penalty shootout of bluffs and mind games. Spectators bet on every kick.",
    rules: [
      "The taker secretly picks <b>left, middle or right</b> (as seen from the penalty spot). Then talk the keeper into the wrong way!",
      "The keeper secretly picks where to dive, using the same left/middle/right.",
      "Same spot = SAVED. Different = GOAL (unless it hits the post…).",
      "Spectators shout GOAL or SAVE before the reveal, and score a point for calling it right.",
      "Duel: two players. Tournament: everyone in a knockout."
    ],
    options: [{ id: "mode", label: "Format", type: "choice", def: "tournament", choices: [["tournament", "🏆 Tournament"], ["duel", "⚔️ Duel"]] }, { id: "kicks", label: "Kicks each", type: "step", min: 3, max: 5, def: 3 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const bets = new ctx.Board(N);
      const match = async (a, b, label) => {
        const goals = [0, 0], hist = [[], []];
        const tally = () => `<div class="team-score">${[a, b].map((p, k) => `<div style="--tc:${k ? "#3d8bff" : "#ff4d5e"}">${esc(N[p])}<b>${goals[k]}</b><small>${hist[k].map(x => x ? "⚽" : "❌").join("")}</small></div>`).join("")}</div>`;
        let round = 0;
        for (;;) {
          for (const k of [0, 1]) {
            const taker = k ? b : a, keeper = k ? a : b;
            ctx.status(`${label} · kick ${round + 1}`);
            await ui.msg({ kicker: `${label} · kick ${round + 1}`, title: `${esc(N[taker])} steps up…`, html: tally(), btn: "Place the ball" });
            await ui.pass(N[taker], `${esc(N[keeper])}, look away!`);
            const shot = await ui.choose({ kicker: `${esc(N[taker])} · taker`, title: "Where are you shooting?", text: "As seen from the penalty spot.", cols: 3, options: DIRS.map(d => ({ id: d[0], label: d[2], emoji: d[1], cls: "big" })) });
            await ui.msg({ kicker: "Mind games", title: `${esc(N[taker])}: talk to the keeper!`, text: `Bluff, stare, point. Then hand the phone to ${esc(N[keeper])}.`, btn: "Hand it over" });
            await ui.pass(N[keeper], "Pick your dive in secret.");
            const dive = await ui.choose({ kicker: `${esc(N[keeper])} · keeper`, title: "Where are you diving?", text: "Same view as the taker: left / middle / right from the spot.", cols: 3, options: DIRS.map(d => ({ id: d[0], label: d[2], emoji: d[1], cls: "big" })) });
            const specs = U.range(n).filter(i => i !== taker && i !== keeper);
            if (specs.length) await ui.msg({ kicker: "Spectators", title: "GOAL or SAVE?", text: "Shout your call now! 📣", btn: "Take the kick" });
            const post = shot !== dive && Math.random() < 0.07;
            const scored = shot !== dive && !post;
            await ui.view({ body: `<div class="center"><div class="goalframe"><div class="ball-anim shot-${shot}">⚽</div><div class="keeper-anim dive-${dive}">🧤</div></div><div class="big-word">${scored ? "GOAL! ⚽" : post ? "OFF THE POST! 😱" : "SAVED! 🧤"}</div></div>` }, (r, done) => { scored ? SFX.good() : SFX.bad(); ctx.vibrate(scored ? 60 : [60, 40, 60]); setTimeout(done, 1600); });
            goals[k] += scored ? 1 : 0; hist[k].push(scored);
            if (specs.length) {
              const right = await ui.multiPick({ kicker: `It was ${scored ? "a GOAL" : "NO GOAL"}`, title: "Who called it right?", options: specs.map(i => ({ id: String(i), label: esc(N[i]) })), min: 0, max: specs.length, btn: "Award points" });
              right.forEach(i => bets.add(+i, 1));
            }
            // decided early?
            const left0 = Math.max(0, o.kicks - hist[0].length), left1 = Math.max(0, o.kicks - hist[1].length);
            if (round < o.kicks && (goals[0] > goals[1] + left1 || goals[1] > goals[0] + left0)) return goals[0] > goals[1] ? a : b;
          }
          round++;
          if (round >= o.kicks && goals[0] !== goals[1]) return goals[0] > goals[1] ? a : b;
        }
      };
      let champ;
      if (o.mode === "duel" || n === 2) {
        const pair = n === 2 ? [0, 1] : (await ui.multiPick({ kicker: "Duel", title: "Who's in the shootout?", options: N.map((nm, i) => ({ id: String(i), label: esc(nm) })), count: 2 })).map(Number);
        champ = await match(pair[0], pair[1], "Duel");
      } else {
        let field = U.shuffle(U.range(n)), rnd = 1;
        while (field.length > 1) {
          const next = [];
          const nm = field.length === 2 ? "Final" : field.length <= 4 ? "Semi-final" : `Round ${rnd}`;
          await ui.msg({ kicker: "Tournament", title: nm, center: false, html: `<div class="list">${U.range(Math.ceil(field.length / 2)).map(k => field[2 * k + 1] != null ? `<div class="li"><span>${esc(N[field[2 * k]])}</span><small>vs</small><span>${esc(N[field[2 * k + 1]])}</span></div>` : `<div class="li"><span>${esc(N[field[2 * k]])}</span><small>bye ✅</small></div>`).join("")}</div>`, btn: "Kick off" });
          for (let k = 0; k < field.length; k += 2) {
            if (field[k + 1] == null) { next.push(field[k]); continue; }
            const w = await match(field[k], field[k + 1], nm);
            SFX.fanfare();
            await ui.msg({ kicker: nm, title: `${esc(N[w])} goes through!`, btn: "Continue" });
            next.push(w);
          }
          field = next; rnd++;
        }
        champ = field[0];
      }
      return ctx.finish({ title: `🏆 ${esc(N[champ])} wins the shootout!`, winners: [N[champ]], losers: U.range(n).filter(i => i !== champ), html: n > 2 ? `<h3 class="sec">Spectator calls</h3>${bets.html()}` : "" });
    }
  });

  /* ======================= MIME THE MOMENT ======================= */
  const MIMES = {
    football: ["Zidane headbutt", "Rooney bicycle kick", "Siuuu celebration", "Hand of God", "Agüero 93:20", "Gerrard slip", "Bale's overhead kick", "Peter Crouch robot dance",
      "Haaland meditation celebration", "Cold Palmer celebration", "Messi lifting the World Cup", "Suárez bite", "Penalty miss over the bar", "Goalkeeper diving save",
      "Referee giving a red card", "Diving for a penalty", "Manager losing it on the touchline", "Mourinho knee slide", "Klopp fist pumps", "Ronaldo free-kick stance",
      "Panenka penalty", "Nutmeg", "Rabona", "Throw-in", "Corner kick", "Header", "Taking a long throw", "Kissing the badge", "Shirt off celebration", "VAR check",
      "Substitution board", "Fan crying in the stands", "Goalkeeper punching the ball", "Mexican wave", "Players' tunnel walk", "Lifting the Premier League trophy",
      "Penalty shootout walk", "Corner flag dance", "Backheel goal", "Slide tackle", "Free-kick wall jumping", "Linesman raising the flag", "Bottle flip celebration", "Knee slide"],
    general: ["Brushing your teeth", "Riding a horse", "Changing a baby's nappy", "Walking a dog", "Taking a selfie", "Surfing", "Skydiving", "Making a pizza",
      "Playing the drums", "Climbing a mountain", "Being a statue", "Getting stuck in a lift", "Doing yoga", "Ice skating", "Washing a car", "Bowling",
      "Spider-Man", "Superman flying", "Titanic 'I'm flying' scene", "Harry Potter casting a spell", "A zombie", "A robot", "A T-rex", "A chicken", "A monkey",
      "A penguin", "Fishing", "Eating spaghetti", "Opening a present", "Losing your keys", "Stepping on Lego", "Sneezing", "Playing the violin", "A magician's trick",
      "Boxing", "Golf swing", "Tennis serve", "Basketball dunk", "Rowing a boat", "Playing video games"]
  };
  G.push({
    id: "mime", name: "Mime the Moment", emoji: "🎭", color: "#fb923c", section: "action", min: 4, max: 20,
    tagline: "Act it out. No words.",
    pitch: "Act out iconic moments, celebrations and everyday chaos against the clock.",
    rules: [
      "Two teams. The actor sees the card and acts it out. <b>No words, no sounds!</b>",
      "Their team shouts guesses.",
      "✅ +1 · ⏭ skip as many as you like.",
      "Most points after all turns wins."
    ],
    options: ["theme", { id: "secs", label: "Turn length", type: "step", min: 30, max: 120, step: 15, def: 60, unit: "s" }, { id: "turns", label: "Turns per team", type: "step", min: 1, max: 6, def: 3 }],
    run(ctx) {
      const o = ctx.opts;
      const list = (o.theme === "mixed" ? [...MIMES.football, ...MIMES.general] : MIMES[o.theme]).map(w => ({ w }));
      return SN.teamCardGame(ctx, {
        deckFor: () => ctx.Packs.draw(list, 999, "mime"),
        render: c => `<div class="card-target">${esc(c.w)}</div><p class="small center-text">🤐 No words, no sounds</p>`,
        seconds: o.secs, turns: o.turns, foulLabel: "",
        buttons: [{ id: "skip", label: "⏭ Skip", kind: "ghost" }, { id: "got", label: "✅ Got it", kind: "good" }],
        introFor: g => `${esc(g)} is acting! 🎭<br><small class="lead">Only ${esc(g)} looks at the screen.</small>`
      });
    }
  });

  /* ======================= TERRACE HUM ======================= */
  const HUMS = {
    football: ["Champions League anthem", "You'll Never Walk Alone", "Match of the Day theme", "Three Lions (Football's Coming Home)", "Seven Nation Army", "Sweet Caroline",
      "Hey Baby (Hey Hey Baby)", "Freed from Desire", "Vindaloo", "Waka Waka", "Premier League anthem", "Ole Ole Ole", "Glory Glory", "Blue Moon",
      "Wonderwall", "We Are the Champions", "Go West", "When the Saints Go Marching In", "Mr. Brightside", "I'm Forever Blowing Bubbles", "Wavin' Flag", "God Save the King"],
    general: ["Happy Birthday", "Jingle Bells", "Baby Shark", "Bohemian Rhapsody", "Shape of You", "Billie Jean", "Bad Guy", "Let It Go", "Despacito", "Gangnam Style",
      "Star Wars theme", "Harry Potter theme", "James Bond theme", "Mission: Impossible theme", "Jaws theme", "Pink Panther theme", "Tetris theme", "Super Mario theme",
      "Never Gonna Give You Up", "Africa", "Uptown Funk", "Rolling in the Deep", "Blinding Lights", "Old Town Road", "Dancing Queen", "Livin' on a Prayer",
      "Somebody That I Used to Know", "Single Ladies", "Thriller", "Smells Like Teen Spirit", "Hey Jude", "Ghostbusters theme", "The Simpsons theme", "Friends theme (I'll Be There for You)",
      "Twinkle Twinkle Little Star", "Macarena", "YMCA", "All I Want for Christmas Is You", "The Lion King: Circle of Life", "Pirates of the Caribbean theme"]
  };
  G.push({
    id: "terracehum", name: "Terrace Hum", emoji: "🎶", color: "#06b6d4", section: "action", min: 4, max: 20,
    tagline: "Hum it. They guess it.",
    pitch: "Hum the chant, anthem or song for your team to guess. Whisper rounds use the mic.",
    rules: [
      "Two teams. The hummer sees a song or chant and <b>hums it</b>: no words!",
      "Their team shouts the title.",
      "<b>Whisper mode:</b> the microphone listens, and it shouts at you if you get too loud. 🤫",
      "✅ +1 · ⏭ skip. Most points wins."
    ],
    options: ["theme", { id: "secs", label: "Turn length", type: "step", min: 30, max: 120, step: 15, def: 60, unit: "s" }, { id: "turns", label: "Turns per team", type: "step", min: 1, max: 6, def: 2 },
      { id: "whisper", label: "Whisper mode", sub: "Uses the microphone to catch loud hummers", type: "toggle", def: false }],
    async run(ctx) {
      const o = ctx.opts;
      const list = (o.theme === "mixed" ? [...HUMS.football, ...HUMS.general] : HUMS[o.theme]).map(w => ({ w }));
      let mic = null;
      if (o.whisper) {
        mic = await kit.mic();
        if (!mic) await ctx.ui.msg({ kicker: "Microphone", title: "No mic access", text: "Whisper mode is off this time. Hum away!", btn: "OK" });
      }
      // a floating loudness meter that survives screen changes
      let meter = null, iv = null;
      if (mic) {
        meter = document.createElement("div"); meter.className = "mic-meter"; meter.innerHTML = "<i></i><span>🤫</span>"; document.body.appendChild(meter);
        let strikes = 0, last = 0;
        iv = setInterval(() => {
          const l = mic.level(); meter.querySelector("i").style.width = Math.min(100, l * 100) + "%";
          meter.classList.toggle("loud", l > .6);
          if (l > .6 && Date.now() - last > 1500) { last = Date.now(); strikes++; SFX.buzz(); ctx.vibrate(200); meter.querySelector("span").textContent = `📢 TOO LOUD! (${strikes})`; setTimeout(() => meter && (meter.querySelector("span").textContent = "🤫"), 1200); }
        }, 80);
      }
      try {
        return await SN.teamCardGame(ctx, {
          deckFor: () => ctx.Packs.draw(list, 999, "terracehum"),
          render: c => `<div class="card-target">${esc(c.w)}</div><p class="small center-text">🎵 Hum only, no words!</p>`,
          seconds: o.secs, turns: o.turns, foulLabel: "",
          buttons: [{ id: "skip", label: "⏭ Skip", kind: "ghost" }, { id: "got", label: "✅ Got it", kind: "good" }],
          introFor: g => `${esc(g)} is humming! 🎶<br><small class="lead">Only ${esc(g)} looks at the screen.</small>`
        });
      } finally { clearInterval(iv); meter && meter.remove(); mic && mic.stop(); }
    }
  });

  /* ======================= SNAP SCOUT ======================= */
  const SNAPS = ["Find something in your club's colours", "Recreate a famous goal celebration", "Your best 'just been sent off' face", "Something that looks like a football",
    "The most expensive-looking thing in the room", "Your best manager-on-the-touchline pose", "Something red", "A trophy (any object counts)", "Your best penalty-miss face",
    "Something that's round", "The weirdest thing within reach", "Recreate a famous film poster", "Something older than you", "Your best 'VAR says no' reaction",
    "A shoe (the uglier the better)", "Something green like a pitch", "Your best goalkeeper save", "Something you could use as a goalpost", "Your best 'signing announcement' pose",
    "Something that smells good", "The most random snack nearby", "Something with a number on it", "Recreate an album cover", "Your best supervillain face",
    "Something soft", "A selfie with the ugliest thing you can find", "Something yellow", "Your best 'we've just won the league' face", "Something you'd take to a desert island",
    "A photo that looks like it's from space", "Something that sparkles", "Your best 'the ref's blind' reaction"];
  G.push({
    id: "snapscout", name: "Snap Scout", emoji: "📸", color: "#f59e0b", section: "action", min: 3, max: 10,
    tagline: "20-second photo scavenger hunt.",
    pitch: "A photo challenge appears. Everyone gets 20 seconds with the camera. Best snap wins.",
    rules: [
      "A challenge appears, like “Recreate a famous goal celebration”.",
      "Pass the phone. Each player gets <b>20 seconds</b> to snap their photo.",
      "See all the photos together, then everyone secretly votes for the best (not their own).",
      "Each vote = 1 point. Photos stay on this phone and aren't saved."
    ],
    options: [{ id: "rounds", label: "Rounds", type: "step", min: 1, max: 6, def: 3 }, { id: "secs", label: "Time per photo", type: "step", min: 10, max: 60, step: 5, def: 20, unit: "s" }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const board = new ctx.Board(N);
      let noCam = false;
      for (let r = 1; r <= o.rounds; r++) {
        ctx.status(`Round ${r}/${o.rounds}`);
        const ch = ctx.Packs.draw(SNAPS, 1, "snapscout")[0];
        await ui.msg({ kicker: `Round ${r}`, title: esc(ch), text: `${o.secs} seconds each. Pass the phone!`, btn: "Start" });
        const pics = [];
        for (let i = 0; i < n; i++) {
          await ui.pass(N[i], "Camera ready?");
          if (noCam) { pics[i] = null; await ui.msg({ kicker: esc(N[i]), title: "No camera", text: "Show the group your find instead!", btn: "Done" }); continue; }
          pics[i] = await ui.view({
            body: `<div class="stack"><p class="kicker">${esc(N[i])} · <span id="cl">${o.secs}</span>s</p><h2 class="title" style="font-size:20px">${esc(ch)}</h2>
              <div class="cam"><video id="v" playsinline autoplay muted></video><img id="shot" alt=""></div><p class="err" id="err"></p></div>`,
            foot: `<div class="btn-row"><button class="btn ghost" id="flip">🔄 Flip</button><button class="btn" id="snap" disabled>📸 Snap</button></div>`
          }, async (root, done) => {
            const v = root.querySelector("#v"), err = root.querySelector("#err"), cl = root.querySelector("#cl");
            let stream = null, facing = "user", shot = null, closed = false;
            const stop = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
            SN.onCleanup(() => { closed = true; stop(); });
            const start = async () => {
              stop();
              try {
                const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing }, audio: false });
                if (closed) { s.getTracks().forEach(t => t.stop()); return; } // turn ended while the camera was starting
                stream = s; v.srcObject = s; root.querySelector("#snap").disabled = false; err.textContent = "";
                v.style.transform = facing === "user" ? "scaleX(-1)" : "none";
              } catch (e) {
                if (closed) return;
                if (facing !== "user") { facing = "user"; err.textContent = "No back camera, using the front one."; return start(); }
                err.textContent = "Couldn't open the camera."; noCam = true; setTimeout(() => done(null), 1500);
              }
            };
            const capture = () => {
              if (!stream || !v.videoWidth) return null;
              const c = document.createElement("canvas"), s = 480 / Math.max(v.videoWidth, v.videoHeight);
              c.width = Math.round(v.videoWidth * s); c.height = Math.round(v.videoHeight * s);
              const x = c.getContext("2d");
              if (facing === "user") { x.translate(c.width, 0); x.scale(-1, 1); }
              x.drawImage(v, 0, 0, c.width, c.height);
              return c.toDataURL("image/jpeg", .75);
            };
            root.querySelector("#flip").onclick = () => { facing = facing === "user" ? "environment" : "user"; start(); };
            root.querySelector("#snap").onclick = () => { shot = capture(); SFX.reveal(); ctx.vibrate(40); done(shot); };
            const tm = ui.timer(o.secs, { onTick: l => cl.textContent = Math.ceil(l), onEnd: () => done(capture()) });
            await start();
          });
        }
        if (pics.every(p => !p)) noCam = true;
        await ui.msg({
          kicker: "Gallery", title: esc(ch), center: false,
          html: `<div class="gallery">${N.map((nm, i) => `<figure>${pics[i] ? `<img src="${pics[i]}" alt="">` : `<div class="nopic">🙈</div>`}<figcaption>${esc(nm)}</figcaption></figure>`).join("")}</div>`,
          btn: "Vote in secret"
        });
        const { tally } = await ui.secretVote({ names: N, voters: U.range(n), candidates: U.range(n), title: "Best snap?" });
        const snap = board.snapshot(); tally.forEach((v, i) => board.add(i, v));
        const top = Math.max(...tally); const best = U.range(n).filter(i => tally[i] === top);
        await ui.msg({ kicker: "Winner", title: best.map(i => esc(N[i])).join(" & "), center: false, html: (pics[best[0]] ? `<div class="gallery one"><figure><img src="${pics[best[0]]}" alt=""></figure></div>` : "") + board.html(board.diff(snap)), btn: r < o.rounds ? "Next round" : "Finish" });
      }
      return ctx.finish({ board });
    }
  });
})();
