/* Impostor: Football Edition — one phone, pass it around. */
(() => {
  "use strict";

  const CATS = window.CATEGORIES || [];
  const $app = document.getElementById("app");
  const STORE = "impostorfc.v1";

  // ---------- persistent settings ----------
  const defaults = {
    players: ["Player 1", "Player 2", "Player 3", "Player 4"],
    impostors: 1,
    categories: CATS.map(c => c.id),
    difficulty: [1, 2],          // 1 easy, 2 medium, 3 hard
    hint: true,                  // impostor sees the category
    timer: 0,                    // minutes, 0 = off
    used: {}                     // word -> true, avoids repeats
  };
  let S = load();
  function load() {
    try {
      const s = Object.assign({}, defaults, JSON.parse(localStorage.getItem(STORE) || "{}"));
      s.categories = s.categories.filter(id => CATS.some(c => c.id === id));
      if (!s.categories.length) s.categories = defaults.categories;
      return s;
    } catch { return { ...defaults }; }
  }
  function save() { localStorage.setItem(STORE, JSON.stringify(S)); }

  // ---------- helpers ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rand = n => {
    const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n;
  };
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const vibrate = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };
  const maxImpostors = () => Math.max(1, Math.floor((S.players.length - 1) / 2));

  function pool() {
    const out = [];
    for (const c of CATS) {
      if (!S.categories.includes(c.id)) continue;
      for (const [w, d] of c.words) if (S.difficulty.includes(d)) out.push({ w, d, cat: c });
    }
    return out;
  }

  // ---------- game state ----------
  let G = null;

  function newGame() {
    const p = pool();
    if (!p.length) return alert("No words match those categories/difficulties. Turn some more on.");
    let fresh = p.filter(x => !S.used[x.cat.id + "|" + x.w]);
    if (!fresh.length) {                                   // all used: reset memory for the selected pool
      for (const x of p) delete S.used[x.cat.id + "|" + x.w];
      fresh = p;
    }
    const pick = fresh[rand(fresh.length)];
    S.used[pick.cat.id + "|" + pick.w] = true;
    save();

    const names = S.players.map((n, i) => n.trim() || `Player ${i + 1}`);
    const impIdx = shuffle(names.map((_, i) => i)).slice(0, Math.min(S.impostors, maxImpostors()));
    G = {
      word: pick.w, cat: pick.cat, names,
      impostors: new Set(impIdx),
      turn: 0,
      starter: rand(names.length)
    };
    renderPass();
  }

  // ---------- screens ----------
  function renderSetup() {
    G = null;
    const total = pool().length;
    $app.innerHTML = `
      <header>
        <h1><small>⚽ Football Edition</small>Impostor</h1>
      </header>

      <section class="card">
        <h2>Players (${S.players.length})</h2>
        <div class="players">
          ${S.players.map((n, i) => `
            <div class="player">
              <input data-i="${i}" value="${esc(n)}" maxlength="18" placeholder="Player ${i + 1}" enterkeyhint="done" autocomplete="off">
              <button class="icon-btn" data-del="${i}" aria-label="Remove" ${S.players.length <= 3 ? "disabled" : ""}>✕</button>
            </div>`).join("")}
        </div>
        <div style="height:10px"></div>
        <button class="btn ghost" id="add" ${S.players.length >= 20 ? "disabled" : ""}>+ Add player</button>
      </section>

      <section class="card">
        <div class="stepper">
          <div><b>Impostors</b><p class="hint">Max ${maxImpostors()} for ${S.players.length} players</p></div>
          <div class="ctrl"><button id="impm">−</button><span class="val">${Math.min(S.impostors, maxImpostors())}</span><button id="impp">+</button></div>
        </div>
        <div class="stepper">
          <div><b>Discussion timer</b><p class="hint">${S.timer ? "Optional countdown" : "Off"}</p></div>
          <div class="ctrl"><button id="tm">−</button><span class="val">${S.timer ? S.timer + "m" : "–"}</span><button id="tp">+</button></div>
        </div>
      </section>

      <section class="card">
        <div class="row" style="justify-content:space-between;margin-bottom:10px">
          <h2 style="margin:0">Categories</h2>
          <button class="link" id="allcats">${S.categories.length === CATS.length ? "None" : "All"}</button>
        </div>
        <div class="chips">
          ${CATS.map(c => `<button class="chip ${S.categories.includes(c.id) ? "on" : ""}" data-cat="${c.id}">${c.emoji} ${esc(c.name)}<span class="n">${c.words.length}</span></button>`).join("")}
        </div>
      </section>

      <section class="card">
        <h2>Difficulty</h2>
        <div class="chips">
          ${[[1, "🟢 Easy"], [2, "🟡 Medium"], [3, "🔴 Hard"]].map(([d, l]) => `<button class="chip ${S.difficulty.includes(d) ? "on" : ""}" data-diff="${d}">${l}</button>`).join("")}
        </div>
        <div style="height:14px"></div>
        <div class="toggle">
          <div class="lbl"><b>Impostor gets a hint</b><span>Shows the category (e.g. “Managers”) to the impostor</span></div>
          <button class="switch ${S.hint ? "on" : ""}" id="hint" aria-label="Hint"></button>
        </div>
      </section>

      <p class="small">${total} words in play</p>
      <button class="btn" id="start" ${total ? "" : "disabled"}>Kick off ⚽</button>
      <button class="link" id="rules">How to play</button>
    `;

    $app.querySelectorAll(".player input").forEach(inp => {
      inp.addEventListener("input", e => { S.players[+e.target.dataset.i] = e.target.value; save(); });
      inp.addEventListener("keydown", e => { if (e.key === "Enter") e.target.blur(); });
    });
    $app.querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
      S.players.splice(+b.dataset.del, 1); S.impostors = Math.min(S.impostors, maxImpostors()); save(); renderSetup();
    });
    $("#add").onclick = () => { S.players.push(`Player ${S.players.length + 1}`); save(); renderSetup(); };
    $("#impm").onclick = () => { S.impostors = Math.max(1, Math.min(S.impostors, maxImpostors()) - 1); save(); renderSetup(); };
    $("#impp").onclick = () => { S.impostors = Math.min(maxImpostors(), S.impostors + 1); save(); renderSetup(); };
    $("#tm").onclick = () => { S.timer = Math.max(0, S.timer - 1); save(); renderSetup(); };
    $("#tp").onclick = () => { S.timer = Math.min(15, S.timer + 1); save(); renderSetup(); };
    $app.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => {
      const id = b.dataset.cat;
      S.categories = S.categories.includes(id) ? S.categories.filter(x => x !== id) : [...S.categories, id];
      save(); renderSetup();
    });
    $("#allcats").onclick = () => { S.categories = S.categories.length === CATS.length ? [] : CATS.map(c => c.id); save(); renderSetup(); };
    $app.querySelectorAll("[data-diff]").forEach(b => b.onclick = () => {
      const d = +b.dataset.diff;
      S.difficulty = S.difficulty.includes(d) ? S.difficulty.filter(x => x !== d) : [...S.difficulty, d];
      save(); renderSetup();
    });
    $("#hint").onclick = () => { S.hint = !S.hint; save(); renderSetup(); };
    $("#start").onclick = newGame;
    $("#rules").onclick = renderRules;
  }

  function renderRules() {
    $app.innerHTML = `
      <h1><small>⚽ Football Edition</small>How to play</h1>
      <section class="card"><ol class="rules">
        <li>Add everyone's name and pick how many impostors.</li>
        <li>Pass the phone around. Each player <b>holds the card</b> to see their secret word, then lets go and passes it on.</li>
        <li>Everyone gets the same football word (a player, club, manager, stadium…). The <b>impostor</b> doesn't, and only sees that they're the impostor (plus the category, if hints are on).</li>
        <li>Going round in turns, each player says <b>one word or short clue</b> about the secret word. Not too obvious, or the impostor will work it out!</li>
        <li>After a round or two, discuss and <b>vote</b> on who you think the impostor is.</li>
        <li>If the impostor is caught, they get one guess at the word. Guess right and they still win.</li>
      </ol></section>
      <button class="btn" id="back">Got it</button>`;
    $("#back").onclick = renderSetup;
  }

  function renderPass() {
    const name = G.names[G.turn];
    $app.innerHTML = `
      <div class="row"><button class="link" id="quit">✕ Quit</button><span class="spacer"></span><span class="progress">${G.turn + 1} / ${G.names.length}</span></div>
      <div class="center">
        <p class="progress">Pass the phone to</p>
        <div class="big-name">${esc(name)}</div>
        <p>Make sure nobody else can see the screen.</p>
      </div>
      <button class="btn" id="ready">I'm ${esc(name)}, show me</button>`;
    $("#quit").onclick = confirmQuit;
    $("#ready").onclick = renderReveal;
  }

  function renderReveal() {
    const name = G.names[G.turn];
    const isImp = G.impostors.has(G.turn);
    let seen = false;
    $app.innerHTML = `
      <div class="row"><span class="progress">${esc(name)}</span><span class="spacer"></span><span class="progress">${G.turn + 1} / ${G.names.length}</span></div>
      <div class="center">
        <div class="reveal-card hidden-state" id="card">
          <div class="ball">⚽</div>
          <div class="word" style="font-size:22px">Hold to reveal</div>
          <div class="hint">Let go to hide it again</div>
        </div>
      </div>
      <button class="btn" id="next" disabled>${G.turn + 1 < G.names.length ? "Hide &amp; pass on" : "Everyone's seen it"}</button>`;

    const card = $("#card");
    const hidden = card.innerHTML;
    const shown = isImp
      ? `<div class="ball">🕵️</div><div class="word">You are the IMPOSTOR</div>
         ${S.hint ? `<div class="cat">Category: ${G.cat.emoji} ${esc(G.cat.name)}</div>` : `<div class="hint">No hint. Blend in!</div>`}
         ${G.impostors.size > 1 ? `<div class="hint">There are ${G.impostors.size} impostors</div>` : ""}`
      : `<div class="cat">${G.cat.emoji} ${esc(G.cat.name)}</div><div class="word">${esc(G.word)}</div><div class="hint">Don't say it out loud!</div>`;

    const show = e => {
      e.preventDefault();
      card.className = "reveal-card" + (isImp ? " impostor" : "");
      card.innerHTML = shown;
      if (!seen) { seen = true; vibrate(30); $("#next").disabled = false; }
    };
    const hide = () => { card.className = "reveal-card hidden-state"; card.innerHTML = hidden; };
    card.addEventListener("pointerdown", show);
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => card.addEventListener(ev, hide));
    card.addEventListener("contextmenu", e => e.preventDefault());

    $("#next").onclick = () => {
      G.turn++;
      if (G.turn < G.names.length) renderPass(); else renderDiscuss();
    };
  }

  let tick = null;
  function renderDiscuss() {
    const starter = G.names[G.starter];
    let left = S.timer * 60;
    const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    $app.innerHTML = `
      <div class="center">
        <p class="progress">Everyone's ready</p>
        <div class="big-name" style="font-size:30px">${esc(starter)} starts</div>
        <p>Go round giving one clue each, then vote on who the impostor is.</p>
        ${S.timer ? `<div class="timer" id="timer">${fmt(left)}</div>` : ""}
      </div>
      <button class="btn danger" id="reveal">Reveal the impostor</button>
      <button class="btn ghost" id="quit">Back to menu</button>`;
    clearInterval(tick);
    if (S.timer) {
      tick = setInterval(() => {
        left--;
        const t = $("#timer");
        if (!t) return clearInterval(tick);
        t.textContent = fmt(Math.max(0, left));
        t.classList.toggle("low", left <= 10);
        if (left <= 0) { clearInterval(tick); vibrate([200, 100, 200]); t.textContent = "Vote!"; }
      }, 1000);
    }
    $("#reveal").onclick = () => { clearInterval(tick); renderResult(); };
    $("#quit").onclick = confirmQuit;
  }

  function renderResult() {
    vibrate(60);
    $app.innerHTML = `
      <div class="center">
        <p class="progress">The word was</p>
        <div class="reveal-card" style="min-height:auto">
          <div class="cat">${G.cat.emoji} ${esc(G.cat.name)}</div>
          <div class="word">${esc(G.word)}</div>
        </div>
        <div class="list">
          ${G.names.map((n, i) => `<div class="item ${G.impostors.has(i) ? "imp" : ""}"><span>${esc(n)}</span>${G.impostors.has(i) ? '<span class="tag">Impostor</span>' : ""}</div>`).join("")}
        </div>
      </div>
      <button class="btn" id="again">Play again</button>
      <button class="btn ghost" id="menu">Change settings</button>`;
    $("#again").onclick = newGame;
    $("#menu").onclick = renderSetup;
  }

  function confirmQuit() {
    if (confirm("Quit this round?")) { clearInterval(tick); renderSetup(); }
  }

  function $(sel) { return $app.querySelector(sel); }

  // ---------- boot ----------
  renderSetup();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
