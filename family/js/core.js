/* Lakaz — shared engine (three languages: English, French, Kreol Morisien).
   Every game is an async function that awaits UI screens, e.g.
     const answer = await ui.secret(player, () => ui.ask({...}));
   Quitting a game rejects the pending screen with an Abort, which unwinds the game. */
(() => {
  "use strict";
  const app = document.getElementById("app");

  /* ---------------- storage ---------------- */
  const KEY = "lakaz.v1";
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

  /* ---------------- languages ----------------
     Every text is written "English|French|Kreol"; t() picks the current one and fills {placeholders}. */
  const LANGS = [{ id: "en", tag: "EN", name: "English" }, { id: "fr", tag: "FR", name: "Français" }, { id: "kr", tag: "KR", name: "Kreol" }];
  const L = { cur: 0, app: 0 };
  function t(s, v) {
    if (s == null) return "";
    if (Array.isArray(s)) s = s[L.cur] ?? s[0];
    else if (typeof s === "string" && s.includes("|")) { const p = s.split("|"); s = p[L.cur] ?? p[0]; }
    s = String(s);
    if (L.cur === 1) s = s.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
    return v ? s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)) : s;
  }
  const LANG_KEY = i => LANGS[i].tag;

  /* ---------------- words ---------------- */
  const WORDS = [], CATS = [];
  for (const line of (window.FAMILY_WORDS || "").split("\n")) {
    const p = line.split("|").map(x => x.trim());
    if (line.startsWith("#")) CATS.push({ id: p[0].slice(1).trim(), e: p[1], name: [p[2], p[3], p[4]] });
    else if (p.length === 8) WORDS.push({ e: p[0], w: [p[1], p[2], p[3]], lv: +p[4], d: [p[5], p[6], p[7]], cat: CATS[CATS.length - 1] });
  }
  /* keep one word per picture */
  const uniq = list => { const s = new Set(); return list.filter(w => !s.has(w.e) && s.add(w.e)); };
  const showAll = () => Store.get("allLangs", true);
  const wt = w => t(w.w);
  /* the word in the other two languages (skipping identical spellings) */
  function others(w) {
    const cur = wt(w).toLowerCase(), out = [];
    [0, 1, 2].forEach(i => {
      if (i === L.cur || w.w[i].toLowerCase() === cur) return;
      const same = out.find(o => o[1].toLowerCase() === w.w[i].toLowerCase());
      same ? same[0] += " " + LANG_KEY(i) : out.push([LANG_KEY(i), w.w[i]]);
    });
    return out;
  }
  const otherHTML = w => showAll() ? `<div class="wc-o">${others(w).map(([k, x]) => `<span><i>${k}</i>${U.esc(x)}</span>`).join("")}</div>` : "";
  /* full card: picture, word, other languages, plain explanation */
  const wordCard = (w, { desc = true, top = "" } = {}) => `<div class="wc">${top ? `<div class="tag">${t(top)}</div>` : ""}<div class="wc-e">${w.e}</div><div class="wc-w">${U.esc(wt(w))}</div>${otherHTML(w)}${desc ? `<p class="wc-d">${U.esc(t(w.d))}</p>` : ""}</div>`;
  /* does typed text match this word in any language? */
  const matchWord = (text, w) => w.w.some(x => U.same(text, x));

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
    note: f => tone(f, 0.32, "triangle", 0.2),
    siren: () => { [0, .3, .6].forEach(w => tone(620, 0.28, "sawtooth", 0.13, w, 380)); },
    fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, "triangle", 0.16, i * 0.12))
  };
  function vibrate(p) {
    if (!settings().vibrate) return;
    try {
      if (window.Android && Android.vibrate) Android.vibrate(JSON.stringify(Array.isArray(p) ? p : [p]));
      else if (navigator.vibrate) navigator.vibrate(p);
    } catch {}
  }
  /* Phones have no Kreol voice, so Kreol is respelled for the French one: every "e" is said "é", every final consonant is heard. */
  function kreolForFrenchVoice(s) {
    return s.toLowerCase().replace(/[a-zàâéèêëîïôûùüç]+/g, w => {
      w = w.replace(/([aeiou])s(?=[aeiou])/g, "$1ss").replace(/g(?=[ei])/g, "gu");
      w = w.replace(/e(?=$|[bcdfgjklmpqrstvwxyz][aeiou])/g, "é");
      if (/[bdfgjklmpstvxz]$/.test(w)) w += "e";
      return w;
    });
  }
  function speak(text, lang = L.cur) {
    text = String(text).replace(/<[^>]+>/g, " ").replace(/[\p{Extended_Pictographic}\uFE0F]/gu, " ").replace(/\s+/g, " ").trim();
    const code = lang === 0 ? "en-GB" : "fr-FR";
    if (lang === 2) text = kreolForFrenchVoice(text);
    try {
      if (window.Android && Android.speak && Android.speak(text, code)) return;
      if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text); u.lang = code; u.rate = .92; speechSynthesis.speak(u);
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
      <button class="bar-btn" data-quit aria-label="${t("Quit|Quitter|Kite")}">✕</button>
      <div class="bar-title">${U.esc(HEADER.emoji || "")} ${U.esc(t(HEADER.title))}<small id="bar-status">${U.esc(HEADER.status || "")}</small></div>
      <button class="bar-btn help" data-help aria-label="${t("How to play|Comment jouer|Kouma pou zwe")}">?</button>
    </header>`;
  }
  function setStatus(s) { s = t(s); if (HEADER) HEADER.status = s; const el = document.getElementById("bar-status"); if (el) el.textContent = s || ""; }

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
      const hp = app.querySelector("[data-help]");
      if (hp) hp.addEventListener("click", () => HEADER && HEADER.onHelp && HEADER.onHelp());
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
  function modal({ title, text = "", html = "", cls = "", btns = [{ id: "ok", label: "OK" }] }) {
    return new Promise(res => {
      const m = document.createElement("div");
      m.className = "modal " + cls;
      m.innerHTML = `<div class="modal-card"><h3>${t(title)}</h3>${text ? `<p>${t(text)}</p>` : ""}${html}
        <div class="btn-col">${btns.map(b => `<button class="btn ${b.kind || ""}" data-m="${b.id}">${t(b.label)}</button>`).join("")}</div></div>`;
      document.body.appendChild(m);
      m.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { m.remove(); res(b.dataset.m); });
      m.addEventListener("click", e => { if (e.target === m) { m.remove(); res(null); } });
    });
  }

  /* ---------------- players (set by the app before a game) ---------------- */
  let PLAYERS = [];
  const nm = i => `<span class="nm">${PLAYERS[i].a} ${U.esc(PLAYERS[i].n)}</span>`;

  /* ---------------- building blocks ---------------- */
  const btnHTML = (b, i) => `<button class="btn ${b.kind || (i ? "ghost" : "")}" data-go="${U.esc(b.id)}" ${b.disabled ? "disabled" : ""}>${t(b.label)}</button>`;
  const headHTML = (kicker, title, text) => `${kicker ? `<p class="kicker">${t(kicker)}</p>` : ""}${title ? `<h2 class="title">${t(title)}</h2>` : ""}${text ? `<p class="lead">${t(text)}</p>` : ""}`;

  const ui = {
    view, sleep, modal,

    msg({ kicker, title, text, html = "", btn = "Continue|Continuer|Kontinie", btns, center = true, cls = "", big = "" } = {}) {
      btns = btns || [{ id: "ok", label: btn }];
      return view({ cls, body: `<div class="${center ? "center" : "stack"}">${big ? `<div class="big-e">${big}</div>` : ""}${headHTML(kicker, title, text)}${html}</div>`, foot: btns.map(btnHTML).join("") });
    },

    pass(i, note) {
      vibrate(20);
      return view({
        cls: "passing",
        body: `<div class="center"><p class="kicker">${t("Give the phone to|Donne le téléphone à|Donn telefonn-la ar")}</p><div class="avatar xl">${PLAYERS[i].a}</div><div class="huge-name">${U.esc(PLAYERS[i].n)}</div><p class="lead">${t(note || "Nobody else looks at the screen!|Les autres ne regardent pas l'écran !|Lezot pa get lekran-la!")}</p></div>`,
        foot: `<button class="btn" data-go="ok">${t("I'm {n}, let's go!|C'est moi, {n} !|Mo mem {n}!", { n: U.esc(PLAYERS[i].n) })}</button>`
      });
    },

    /* hand the phone to player i and run fn() in that player's own language */
    async secret(i, fn, note) {
      const prev = L.cur; L.cur = PLAYERS[i].l ?? L.app;
      try { await ui.pass(i, note); return await fn(); } finally { L.cur = prev; }
    },

    /* hold-to-reveal card. Next unlocks once it's been seen. */
    reveal({ kicker = "", html, danger = false, btn = "I've seen it, hide!|C'est vu, on cache !|Mo finn get li, kasiet!" }) {
      return view({
        body: `<div class="center">${kicker ? `<p class="kicker">${t(kicker)}</p>` : ""}
          <div class="reveal" id="rv"><div class="reveal-hidden"><div class="reveal-icon">👆</div><b>${t("Press and hold to look|Appuie et garde le doigt|Peze ek gard to ledwa")}</b><span>${t("Let go to hide it again|Lâche pour cacher|Large pou kasiet li")}</span></div>
          <div class="reveal-shown ${danger ? "danger" : ""}">${html}</div></div></div>`,
        foot: `<button class="btn" data-go="ok" id="rv-next" disabled>${t(btn)}</button>`
      }, root => {
        const card = root.querySelector("#rv"), next = root.querySelector("#rv-next");
        const show = e => { e.preventDefault(); card.classList.add("on"); if (next.disabled) { vibrate(30); next.disabled = false; } };
        const hide = () => card.classList.remove("on");
        card.addEventListener("pointerdown", show);
        ["pointerup", "pointerleave", "pointercancel"].forEach(ev => card.addEventListener(ev, hide));
        card.addEventListener("contextmenu", e => e.preventDefault());
      });
    },

    ask({ kicker, title, text, html = "", placeholder = "", type = "text", btn = "OK, done|C'est bon|Korek", maxlength = 40, min, max, check }) {
      return view({
        body: `<div class="stack">${headHTML(kicker, title, text)}${html}
          <input class="field" id="f" type="text" ${type === "number" ? 'inputmode="numeric"' : ""} maxlength="${maxlength}" placeholder="${U.esc(t(placeholder))}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
          <p class="err" id="err"></p></div>`,
        foot: `<button class="btn" id="ok">${t(btn)}</button>`
      }, (root, done) => {
        const f = root.querySelector("#f"), err = root.querySelector("#err");
        const submit = () => {
          let v = f.value.trim();
          if (type === "number") {
            const n = parseFloat(v.replace(/[\s,]/g, ""));
            if (!isFinite(n)) { err.textContent = t("Type a number|Écris un nombre|Ekrir enn nomb"); return; }
            if (min != null && n < min) { err.textContent = t("At least {n}|Au moins {n}|Omwin {n}", { n: min }); return; }
            if (max != null && n > max) { err.textContent = t("At most {n}|Au maximum {n}|Pa plis ki {n}", { n: max }); return; }
            v = n;
          } else if (!v) { err.textContent = t("Write something first|Écris d'abord quelque chose|Ekrir kitsoz avan"); return; }
          if (check) { const e = check(v); if (e) { err.textContent = t(e); return; } }
          f.blur(); SFX.tap(); done(v);
        };
        root.querySelector("#ok").onclick = submit;
        f.addEventListener("keydown", e => { if (e.key === "Enter") submit(); });
        setTimeout(() => f.focus(), 250);
      });
    },

    choose({ kicker, title, text, html = "", options, cols = 1, btns = [] }) {
      return view({
        body: `<div class="stack">${headHTML(kicker, title, text)}${html}
          <div class="opts cols-${cols}">${options.map(o => `<button class="opt ${o.cls || ""}" data-go="${U.esc(o.id)}" ${o.disabled ? "disabled" : ""}>
            ${o.emoji ? `<span class="opt-emoji">${o.emoji}</span>` : ""}<span class="opt-text"><b>${t(o.label)}</b>${o.sub ? `<small>${t(o.sub)}</small>` : ""}</span></button>`).join("")}</div></div>`,
        foot: btns.map(b => btnHTML(b, 1)).join("")
      });
    },

    /* pick one player; returns their index (or an extra button's id) */
    async pickPlayer({ kicker, title, text, html, only, exclude = [], extra = [] }) {
      const idx = (only || PLAYERS.map((_, i) => i)).filter(i => !exclude.includes(i));
      const r = await ui.choose({ kicker, title, text, html, cols: 2, options: idx.map(i => ({ id: "p" + i, emoji: PLAYERS[i].a, label: U.esc(PLAYERS[i].n) })), btns: extra });
      return /^p\d+$/.test(r) ? +r.slice(1) : r;
    },

    /* pick several. count = exact number, or min..max */
    multiPick({ kicker, title, text, options, count, min = 1, max = 99, btn = "OK" }) {
      if (count) min = max = count;
      return view({
        body: `<div class="stack">${headHTML(kicker, title, text)}
          <div class="opts cols-2">${options.map(o => `<button class="opt" data-id="${U.esc(o.id)}">${o.emoji ? `<span class="opt-emoji">${o.emoji}</span>` : ""}<span class="opt-text"><b>${t(o.label)}</b></span></button>`).join("")}</div></div>`,
        foot: `<button class="btn" id="ok" ${min ? "disabled" : ""}>${t(btn)}</button>`
      }, (root, done) => {
        const sel = new Set(), ok = root.querySelector("#ok");
        root.querySelectorAll("[data-id]").forEach(b => b.onclick = () => {
          const id = b.dataset.id;
          if (sel.has(id)) sel.delete(id); else { if (sel.size >= max) return; sel.add(id); }
          b.classList.toggle("sel", sel.has(id)); SFX.tap(); ok.disabled = sel.size < min;
        });
        ok.onclick = () => { SFX.tap(); done([...sel]); };
      });
    },
    pickPlayers: o => ui.multiPick({ ...o, options: (o.only || PLAYERS.map((_, i) => i)).map(i => ({ id: String(i), emoji: PLAYERS[i].a, label: U.esc(PLAYERS[i].n) })) }).then(r => r.map(Number)),

    /* private vote; nobody can vote for themselves */
    async secretVote({ voters, title = "Who do you choose?|Qui choisis-tu ?|Kisannla to swazir?", candidates }) {
      const tally = PLAYERS.map(() => 0);
      for (const v of voters) tally[await ui.secret(v, () => ui.pickPlayer({ title, only: candidates, exclude: [v] }), "Your vote is secret.|Ton vote est secret.|To vot sekre.")]++;
      return tally;
    },

    /* countdown screen. resolves {result:'timeout'|buttonId, left} */
    countdown({ kicker, title, text, html = "", seconds, btns = [], warn = 10 }) {
      return view({
        body: `<div class="center">${headHTML(kicker, title, text)}<div class="clock" id="clk">${U.fmt(seconds)}</div><div class="clock-bar"><i id="clkbar"></i></div>${html}</div>`,
        foot: btns.map((b, i) => `<button class="btn ${b.kind || (i ? "ghost" : "")}" data-b="${b.id}">${t(b.label)}</button>`).join("")
      }, (root, done) => {
        const clk = root.querySelector("#clk"), bar = root.querySelector("#clkbar");
        const tm = ui.timer(seconds, { warn, onTick: l => { clk.textContent = U.fmt(Math.ceil(l)); clk.classList.toggle("low", l <= warn); bar.style.width = l / seconds * 100 + "%"; }, onEnd: () => done({ result: "timeout", left: 0 }) });
        root.querySelectorAll("[data-b]").forEach(b => b.onclick = () => { SFX.tap(); done({ result: b.dataset.b, left: tm.left() }); });
      });
    },

    timer(seconds, { onTick, onEnd, warn = 10 } = {}) {
      const end = Date.now() + seconds * 1000; let last = Math.ceil(seconds), stopped = false;
      const h = setInterval(() => {
        if (stopped) return;
        const left = (end - Date.now()) / 1000, s = Math.ceil(left);
        onTick && onTick(Math.max(0, left));
        if (s !== last) { last = s; if (s <= warn && s > 0) SFX.tick(); }
        if (left <= 0) { stopped = true; clearInterval(h); SFX.whistle(); vibrate([200, 80, 200]); onEnd && onEnd(); }
      }, 100);
      onCleanup(() => clearInterval(h));
      return { left: () => Math.max(0, (end - Date.now()) / 1000), stop() { stopped = true; clearInterval(h); } };
    },

    async ready(text = "Get ready...|Prépare-toi...|Prepar twa...") {
      for (const k of [3, 2, 1]) await view({ body: `<div class="center"><p class="kicker">${t(text)}</p><div class="clock pop">${k}</div></div>` }, (r, done) => { SFX.tock(); const h = setTimeout(done, 750); onCleanup(() => clearTimeout(h)); });
      SFX.whistle();
    }
  };

  /* ---------------- party popper ---------------- */
  function confetti(n = 46) {
    const box = document.createElement("div"); box.className = "confetti";
    const cols = ["#e8344e", "#1f6fd6", "#ffc21a", "#1fa866", "#ff7a3d"];
    box.innerHTML = U.range(n).map(i => `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-delay:${Math.random() * .5}s;animation-duration:${1.8 + Math.random() * 1.6}s;--r:${Math.random() * 720 - 360}deg"></i>`).join("");
    document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
  }

  /* ---------------- scoreboard ---------------- */
  class Board {
    constructor() { this.pts = PLAYERS.map(() => 0); }
    add(i, n = 1) { this.pts[i] += n; }
    ids(m) { return U.range(this.pts.length).filter(i => this.pts[i] === m); }
    top() { return this.ids(Math.max(...this.pts)); }
    bottom() { return this.ids(Math.min(...this.pts)); }
    level() { return this.pts.every(p => p === this.pts[0]); }
    html(snap) {
      const o = U.range(this.pts.length).sort((a, b) => this.pts[b] - this.pts[a]), max = Math.max(1, ...this.pts), level = this.level();
      let rank = 0, prev = null;
      return `<div class="board">${o.map((i, k) => {
        if (this.pts[i] !== prev) { rank = k + 1; prev = this.pts[i]; }
        const d = snap ? this.pts[i] - snap[i] : 0;
        return `<div class="board-row ${rank === 1 && !level ? "lead" : ""}"><i style="width:${Math.max(0, this.pts[i]) / max * 100}%"></i><span class="rank">${level ? "=" : ["🥇", "🥈", "🥉"][rank - 1] || rank}</span>${nm(i)}${d ? `<em class="${d > 0 ? "up" : "down"}">${d > 0 ? "+" : ""}${d}</em>` : ""}<b>${this.pts[i]}</b></div>`;
      }).join("")}</div>`;
    }
    snapshot() { return this.pts.slice(); }
  }

  /* ---------------- drawing words without repeats ---------------- */
  const Packs = {
    pool({ level = 2, cats } = {}) { return WORDS.filter(w => w.lv <= level && (!cats || cats.includes(w.cat.id))); },
    /* n random items; what was used is remembered per key until everything has been seen */
    draw(list, n, key) {
      const id = x => x.w ? x.w[0] : typeof x === "string" ? x : x.slice(0, 2).join("~");
      const all = Store.get("used", {}); let used = new Set(all[key] || []);
      const fresh = U.shuffle(list.filter(x => !used.has(id(x))));
      let got = fresh.slice(0, n);
      if (got.length < n) { // everything has been seen: finish the leftovers, then start the pile again
        used = new Set(); got = got.concat(U.sample(list.filter(x => !got.includes(x)), n - got.length));
      }
      got.forEach(x => used.add(id(x)));
      all[key] = [...used]; Store.set("used", all);
      return got;
    },
    /* endless pile of cards: each one is remembered only when it is really shown, so the next game carries on with new ones */
    pile: (list, key) => () => Packs.draw(list, 1, key)[0]
  };

  /* ---------------- teams ---------------- */
  const TEAM_STYLES = [{ name: "Red|Rouge|Rouz", emoji: "🔴", color: "#e8344e" }, { name: "Blue|Bleu|Ble", emoji: "🔵", color: "#1f6fd6" }, { name: "Yellow|Jaune|Zonn", emoji: "🟡", color: "#e0a100" }, { name: "Green|Vert|Ver", emoji: "🟢", color: "#1fa866" }];
  async function makeTeams(count = 2) {
    for (;;) {
      const teams = TEAM_STYLES.slice(0, count).map(s => ({ ...s, members: [], get label() { return `${s.emoji} ${t(s.name)}`; } }));
      U.shuffle(U.range(PLAYERS.length)).forEach((p, k) => teams[k % count].members.push(p));
      const r = await ui.msg({ title: "Here are the teams|Voici les équipes|Ala bann lekip", center: false,
        html: `<div class="teams">${teams.map(x => `<div class="team" style="--tc:${x.color}"><h3>${x.label}</h3>${x.members.map(nm).join("")}</div>`).join("")}</div>`,
        btns: [{ id: "ok", label: "Let's go!|C'est parti !|Anou ale!" }, { id: "mix", label: "🔀 Mix again|🔀 Mélanger encore|🔀 Melanz ankor" }] });
      if (r === "ok") return teams;
    }
  }

  window.SN = { app, Store, U, L, LANGS, t, WORDS, CATS, uniq, wt, others, otherHTML, wordCard, matchWord, showAll, nm, SFX, vibrate, speak, stopSpeaking, ui, Board, Packs, makeTeams, confetti,
    Abort, abortAll, revive, onCleanup, runCleanups, setStatus, setHeader: h => { HEADER = h; }, getHeader: () => HEADER, setPlayers: p => { PLAYERS = p; }, players: () => PLAYERS };
})();
