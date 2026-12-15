/* Drawing games */
(() => {
  "use strict";
  const G = window.SN_GAMES = window.SN_GAMES || [];
  const { U, SFX, kit } = SN;
  const esc = U.esc;
  const COLORS = ["#ffffff", "#ff4d5e", "#3d8bff", "#ffd23d", "#2ee59d", "#c084fc", "#fb923c", "#111111"];
  const DRAWABLE = {
    football: ["Goalpost", "Corner flag", "Football boot", "Trophy", "Red card", "Whistle", "Goalkeeper gloves", "Penalty", "Bicycle kick", "Stadium", "Scarf",
      "Mascot", "Medal", "Header", "Free-kick wall", "Captain's armband", "Shin pads", "Substitutes board", "Dugout", "Floodlights", "Team bus", "World Cup trophy",
      "Football shirt", "Crowd", "Penalty spot", "Linesman's flag", "Knee slide", "Diving save", "Nutmeg", "Throw-in", "Water bottle", "Tactics board", "Ballon d'Or",
      "Hat-trick", "Referee", "Own goal", "Rainbow flick", "Goal net", "Ticket", "Burger van"],
    general: ["Elephant", "Pizza", "Rocket", "Snowman", "Giraffe", "Rainbow", "Castle", "Spider", "Ice cream", "Shark", "Dinosaur", "Robot", "Mermaid", "Volcano",
      "Ghost", "Pirate ship", "Sunglasses", "Birthday cake", "Camel", "Octopus", "Lighthouse", "Unicorn", "Helicopter", "Penguin", "Hot dog", "Snail", "Treehouse",
      "Alien", "Dragon", "Banana", "Mountain", "Teapot", "Crown", "Bicycle", "Owl", "Cactus", "Tent", "Butterfly", "Toilet", "Mobile phone"]
  };
  const PROMPTS = {
    football: ["Messi lifting the World Cup", "A goalkeeper flapping at a cross", "Referee chased by angry players", "Fan crying in the rain", "Manager throwing a water bottle",
      "Penalty sent into the stands", "A Sunday league player with a hangover", "Ronaldo's Siuuu", "Mascot dancing at half-time", "VAR taking forever", "Striker missing an open goal",
      "Kit man with too many bags", "Team bus stuck in traffic", "A pitch invader", "The trophy parade", "A dog running onto the pitch", "Player rolling around faking injury",
      "Away fans singing", "A free kick hitting the wall", "A massive transfer announcement"],
    general: ["A cat DJing at a party", "A shark at a dentist", "Grandma on a skateboard", "A snowman on holiday", "Alien ordering a burger", "A dinosaur doing yoga",
      "A pizza flying through space", "A cow riding a bike", "Superhero doing the washing up", "A haunted fridge", "Penguin at a job interview", "A wedding on a rollercoaster",
      "A dog driving a bus", "A wizard stuck in traffic", "Robot falling in love", "A giraffe in a lift", "Monkey stealing sunglasses", "A volcano at a birthday party",
      "Pirates on a pedalo", "A ghost taking a selfie"]
  };

  /* full-screen drawing step: returns strokes */
  function drawStep(ui, { kicker, title, seconds, color = "#ffffff" }) {
    return ui.view({
      cls: "drawing",
      body: `<p class="kicker">${kicker} · <span id="cl">${seconds}</span>s</p><h2 class="title" style="font-size:20px">${title}</h2>
        <canvas class="canvas" id="cv"></canvas>
        <div class="palette">${COLORS.map(c => `<button class="sw ${c === color ? "on" : ""}" data-c="${c}" style="background:${c}"></button>`).join("")}
          <button class="sw tool" id="thin">✏️</button><button class="sw tool" id="undo">↩️</button></div>`,
      foot: `<button class="btn" id="done">Done drawing</button>`
    }, (root, done) => {
      const cv = root.querySelector("#cv");
      const p = kit.pad(cv, { color });
      let thin = false;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { p.setColor(b.dataset.c); root.querySelectorAll("[data-c]").forEach(x => x.classList.toggle("on", x === b)); });
      root.querySelector("#thin").onclick = e => { thin = !thin; p.setWidth(thin ? 3 : 6); e.currentTarget.classList.toggle("on", thin); };
      root.querySelector("#undo").onclick = () => p.undo();
      const cl = root.querySelector("#cl");
      ui.timer(seconds, { onTick: l => cl.textContent = Math.ceil(l), onEnd: () => done(p.strokes.slice()) });
      root.querySelector("#done").onclick = () => done(p.strokes.slice());
    });
  }

  /* ======================= SKETCH RELAY ======================= */
  G.push({
    id: "sketchrelay", name: "Sketch Relay", emoji: "🖍️", color: "#ec4899", section: "action", min: 3, max: 12,
    tagline: "Draw, guess, draw… then laugh.",
    pitch: "Draw the prompt, guess the drawing, draw the guess… then watch how far it drifted.",
    rules: [
      "The first player draws a secret prompt.",
      "The next player sees <b>only the drawing</b> and writes what they think it is.",
      "The next sees only that guess and draws it… and so on round the group.",
      "At the end, replay every chain from start to finish. Chaos guaranteed."
    ],
    options: ["theme", { id: "chains", label: "Chains", sub: "More chains = more laughs (and a longer game)", type: "step", min: 1, max: 6, def: 2 }, { id: "secs", label: "Drawing time", type: "step", min: 30, max: 120, step: 15, def: 60, unit: "s" }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const C = Math.min(o.chains, n);
      const list = o.theme === "mixed" ? [...PROMPTS.football, ...PROMPTS.general] : PROMPTS[o.theme];
      const starts = ctx.Packs.draw(list, C, "sketchrelay");
      const chains = starts.map((p, c) => ({ start: p, owner: c, steps: [] }));
      for (let s = 0; s < n; s++) {
        for (let c = 0; c < C; c++) {
          const p = (c + s) % n, ch = chains[c];
          ctx.status(`Step ${s + 1}/${n}${C > 1 ? ` · chain ${c + 1}` : ""}`);
          await ui.pass(N[p]);
          const prev = ch.steps[ch.steps.length - 1];
          if (s % 2 === 0) {
            const prompt = s === 0 ? ch.start : prev.text;
            const strokes = await drawStep(ui, { kicker: esc(N[p]), title: `Draw: <u>${esc(prompt)}</u>`, seconds: o.secs, color: COLORS[(c + s) % 6] });
            ch.steps.push({ type: "draw", by: p, strokes });
          } else {
            const guess = await ui.view({
              body: `<div class="stack"><p class="kicker">${esc(N[p])}</p><h2 class="title" style="font-size:22px">What is this?</h2><canvas class="canvas" id="cv"></canvas>
                <input class="field" id="f" maxlength="50" placeholder="Your guess" autocomplete="off"><p class="err" id="err"></p></div>`,
              foot: `<button class="btn" id="ok">Lock in guess</button>`
            }, (root, done) => {
              kit.paint(root.querySelector("#cv"), prev.strokes);
              const f = root.querySelector("#f"), go = () => { if (!f.value.trim()) { root.querySelector("#err").textContent = "Type a guess"; return; } done(f.value.trim()); };
              root.querySelector("#ok").onclick = go; f.addEventListener("keydown", e => e.key === "Enter" && go());
            });
            ch.steps.push({ type: "guess", by: p, text: guess });
          }
        }
      }
      for (let c = 0; c < C; c++) {
        const ch = chains[c];
        await ui.view({
          body: `<div class="stack"><p class="kicker">Replay · chain ${c + 1} of ${C}</p><div class="replay">
            <div class="rp-txt"><small>Started as</small>${esc(ch.start)}</div>
            ${ch.steps.map((st, k) => st.type === "draw" ? `<div class="rp-draw"><small>${esc(N[st.by])} drew</small><canvas class="canvas sm" data-k="${k}"></canvas></div>` : `<div class="rp-txt"><small>${esc(N[st.by])} guessed</small>${esc(st.text)}</div>`).join("")}
          </div></div>`,
          foot: `<button class="btn" data-go="ok">${c < C - 1 ? "Next chain" : "Finish"}</button>`
        }, root => root.querySelectorAll("canvas[data-k]").forEach(cv => kit.paint(cv, ch.steps[+cv.dataset.k].strokes)));
      }
      return ctx.finish({ title: "What a masterpiece. 🖼️", winners: [] });
    }
  });

  /* ======================= FAKE FAN ARTIST ======================= */
  G.push({
    id: "fakeartist", name: "Fake Fan Artist", emoji: "🎨", color: "#f472b6", section: "bluff", min: 4, max: 10,
    tagline: "One artist has no idea what we're drawing.",
    pitch: "Everyone adds one line to a shared drawing. One artist is faking it.",
    rules: [
      "Everyone sees the category. Everyone except the <b>fake artist</b> also sees the word.",
      "Take turns adding <b>one single line</b> to the shared drawing, two laps each.",
      "Don't make it too obvious, or the fake will work it out!",
      "Vote on who the fake is. Ties save the fake.",
      "A caught fake can still win by guessing the word."
    ],
    options: [{ id: "theme", label: "Words", type: "choice", def: "football", choices: [["football", "⚽ Football"], ["general", "🌍 General"], ["mixed", "🎲 Mix"]] }, { id: "rounds", label: "Rounds", type: "step", min: 1, max: 6, def: 2 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const board = new ctx.Board(N);
      const list = o.theme === "mixed" ? [...DRAWABLE.football, ...DRAWABLE.general] : DRAWABLE[o.theme];
      const catName = o.theme === "general" ? "General" : o.theme === "football" ? "Football" : "Anything";
      for (let r = 1; r <= o.rounds; r++) {
        ctx.status(`Round ${r}/${o.rounds}`);
        const word = ctx.Packs.draw(list, 1, "fakeartist")[0];
        const fake = U.rnd(n);
        await ui.msg({ kicker: `Round ${r}`, title: "Get your word", text: "Pass the phone round.", btn: "Deal" });
        for (let i = 0; i < n; i++) await ui.passReveal(N[i], i === fake ? `<div class="emoji">🎨</div><div class="tag">You are the</div><div class="big-word">FAKE ARTIST</div><div class="sub">Category: ${catName}. Fake it!</div>` : `<div class="tag">${catName} · draw this</div><div class="big-word">${esc(word)}</div>`, { danger: i === fake });
        const start = U.rnd(n);
        const order = [...U.range(n).map(k => (start + k) % n), ...U.range(n).map(k => (start + k) % n)];
        const strokes = await ui.view({
          cls: "drawing",
          body: `<p class="kicker" id="who"></p><canvas class="canvas" id="cv"></canvas><p class="lead center-text" id="hint"></p>`,
          foot: `<button class="btn" id="next" disabled>Next artist</button>`
        }, (root, done) => {
          let cv = root.querySelector("#cv");
          const who = root.querySelector("#who"), hint = root.querySelector("#hint"), nx = root.querySelector("#next");
          let k = 0, p;
          const base = [];
          const turn = () => {
            const pl = order[k], col = COLORS[1 + pl % 7];
            who.innerHTML = `<span style="color:${col}">●</span> ${esc(N[pl])} · lap ${k < n ? 1 : 2} of 2 · line ${k + 1}/${order.length}`;
            hint.textContent = "Draw ONE continuous line, then pass the phone.";
            nx.disabled = true;
            const fresh = cv.cloneNode(false); cv.replaceWith(fresh); cv = fresh;
            p = kit.pad(fresh, { color: col, maxStrokes: 1, base, onStroke: m => { nx.disabled = m < 1; } });
          };
          nx.onclick = () => {
            base.splice(0, base.length, ...p.strokes);
            k++; SFX.tap();
            if (k >= order.length) done(base.slice()); else turn();
          };
          turn();
        });
        await ui.view({ body: `<div class="stack"><p class="kicker">The masterpiece</p><canvas class="canvas" id="cv"></canvas><p class="lead center-text">Who was faking it?</p></div>`, foot: `<button class="btn" data-go="ok">Vote</button>` }, root => kit.paint(root.querySelector("#cv"), strokes));
        const acc = await ui.pickPlayer({ kicker: "Vote", title: "Who's the fake artist?", text: "Point on three. Tap who got the most votes.", names: N, extra: [{ id: "tie", label: "🤝 Tie (the fake escapes)" }] });
        const snap = board.snapshot(); let head;
        if (acc !== fake) { board.add(fake, 2); head = `${esc(N[fake])} fooled you all!`; SFX.bad(); }
        else {
          await ui.pass(N[fake], "Caught! One guess to steal it back.");
          const g = await ui.ask({ kicker: esc(N[fake]), title: "What were they drawing?", placeholder: "Your guess" });
          const ok = await ui.choose({ kicker: `Guess: ${esc(g)}`, title: `It was “${esc(word)}”`, text: U.same(g, word) ? "Looks like a match!" : "Doesn't look like a match.", options: [{ id: "y", label: "✅ Correct, the fake steals it", cls: "big" }, { id: "n", label: "❌ Wrong, the artists win", cls: "big" }] });
          if (ok === "y") { board.add(fake, 2); head = `${esc(N[fake])} was caught… but guessed it!`; SFX.bad(); }
          else { U.range(n).filter(i => i !== fake).forEach(i => board.add(i, 1)); head = `Caught! ${esc(N[fake])} was the fake.`; SFX.good(); }
        }
        await ui.msg({ kicker: `The word was “${esc(word)}”`, title: head, center: false, html: board.html(board.diff(snap)), btn: r < o.rounds ? "Next round" : "Finish" });
      }
      return ctx.finish({ board });
    }
  });
})();
