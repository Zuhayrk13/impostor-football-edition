/* Squad Night — shared engine.
   Every game is an async function that awaits UI screens, e.g.
     await ui.pass(name); const answer = await ui.ask({...});
   Quitting a game rejects the pending screen with an Abort, which unwinds the game. */
(() => {
  "use strict";
  const app = document.getElementById("app");

  /* ---------------- storage ---------------- */
  const KEY = "squadnight.v1";
  let DB;
  try { DB = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { DB = {}; }
  const Store = {
    get: (k, d) => (k in DB ? DB[k] : d),
    set: (k, v) => { DB[k] = v; try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch {} }
  };

  /* ---------------- utils ---------------- */
  const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const U = {
    rnd,
    pick: arr => arr[rnd(arr.length)],
    shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    sample(arr, k) { return U.shuffle(arr).slice(0, k); },
    range: n => Array.from({ length: n }, (_, i) => i),
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    esc: s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
    fmt: s => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, "0")}`,
    plural: (n, w, p) => `${n} ${n === 1 ? w : (p || w + "s")}`,
    // normalise free text for matching: lower case, no accents/punctuation, no leading "the"
    norm(s) {
      return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
        .replace(/&/g, " and ").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim()
        .replace(/^(the|a|an) /, "");
    },
    lev(a, b) {
      if (a === b) return 0;
      const m = a.length, n = b.length; if (!m || !n) return m || n;
      let prev = U.range(n + 1), cur = new Array(n + 1);
      for (let i = 1; i <= m; i++) {
        cur[0] = i;
        for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        [prev, cur] = [cur, prev];
      }
      return prev[n];
    },
    // do two answers mean the same thing? (typos, plurals, "Man Utd" vs "Man Utd FC")
    same(a, b) {
      a = U.norm(a); b = U.norm(b);
      if (!a || !b) return false;
      if (a === b) return true;
      const strip = s => s.replace(/\b(fc|cf|afc|sc)\b/g, "").replace(/s\b/g, "").replace(/\s+/g, " ").trim();
      const sa = strip(a), sb = strip(b);
      if (sa && sa === sb) return true;
      const L = Math.max(sa.length, sb.length);
      if (L >= 5 && U.lev(sa, sb) <= (L >= 9 ? 2 : 1)) return true;
      return false;
    }
  };

  /* ---------------- sound + haptics ---------------- */
  let AC = null;
  const settings = () => Store.get("settings", { sound: true, vibrate: true });
  function tone(freq, dur, type = "sine", vol = 0.18, when = 0, slide = 0) {
    if (!settings().sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
      const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch {}
  }
  const SFX = {
    tap: () => tone(660, 0.05, "triangle", 0.08),
    tick: () => tone(1100, 0.04, "square", 0.05),
    tock: () => tone(760, 0.04, "square", 0.05),
    good: () => { tone(660, 0.12, "triangle"); tone(990, 0.18, "triangle", 0.18, 0.1); },
    bad: () => tone(220, 0.35, "sawtooth", 0.12, 0, 110),
    buzz: () => tone(140, 0.5, "sawtooth", 0.2),
    whistle: () => { tone(2300, 0.25, "sine", 0.12, 0, 2500); tone(2300, 0.45, "sine", 0.12, 0.3, 2500); },
    boom: () => { tone(90, 0.8, "sawtooth", 0.3, 0, 30); tone(60, 0.9, "square", 0.2, 0.02, 25); },
    reveal: () => { tone(523, 0.1, "triangle"); tone(659, 0.1, "triangle", 0.18, 0.09); tone(784, 0.25, "triangle", 0.18, 0.18); },
    fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, "triangle", 0.16, i * 0.12))
  };
  function vibrate(p) {
    if (!settings().vibrate) return;
    try {
      if (window.Android && Android.vibrate) Android.vibrate(JSON.stringify(Array.isArray(p) ? p : [p]));
      else if (navigator.vibrate) navigator.vibrate(p);
    } catch {}
  }
  function speak(text) {
    try {
      if (window.Android && Android.speak && Android.speak(String(text))) return;
      if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text); u.rate = 1; u.pitch = 0.95; speechSynthesis.speak(u);
      }
    } catch {}
  }
  function stopSpeaking() {
    try { if (window.Android && Android.stopSpeaking) Android.stopSpeaking(); else if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch {}
  }

  /* ---------------- screen lifecycle ---------------- */
  class Abort extends Error {}
  const pending = new Set();     // reject functions of screens/sleeps waiting right now
  let cleanups = [];
  const onCleanup = f => cleanups.push(f);
  function runCleanups() { const c = cleanups; cleanups = []; c.forEach(f => { try { f(); } catch {} }); }
  // After a quit, a game that is still unwinding (e.g. waiting on a permission prompt) must never draw again.
  let dead = false;
  const revive = () => { dead = false; };
  function abortAll() {
    dead = true;
    runCleanups(); stopSpeaking();
    const ps = [...pending]; pending.clear(); ps.forEach(rej => rej(new Abort()));
  }

  let HEADER = null; // {title, color, status, onQuit} while a game runs
  function headerHTML() {
    if (!HEADER) return "";
    return `<header class="bar">
      <button class="bar-btn" data-quit aria-label="Quit">✕</button>
      <div class="bar-title">${U.esc(HEADER.emoji || "")} ${U.esc(HEADER.title)}</div>
      <div class="bar-status" id="bar-status">${U.esc(HEADER.status || "")}</div>
    </header>`;
  }
  function setStatus(s) { if (HEADER) HEADER.status = s; const el = document.getElementById("bar-status"); if (el) el.textContent = s || ""; }

  /* view(): the one primitive every screen is built on. Resolves with whatever done(v) is called with.
     Elements with data-go="x" resolve "x" when tapped. */
  function view({ body = "", foot = "", cls = "", noHeader = false, sys = false } = {}, setup) {
    if (dead && !sys) return Promise.reject(new Abort());
    return new Promise((resolve, reject) => {
      runCleanups();
      let finished = false;
      const rej = e => { finished = true; reject(e); };
      pending.add(rej);
      const done = v => {
        if (finished) return; finished = true;
        pending.delete(rej); runCleanups(); resolve(v);
      };
      app.className = "screen " + cls;
      app.innerHTML = (noHeader ? "" : headerHTML()) +
        `<section class="body">${body}</section>` + (foot ? `<footer class="foot">${foot}</footer>` : "");
      window.scrollTo(0, 0);
      app.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => { SFX.tap(); done(b.dataset.go); }));
      const q = app.querySelector("[data-quit]");
      if (q) q.addEventListener("click", () => HEADER && HEADER.onQuit && HEADER.onQuit());
      if (setup) setup(app, done);
    });
  }

  function sleep(ms) {
    if (dead) return Promise.reject(new Abort());
    return new Promise((res, rej) => {
      pending.add(rej);
      const t = setTimeout(() => { pending.delete(rej); res(); }, ms);
      onCleanup(() => clearTimeout(t));
    });
  }

  /* modal on top of whatever is showing (doesn't disturb the screen underneath) */
  function modal({ title, text = "", btns = [{ id: "ok", label: "OK" }] }) {
    return new Promise(res => {
      const m = document.createElement("div");
      m.className = "modal";
      m.innerHTML = `<div class="modal-card"><h3>${U.esc(title)}</h3>${text ? `<p>${text}</p>` : ""}
        <div class="btn-col">${btns.map(b => `<button class="btn ${b.kind || ""}" data-m="${b.id}">${b.label}</button>`).join("")}</div></div>`;
      document.body.appendChild(m);
      m.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { m.remove(); res(b.dataset.m); });
      m.addEventListener("click", e => { if (e.target === m) { m.remove(); res(null); } });
    });
  }

  /* ---------------- building blocks ---------------- */
  const btnHTML = (b, i) => `<button class="btn ${b.kind || (i ? "ghost" : "")}" data-go="${U.esc(b.id)}" ${b.disabled ? "disabled" : ""}>${b.label}</button>`;
  const kickerHTML = k => k ? `<p class="kicker">${k}</p>` : "";

  const ui = {
    view, sleep, modal,

    msg({ kicker, title, text, html = "", btn = "Continue", btns, center = true, cls = "" } = {}) {
      btns = btns || [{ id: "ok", label: btn }];
      return view({
        cls,
        body: `<div class="${center ? "center" : "stack"}">${kickerHTML(kicker)}${title ? `<h2 class="title">${title}</h2>` : ""}${text ? `<p class="lead">${text}</p>` : ""}${html}</div>`,
        foot: btns.map(btnHTML).join("")
      });
    },

    pass(name, note = "Make sure nobody else can see the screen.") {
      vibrate(20);
      return view({
        body: `<div class="center"><p class="kicker">Pass the phone to</p><div class="huge-name">${U.esc(name)}</div><p class="lead">${note}</p></div>`,
        foot: `<button class="btn" data-go="ok">I'm ${U.esc(name)} 👍</button>`
      });
    },

    /* hold-to-reveal card. Next unlocks once it's been seen. */
    reveal({ kicker = "", html, danger = false, btn = "Hide & continue", hint = "Hold to reveal · let go to hide" }) {
      return view({
        body: `<div class="center">${kickerHTML(kicker)}
          <div class="reveal" id="rv"><div class="reveal-hidden"><div class="reveal-icon">👆</div><b>Hold to reveal</b><span>${hint.split("·")[1] || ""}</span></div>
          <div class="reveal-shown ${danger ? "danger" : ""}">${html}</div></div></div>`,
        foot: `<button class="btn" data-go="ok" id="rv-next" disabled>${btn}</button>`
      }, root => {
        const card = root.querySelector("#rv"), next = root.querySelector("#rv-next");
        let seen = false;
        const show = e => { e.preventDefault(); card.classList.add("on"); if (!seen) { seen = true; vibrate(30); next.disabled = false; } };
        const hide = () => card.classList.remove("on");
        card.addEventListener("pointerdown", show);
        ["pointerup", "pointerleave", "pointercancel"].forEach(ev => card.addEventListener(ev, hide));
        card.addEventListener("contextmenu", e => e.preventDefault());
      });
    },

    async passReveal(name, html, opts = {}) {
      await ui.pass(name, opts.note);
      return ui.reveal({ kicker: U.esc(name), html, ...opts });
    },

    /* text / number entry */
    ask({ kicker, title, text, placeholder = "", type = "text", btn = "Lock it in", maxlength = 40, min, max, value = "", allowEmpty = false, check }) {
      return view({
        body: `<div class="stack">${kickerHTML(kicker)}${title ? `<h2 class="title">${title}</h2>` : ""}${text ? `<p class="lead">${text}</p>` : ""}
          <input class="field" id="f" type="${type === "number" ? "text" : "text"}" ${type === "number" ? 'inputmode="decimal"' : ""}
            maxlength="${maxlength}" placeholder="${U.esc(placeholder)}" value="${U.esc(value)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
          <p class="err" id="err"></p></div>`,
        foot: `<button class="btn" id="ok">${btn}</button>`
      }, (root, done) => {
        const f = root.querySelector("#f"), err = root.querySelector("#err"), ok = root.querySelector("#ok");
        const submit = () => {
          let v = f.value.trim();
          if (type === "number") {
            const n = parseFloat(v.replace(/,/g, ""));
            if (!isFinite(n)) { err.textContent = "Enter a number"; return; }
            if (min != null && n < min) { err.textContent = `Minimum is ${min}`; return; }
            if (max != null && n > max) { err.textContent = `Maximum is ${max}`; return; }
            v = n;
          } else if (!v && !allowEmpty) { err.textContent = "Type something first"; return; }
          if (check) { const e = check(v); if (e) { err.textContent = e; return; } }
          f.blur(); SFX.tap(); done(v);
        };
        ok.onclick = submit;
        f.addEventListener("keydown", e => { if (e.key === "Enter") submit(); });
        setTimeout(() => f.focus(), 250);
      });
    },

    choose({ kicker, title, text, options, cols = 1, btns = [] }) {
      return view({
        body: `<div class="stack">${kickerHTML(kicker)}${title ? `<h2 class="title">${title}</h2>` : ""}${text ? `<p class="lead">${text}</p>` : ""}
          <div class="opts cols-${cols}">${options.map(o => `<button class="opt ${o.cls || ""}" data-go="${U.esc(o.id)}" ${o.disabled ? "disabled" : ""}>
            ${o.emoji ? `<span class="opt-emoji">${o.emoji}</span>` : ""}<span class="opt-text"><b>${o.label}</b>${o.sub ? `<small>${o.sub}</small>` : ""}</span></button>`).join("")}</div></div>`,
        foot: btns.map((b, i) => btnHTML(b, 1)).join("")
      });
    },

    /* pick one player; returns their index (or an extra button's id) */
    async pickPlayer({ kicker, title, text, names, only, exclude = [], extra = [] }) {
      const idx = (only || names.map((_, i) => i)).filter(i => !exclude.includes(i));
      const r = await ui.choose({
        kicker, title, text, cols: 2,
        options: idx.map(i => ({ id: "p" + i, label: U.esc(names[i]) })),
        btns: extra
      });
      return r[0] === "p" && /^p\d+$/.test(r) ? +r.slice(1) : r;
    },

    multiPick({ kicker, title, text, options, count, min = 1, max = 99, btn = "Confirm" }) {
      if (count) { min = max = count; }
      return view({
        body: `<div class="stack">${kickerHTML(kicker)}${title ? `<h2 class="title">${title}</h2>` : ""}${text ? `<p class="lead">${text}</p>` : ""}
          <div class="opts cols-2">${options.map(o => `<button class="opt" data-id="${U.esc(o.id)}"><span class="opt-text"><b>${o.label}</b></span></button>`).join("")}</div>
          <p class="small" id="mp-count"></p></div>`,
        foot: `<button class="btn" id="ok" disabled>${btn}</button>`
      }, (root, done) => {
        const sel = new Set(), ok = root.querySelector("#ok"), cnt = root.querySelector("#mp-count");
        const upd = () => {
          ok.disabled = sel.size < min || sel.size > max;
          cnt.textContent = count ? `${sel.size} / ${count} picked` : `${sel.size} picked`;
        };
        root.querySelectorAll("[data-id]").forEach(b => b.onclick = () => {
          const id = b.dataset.id;
          if (sel.has(id)) sel.delete(id); else { if (sel.size >= max) return; sel.add(id); }
          b.classList.toggle("sel", sel.has(id)); SFX.tap(); upd();
        });
        ok.onclick = () => done([...sel]);
        upd();
      });
    },

    /* private vote: each voter gets the phone and picks someone (not themselves). Returns tally array. */
    async secretVote({ names, voters, candidates, title = "Who do you vote for?", allowSelf = false }) {
      const tally = names.map(() => 0), ballots = {};
      for (const v of voters) {
        await ui.pass(names[v], "Your vote is secret.");
        const c = await ui.pickPlayer({ kicker: U.esc(names[v]), title, names, only: candidates, exclude: allowSelf ? [] : [v] });
        tally[c]++; ballots[v] = c;
      }
      return { tally, ballots };
    },

    /* countdown screen. resolves {result:'timeout'|buttonId, left} */
    countdown({ kicker, title, html = "", seconds, btns = [], hidden = false, warn = 10, ticks = true, endSound = "whistle" }) {
      return view({
        body: `<div class="center">${kickerHTML(kicker)}${title ? `<h2 class="title">${title}</h2>` : ""}
          ${hidden ? "" : `<div class="clock" id="clk">${U.fmt(seconds)}</div><div class="clock-bar"><i id="clkbar"></i></div>`}${html}</div>`,
        foot: btns.map(btnHTML).join("")
      }, (root, done) => {
        const end = Date.now() + seconds * 1000;
        const clk = root.querySelector("#clk"), bar = root.querySelector("#clkbar");
        let last = Math.ceil(seconds);
        const t = setInterval(() => {
          const left = (end - Date.now()) / 1000;
          if (clk) { clk.textContent = U.fmt(Math.ceil(Math.max(0, left))); clk.classList.toggle("low", left <= warn); }
          if (bar) bar.style.width = Math.max(0, (left / seconds) * 100) + "%";
          const s = Math.ceil(left);
          if (s !== last) { last = s; if (ticks && s <= warn && s > 0) SFX.tick(); }
          if (left <= 0) { clearInterval(t); SFX[endSound] && SFX[endSound](); vibrate([200, 80, 200]); done({ result: "timeout", left: 0 }); }
        }, 100);
        onCleanup(() => clearInterval(t));
        root.querySelectorAll("[data-go]").forEach(b => { const c = b.cloneNode(true); b.replaceWith(c); c.onclick = () => { SFX.tap(); done({ result: c.dataset.go, left: Math.max(0, (end - Date.now()) / 1000) }); }; });
      });
    },

    /* a ticking timer object for custom screens (registered for cleanup automatically) */
    timer(seconds, { onTick, onEnd, warn = 10, ticks = true } = {}) {
      let end = Date.now() + seconds * 1000, paused = null, last = Math.ceil(seconds), stopped = false;
      const t = setInterval(() => {
        if (paused != null || stopped) return;
        const left = (end - Date.now()) / 1000;
        onTick && onTick(Math.max(0, left));
        const s = Math.ceil(left);
        if (s !== last) { last = s; if (ticks && s <= warn && s > 0) SFX.tick(); }
        if (left <= 0) { stopped = true; clearInterval(t); SFX.whistle(); vibrate([200, 80, 200]); onEnd && onEnd(); }
      }, 100);
      onCleanup(() => clearInterval(t));
      return {
        left: () => paused != null ? paused : Math.max(0, (end - Date.now()) / 1000),
        pause() { if (paused == null) paused = Math.max(0, (end - Date.now()) / 1000); },
        resume() { if (paused != null) { end = Date.now() + paused * 1000; paused = null; } },
        stop() { stopped = true; clearInterval(t); }
      };
    },

    scores(board, { kicker = "Scores", title = "Leaderboard", btn = "Continue", text = "" } = {}) {
      return ui.msg({ kicker, title, text, html: board.html(), btn, center: false });
    },

    teamsScreen(teams, names) {
      return ui.msg({
        kicker: "Teams", title: "Here are the teams", center: false,
        html: `<div class="teams">${teams.map(t => `<div class="team" style="--tc:${t.color}"><h3>${t.emoji} ${t.name}</h3>${t.members.map(i => `<span>${U.esc(names[i])}</span>`).join("")}</div>`).join("")}</div>`,
        btns: [{ id: "ok", label: "Let's go" }, { id: "shuffle", label: "🔀 Shuffle teams" }]
      });
    }
  };

  /* ---------------- scoreboard ---------------- */
  class Board {
    constructor(names) { this.names = names; this.pts = names.map(() => 0); }
    add(i, n = 1) { this.pts[i] += n; }
    order() { return this.names.map((n, i) => i).sort((a, b) => this.pts[b] - this.pts[a]); }
    top() { const m = Math.max(...this.pts); return this.names.map((_, i) => i).filter(i => this.pts[i] === m); }
    bottom() { const m = Math.min(...this.pts); return this.names.map((_, i) => i).filter(i => this.pts[i] === m); }
    html(delta) {
      const o = this.order(), max = Math.max(1, ...this.pts.map(Math.abs));
      const level = this.pts.every(p => p === this.pts[0]); // nobody leads yet: no trophies
      let rank = 0, prev = null;
      return `<div class="board">${o.map((i, k) => {
        if (this.pts[i] !== prev) { rank = k + 1; prev = this.pts[i]; }
        const d = delta && delta[i] ? `<em class="${delta[i] > 0 ? "up" : "down"}">${delta[i] > 0 ? "+" : ""}${delta[i]}</em>` : "";
        return `<div class="board-row ${rank === 1 && !level ? "lead" : ""}"><span class="rank">${level ? "=" : rank === 1 ? "🏆" : rank}</span><span class="nm">${U.esc(this.names[i])}</span>${d}<b>${this.pts[i]}</b>
          <i style="width:${Math.max(0, this.pts[i]) / max * 100}%"></i></div>`;
      }).join("")}</div>`;
    }
    snapshot() { return this.pts.slice(); }
    diff(snap) { return this.pts.map((p, i) => p - snap[i]); }
  }

  /* ---------------- word packs ---------------- */
  const Packs = {
    get(pack) {
      if (pack === "football") return window.PACK_FOOTBALL || [];
      if (pack === "general") return window.PACK_GENERAL || [];
      return [...(window.PACK_FOOTBALL || []), ...(window.PACK_GENERAL || [])];
    },
    /* flat list of {w, d, cat} */
    pool({ pack = "football", diff = [1, 2], cats, exclude = [] } = {}) {
      const out = [];
      for (const c of Packs.get(pack)) {
        if (cats && !cats.includes(c.id)) continue;
        if (exclude.includes(c.id)) continue;
        for (const [w, d] of c.words) if (diff.includes(d)) out.push({ w, d, cat: c });
      }
      return out;
    },
    /* draw n items avoiding recent repeats (remembered per key) */
    draw(list, n, key, id = x => x.w || x) {
      const usedAll = Store.get("used", {}), used = new Set(usedAll[key] || []);
      let fresh = list.filter(x => !used.has(id(x)));
      if (fresh.length < n) { used.clear(); fresh = list.slice(); }
      const got = U.sample(fresh, Math.min(n, fresh.length));
      got.forEach(x => used.add(id(x)));
      usedAll[key] = [...used].slice(-3000);
      Store.set("used", usedAll);
      return got;
    }
  };

  /* ---------------- teams ---------------- */
  const TEAM_STYLES = [
    { name: "Red", emoji: "🔴", color: "#ff4d5e" }, { name: "Blue", emoji: "🔵", color: "#3d8bff" },
    { name: "Yellow", emoji: "🟡", color: "#ffd23d" }, { name: "Green", emoji: "🟢", color: "#2ee59d" }
  ];
  function makeTeams(n, count = 2) {
    const order = U.shuffle(U.range(n));
    const teams = TEAM_STYLES.slice(0, count).map(s => ({ ...s, members: [] }));
    order.forEach((p, k) => teams[k % count].members.push(p));
    return teams;
  }

  window.SN = { app, Store, U, SFX, vibrate, speak, stopSpeaking, ui, Board, Packs, makeTeams, Abort, abortAll, revive, isDead: () => dead, onCleanup, setStatus, runCleanups,
    setHeader: h => { HEADER = h; }, getHeader: () => HEADER };
})();
