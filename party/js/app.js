/* Squad Night — hub: home, players, lobby (rules + options), settings, game runner. */
(() => {
  "use strict";
  const { app, Store, U, SFX, ui, Board, Packs, makeTeams, Abort, abortAll, setHeader, modal, runCleanups } = { ...SN, modal: SN.ui.modal };
  const GAMES = window.SN_GAMES || [];

  const SECTIONS = [
    ["bluff", "🕵️ Bluff & Deduction", "Someone's lying. Find them."],
    ["words", "💬 Words & Clues", "Say just enough, but not too much."],
    ["opinion", "🔥 Opinions & Debates", "Nobody's wrong. Everyone's wrong."],
    ["quiz", "🧠 Quiz & Numbers", "Know it, guess it, or bluff it."],
    ["action", "⚡ Action & Reflexes", "Phones out, hands up, chaos on."],
    ["tools", "🧰 Squad Tools", "Pick, decide and punish."]
  ];

  let nav = "hub", navGame = null;

  /* ---------- players ---------- */
  const getPlayers = () => Store.get("players", ["Player 1", "Player 2", "Player 3", "Player 4"]);
  const names = () => getPlayers().map((n, i) => (n || "").trim() || `Player ${i + 1}`);

  /* ---------- options ---------- */
  const PACK_OPT = { id: "pack", label: "Word pack", type: "choice", def: "football", choices: [["football", "⚽ Football"], ["general", "🌍 General"], ["mixed", "🎲 Mix"]] };
  const DIFF_OPT = { id: "diff", label: "Difficulty", type: "multi", def: [1, 2], choices: [[1, "🟢 Easy"], [2, "🟡 Medium"], [3, "🔴 Hard"]] };
  const THEME_OPT = { id: "theme", label: "Theme", type: "choice", def: "football", choices: [["football", "⚽ Football"], ["general", "🌍 General"], ["mixed", "🎲 Mix"]] };
  const expand = o => o === "pack" ? PACK_OPT : o === "diff" ? DIFF_OPT : o === "theme" ? THEME_OPT : o;
  const optList = g => (g.options || []).map(expand);
  function getOpts(g) {
    const saved = Store.get("opts", {})[g.id] || {};
    const o = {};
    for (const d of optList(g)) {
      let v = d.id in saved ? saved[d.id] : (typeof d.def === "function" ? d.def(names().length) : d.def);
      if (d.type === "step") v = U.clamp(+v, d.min, d.max);
      if (d.type === "choice" && !d.choices.some(c => c[0] === v)) v = d.def;
      if (d.type === "multi" && (!Array.isArray(v) || !v.length)) v = d.def;
      o[d.id] = v;
    }
    return o;
  }
  function setOpt(g, id, v) { const all = Store.get("opts", {}); all[g.id] = { ...(all[g.id] || {}), [id]: v }; Store.set("opts", all); }

  /* ---------- screens ---------- */
  function home() {
    nav = "hub"; navGame = null; setHeader(null); setAccent("#c8ff3d");
    const n = names();
    const tiles = s => GAMES.filter(g => g.section === s).map(g => {
      const ok = n.length >= g.min;
      return `<button class="tile ${ok ? "" : "dim"}" data-game="${g.id}" style="--g:${g.color}">
        <span class="tile-emoji">${g.emoji}</span><b>${U.esc(g.name)}</b><small>${U.esc(g.tagline)}</small>
        <span class="tile-badge">${g.min}${g.max >= 20 ? "+" : "–" + g.max} 👥</span></button>`;
    }).join("");
    ui.view({
      noHeader: true, sys: true, cls: "hub",
      body: `<div class="brand"><div class="logo">SQUAD<br><span>NIGHT</span></div>
          <button class="icon" data-act="settings" aria-label="Settings">⚙️</button></div>
        <p class="brand-sub">${GAMES.length} party games · one phone · no Wi-Fi needed</p>
        <button class="players-bar" data-act="players">
          <span class="pb-count">${n.length}</span>
          <span class="pb-names">${n.map(U.esc).join(", ")}</span><span class="pb-edit">Edit ✏️</span></button>
        ${SECTIONS.map(([id, title, sub]) => `<h2 class="sec">${title}</h2><p class="sec-sub">${sub}</p><div class="tiles">${tiles(id)}</div>`).join("")}
        <p class="small center-text">Made for the squad ⚽</p>`
    }, root => {
      root.querySelectorAll("[data-game]").forEach(b => b.onclick = () => { SFX.tap(); lobby(GAMES.find(g => g.id === b.dataset.game)); });
      root.querySelector('[data-act="players"]').onclick = () => { SFX.tap(); playersScreen(); };
      root.querySelector('[data-act="settings"]').onclick = () => { SFX.tap(); settingsScreen(); };
    }).catch(() => {});
  }

  function playersScreen(back) {
    nav = "players";
    const list = getPlayers();
    const render = () => ui.view({
      noHeader: true, sys: true,
      body: `<div class="topline"><button class="link" id="back">← Back</button></div>
        <h2 class="title">Who's playing?</h2><p class="lead">${list.length} players. Names are saved for next time.</p>
        <div class="players">${list.map((p, i) => `<div class="player-row"><span class="pnum">${i + 1}</span>
          <input class="field" data-i="${i}" value="${U.esc(p)}" maxlength="16" placeholder="Player ${i + 1}" autocomplete="off" enterkeyhint="done">
          <button class="icon-btn" data-del="${i}" ${list.length <= 2 ? "disabled" : ""} aria-label="Remove">✕</button></div>`).join("")}</div>
        <button class="btn ghost" id="add" ${list.length >= 20 ? "disabled" : ""}>+ Add player</button>
        <button class="btn ghost" id="shuf">🔀 Shuffle seating order</button>`,
      foot: `<button class="btn" id="done">Done</button>`
    }, root => {
      root.querySelectorAll("input[data-i]").forEach(inp => {
        inp.addEventListener("input", e => { list[+e.target.dataset.i] = e.target.value; Store.set("players", list); });
        inp.addEventListener("keydown", e => { if (e.key === "Enter") e.target.blur(); });
      });
      root.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { list.splice(+b.dataset.del, 1); Store.set("players", list); render(); });
      root.querySelector("#add").onclick = () => {
        list.push(`Player ${list.length + 1}`); Store.set("players", list); render();
        setTimeout(() => { const f = [...app.querySelectorAll("input[data-i]")].pop(); if (f) { f.focus(); f.select(); } }, 50);
      };
      root.querySelector("#shuf").onclick = () => { const s = U.shuffle(list); list.splice(0, list.length, ...s); Store.set("players", list); render(); };
      const leave = () => { Store.set("players", list.map((p, i) => p.trim() || `Player ${i + 1}`)); back ? back() : home(); };
      root.querySelector("#done").onclick = leave;
      root.querySelector("#back").onclick = leave;
    }).catch(() => {});
    render();
  }

  function settingsScreen() {
    nav = "settings";
    const s = Store.get("settings", { sound: true, vibrate: true });
    const render = () => ui.view({
      noHeader: true, sys: true,
      body: `<div class="topline"><button class="link" id="back">← Back</button></div><h2 class="title">Settings</h2>
        <div class="card">
          ${toggleRow("sound", "Sound effects", "Ticks, whistles and buzzers", s.sound)}
          ${toggleRow("vibrate", "Vibration", "Buzz on reveals and timers", s.vibrate)}
        </div>
        <div class="card"><b>Fresh words</b><p class="small">Games avoid repeating words until you've seen them all. Reset that memory here.</p>
          <button class="btn ghost" id="reset">Reset word memory</button></div>
        <p class="small center-text">Squad Night v1.0 · ${GAMES.length} games · ${(Packs.pool({ pack: "mixed", diff: [1, 2, 3] })).length} words</p>`
    }, root => {
      root.querySelectorAll("[data-tg]").forEach(b => b.onclick = () => { s[b.dataset.tg] = !s[b.dataset.tg]; Store.set("settings", s); SFX.tap(); render(); });
      root.querySelector("#reset").onclick = async () => { Store.set("used", {}); await modal({ title: "Done", text: "Word memory cleared." }); };
      root.querySelector("#back").onclick = home;
    }).catch(() => {});
    render();
  }

  const toggleRow = (id, label, sub, on) => `<div class="toggle"><div><b>${label}</b><small>${sub}</small></div><button class="switch ${on ? "on" : ""}" data-tg="${id}" aria-label="${label}"></button></div>`;

  function optionHTML(d, v) {
    if (d.type === "step") {
      const f = d.fmt ? d.fmt(v) : `${v}${d.unit || ""}`;
      return `<div class="opt-row"><div><b>${d.label}</b>${d.sub ? `<small>${d.sub}</small>` : ""}</div>
        <div class="stepper"><button data-step="${d.id}" data-dir="-1">−</button><span>${f}</span><button data-step="${d.id}" data-dir="1">+</button></div></div>`;
    }
    if (d.type === "toggle") return `<div class="opt-row"><div><b>${d.label}</b>${d.sub ? `<small>${d.sub}</small>` : ""}</div><button class="switch ${v ? "on" : ""}" data-toggle="${d.id}"></button></div>`;
    const multi = d.type === "multi";
    return `<div class="opt-block"><b>${d.label}</b>${d.sub ? `<small>${d.sub}</small>` : ""}<div class="chips">${d.choices.map(([cv, cl]) =>
      `<button class="chip ${(multi ? v.includes(cv) : v === cv) ? "on" : ""}" data-${multi ? "multi" : "choice"}="${d.id}" data-v="${U.esc(JSON.stringify(cv))}">${cl}</button>`).join("")}</div></div>`;
  }

  function lobby(g) {
    nav = "lobby"; navGame = g; setHeader(null); setAccent(g.color);
    const n = names().length;
    const o = getOpts(g);
    const opts = optList(g).filter(d => !d.show || d.show(o, n));
    const tooFew = n < g.min, tooMany = n > g.max;
    ui.view({
      noHeader: true, sys: true, cls: "lobby",
      body: `<div class="topline"><button class="link" id="back">← Games</button><span class="pill">${g.min}${g.max >= 20 ? "+" : "–" + g.max} players</span></div>
        <div class="hero"><div class="hero-emoji">${g.emoji}</div><h1>${U.esc(g.name)}</h1><p>${U.esc(g.pitch || g.tagline)}</p></div>
        <div class="card rules"><h3>How to play</h3><ol>${g.rules.map(r => `<li>${r}</li>`).join("")}</ol></div>
        ${opts.length ? `<div class="card">${opts.map(d => optionHTML(d, o[d.id])).join("")}</div>` : ""}
        ${tooFew ? `<div class="warn">Needs at least ${g.min} players. You have ${n}.</div>` : ""}
        ${tooMany ? `<div class="warn">Plays up to ${g.max}. You have ${n}, so remove some players to play.</div>` : ""}
        <button class="btn ghost" id="players">👥 ${n} players · edit</button>`,
      foot: `<button class="btn" id="go" ${tooFew || tooMany ? "disabled" : ""}>Start ${U.esc(g.name)}</button>`
    }, root => {
      root.querySelector("#back").onclick = home;
      root.querySelector("#players").onclick = () => playersScreen(() => lobby(g));
      root.querySelectorAll("[data-step]").forEach(b => b.onclick = () => {
        const d = opts.find(x => x.id === b.dataset.step);
        setOpt(g, d.id, U.clamp(o[d.id] + (d.step || 1) * +b.dataset.dir, d.min, d.max)); SFX.tap(); lobby(g);
      });
      root.querySelectorAll("[data-toggle]").forEach(b => b.onclick = () => { setOpt(g, b.dataset.toggle, !o[b.dataset.toggle]); SFX.tap(); lobby(g); });
      root.querySelectorAll("[data-choice]").forEach(b => b.onclick = () => { setOpt(g, b.dataset.choice, JSON.parse(b.dataset.v)); SFX.tap(); lobby(g); });
      root.querySelectorAll("[data-multi]").forEach(b => b.onclick = () => {
        const id = b.dataset.multi, v = JSON.parse(b.dataset.v), cur = o[id].slice();
        const k = cur.indexOf(v); if (k >= 0) { if (cur.length > 1) cur.splice(k, 1); } else cur.push(v);
        setOpt(g, id, cur); SFX.tap(); lobby(g);
      });
      root.querySelector("#go").onclick = () => play(g);
    }).catch(() => {});
  }

  /* ---------- running a game ---------- */
  let wake = null;
  async function lockScreen() { try { if ("wakeLock" in navigator) wake = await navigator.wakeLock.request("screen"); } catch {} }
  function unlockScreen() { try { wake && wake.release(); } catch {} wake = null; }
  function setAccent(c) { document.documentElement.style.setProperty("--g", c); }

  async function onQuit() {
    const r = await modal({ title: "Quit this game?", text: "Progress in this game will be lost.", btns: [{ id: "yes", label: "Quit game", kind: "danger" }, { id: "no", label: "Keep playing", kind: "ghost" }] });
    if (r === "yes") abortAll();
  }

  let playGen = 0;
  async function play(g) {
    abortAll(); // drop any idle hub screens still waiting
    SN.revive();
    const my = ++playGen;
    nav = "game"; navGame = g; SFX.tap();
    setAccent(g.color); lockScreen();
    let result;
    for (;;) {
      setHeader({ title: g.name, emoji: g.emoji, status: "", onQuit });
      ui.view({ body: `<div class="center"><p class="kicker">Kick-off…</p></div>` }).catch(() => {}); // replaces the lobby straight away
      const ctx = makeCtx(g);
      try { result = await g.run(ctx); }
      catch (e) {
        if (!(e instanceof Abort)) {
          console.error(e);
          try { await ui.msg({ kicker: "Oops", title: "Something went wrong", text: U.esc(e && e.message || e), btn: "Back to lobby" }); } catch {}
        }
        result = null;
      }
      if (my !== playGen) return; // a newer game has started since; leave the screen alone
      if (result !== "again") break;
      SN.revive();
    }
    runCleanups(); SN.stopSpeaking(); unlockScreen(); setHeader(null);
    if (result === "hub") home(); else lobby(g);
  }

  function makeCtx(g) {
    const nm = names();
    const ctx = {
      game: g, names: nm, n: nm.length, opts: getOpts(g),
      ui, U, SFX, Board, Packs,
      vibrate: SN.vibrate, speak: SN.speak,
      status: s => SN.setStatus(s),
      async teams(count = 2) {
        for (;;) {
          const t = makeTeams(nm.length, count);
          const r = await ui.teamsScreen(t, nm);
          if (r === "ok") return t;
        }
      },
      /* final results screen. returns 'again' | 'hub' | 'lobby' */
      async finish({ board, title = "Full time!", text = "", html = "", winners, losers } = {}) {
        SFX.fanfare(); SN.vibrate([60, 60, 120]);
        let w = winners;
        const level = board && !winners && board.pts.every(p => p === board.pts[0]);
        if (!w && board && !level) w = board.top().map(i => nm[i]);
        const win = level ? `<div class="winner">🤝 All square!</div>` : w && w.length ? `<div class="winner">🏆 ${w.map(U.esc).join(" & ")}</div>` : "";
        for (;;) {
          const btns = [{ id: "again", label: "Play again" }];
          const lows = losers && losers.length ? losers : board ? board.bottom() : null;
          if (lows && nm.length > 1 && window.SN_FORFEITS) btns.push({ id: "forfeit", label: "🟥 Forfeit for last place", kind: "ghost" });
          btns.push({ id: "lobby", label: "Change settings", kind: "ghost" }, { id: "hub", label: "All games", kind: "ghost" });
          const r = await ui.msg({ kicker: "Results", title, text, html: win + html + (board ? board.html() : ""), btns, center: false });
          if (r !== "forfeit") return r;
          const loser = U.pick(lows);
          const f = U.pick(window.SN_FORFEITS.clean);
          SFX.buzz();
          await ui.msg({ kicker: "🟥 Red card for", title: U.esc(nm[loser]), html: `<div class="big-card red">${U.esc(f)}</div>`, btn: "Forfeit done" });
        }
      }
    };
    return ctx;
  }

  /* ---------- android back button ---------- */
  window.SN_back = () => {
    const m = document.querySelector(".modal"); if (m) { m.remove(); return true; }
    if (nav === "game") { onQuit(); return true; }
    if (nav === "lobby" || nav === "players" || nav === "settings") { home(); return true; }
    return false;
  };

  document.addEventListener("visibilitychange", () => { if (!document.hidden && nav === "game") lockScreen(); });

  home();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
