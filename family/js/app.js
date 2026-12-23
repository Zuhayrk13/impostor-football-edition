/* Lakaz: home, family, how-to-play, lobby, settings and the game runner. */
(() => {
  "use strict";
  const { app, Store, U, L, LANGS, t, SFX, ui, nm, Abort } = SN;
  const GAMES = window.LAKAZ_GAMES;

  const SECTIONS = [
    { id: "secret", e: "🕵️", name: "Secrets|Secrets|Sekre", sub: "Someone is hiding something!|Quelqu'un cache quelque chose !|Kikenn pe kasiet enn zafer!", c: "#d92b4b", d: "#9c1431", s: "#fde3e8", on: "#fff" },
    { id: "words", e: "💬", name: "Words|Mots|Mo", sub: "Say it, mime it, guess it.|Dis-le, mime-le, devine-le.|Dir li, mim li, devinn li.", c: "#1f6fd6", d: "#134a94", s: "#e0ecfc", on: "#fff" },
    { id: "laugh", e: "😂", name: "Laugh together|On rigole|Anou riye", sub: "No wrong answers.|Pas de mauvaise réponse.|Pena move repons.", c: "#e85d1c", d: "#a63c0b", s: "#ffe8dc", on: "#fff" },
    { id: "quiz", e: "🧠", name: "Quiz|Quiz|Kwiz", sub: "Learn something new.|Apprends quelque chose.|Aprann enn nouvo zafer.", c: "#168550", d: "#0c5a35", s: "#dcf3e6", on: "#fff" },
    { id: "action", e: "⚡", name: "Move and play|On bouge|Anou bouze", sub: "Quick hands and sharp eyes.|Des mains rapides et de bons yeux.|Lame vit ek bon lizie.", c: "#ffc21a", d: "#c78f00", s: "#fff3cf", on: "#17323a", t: "#7a5400" }
  ];
  const sec = g => SECTIONS.find(s => s.id === g.sec);
  function accent(s) { const r = document.documentElement.style; r.setProperty("--g", s.c); r.setProperty("--gd", s.d); r.setProperty("--gs", s.s); r.setProperty("--on", s.on); r.setProperty("--gt", s.t || s.d); }
  const HOME = { c: "#0b7f88", d: "#075a61", s: "#d8f1f2", on: "#fff" };

  const AVATARS = ["🐢", "🦜", "🐙", "🦋", "🐬", "🐵", "🦁", "🐰", "🦊", "🐼", "🐸", "🦉", "🐝", "🦀", "🐘", "🐱", "🐶", "🦄", "🐧", "🦒"];
  const FILTERS = [["all", "🏠", "All|Tous|Tou"], ["kid", "🧸", "Little ones|Pour les petits|Pou bann tipti"], ["quick", "⏱️", "Quick|Rapide|Vit"], ["big", "👨‍👩‍👧‍👦", "Big family|Grande famille|Gran fami"], ["new", "✨", "New here|Nouveaux|Nouvo"]];

  let nav = "hub", filter = "all";

  const getPlayers = () => Store.get("players", []);
  const save = p => Store.set("players", p);
  const setLang = i => { Store.set("lang", i); L.app = L.cur = i; document.documentElement.lang = ["en", "fr", "mfe"][i]; };
  const sys = () => { L.cur = L.app; SN.setHeader(null); };

  /* ---------- the dodo ---------- */
  const DODO = `<svg class="dodo" viewBox="0 0 120 120" aria-hidden="true"><path d="M96 58c12-8 17-3 14 3 7-1 8 6 2 8 5 3 1 9-5 7" fill="#fff" stroke="#17323a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="68" cy="74" rx="34" ry="28" fill="#5f9fb0" stroke="#17323a" stroke-width="3"/><path d="M40 90c10 14 40 16 54 0-14 5-40 6-54 0z" fill="#d6ecf0"/><path d="M66 68c12-6 24 0 24 10-10 8-24 4-24-10z" fill="#3f7f92" stroke="#17323a" stroke-width="3"/><path d="M38 78C28 62 30 50 30 40 30 24 42 16 53 18c12 2 17 13 14 23-3 9-1 12 2 18z" fill="#5f9fb0"/><path d="M38 78C28 62 30 50 30 40 30 24 42 16 53 18c12 2 17 13 14 23-3 9-1 12 2 18" fill="none" stroke="#17323a" stroke-width="3" stroke-linecap="round"/><path d="M33 34C20 30 8 38 7 50c-1 9 7 13 11 7 1-3 0-4 2-5 5-1 11-1 15-4z" fill="#ffc21a" stroke="#17323a" stroke-width="3" stroke-linejoin="round"/><path d="M14 45c6-2 13-2 20-1" fill="none" stroke="#17323a" stroke-width="2.5" stroke-linecap="round"/><circle cx="47" cy="33" r="7" fill="#fff" stroke="#17323a" stroke-width="2.5"/><circle cx="45" cy="34" r="3" fill="#17323a"/><path d="M52 17c0-8 6-10 8-8-3 2-2 5-3 8" fill="#3f7f92" stroke="#17323a" stroke-width="2.5" stroke-linejoin="round"/><path d="M60 101v10m-7 1h13M78 100v11m-7 1h13" stroke="#e08a00" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`;
  SN.DODO = DODO;

  const langSwitch = () => `<div class="lang" role="group">${LANGS.map((l, i) => `<button data-lang="${i}" class="${L.app === i ? "on" : ""}">${l.name}</button>`).join("")}</div>`;
  const wireLang = (root, again) => root.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => { setLang(+b.dataset.lang); SFX.tap(); again(); });

  /* ---------- first launch ---------- */
  function welcome() {
    nav = "welcome"; accent(HOME); sys();
    ui.view({ noHeader: true, sys: true, cls: "welcome",
      body: `<div class="roof"><div class="logo">Lakaz</div></div><div class="center">${DODO}<h1 class="title">Hello! Bonjour ! Bonzour!</h1><p class="lead">Choose your language<br>Choisis ta langue<br>Swazir to lang</p>
        <div class="opts">${LANGS.map((l, i) => `<button class="opt big" data-lang="${i}"><span class="opt-text"><b>${l.name}</b></span></button>`).join("")}</div></div>`
    }, root => wireLang(root, () => family(true))).catch(() => {});
  }

  /* ---------- home ---------- */
  const passes = g => filter === "all" || (filter === "kid" && g.kid) || (filter === "quick" && g.mins <= 5) || (filter === "big" && g.max >= 12) || (filter === "new" && g.fresh);
  const people = g => g.min === g.max ? g.min : `${g.min}${g.max >= 20 ? "+" : "–" + g.max}`;
  function home(keep) {
    const y = keep ? window.scrollY : 0;
    nav = "hub"; accent(HOME); sys();
    const P = getPlayers(), n = P.length;
    const tile = g => { const s = sec(g); return `<button class="tile ${n < g.min || n > g.max ? "dim" : ""}" data-game="${g.id}" style="--g:${s.c};--gd:${s.d};--on:${s.on}">
      <span class="tile-top"><span class="tile-e">${g.e}</span>${g.kid ? `<span class="badge">🧸</span>` : ""}</span>
      <span class="tile-txt"><b>${t(g.name)}</b><small>${t(g.tag)}</small><em>👤 ${people(g)} · ⏱️ ${g.mins} min</em></span></button>`; };
    ui.view({ noHeader: true, sys: true, cls: "hub",
      body: `<div class="roof"><div class="roof-row"><div class="logo">Lakaz</div><button class="round" id="set" aria-label="${t("Settings|Réglages|Reglaz")}">⚙️</button></div>${langSwitch()}</div>
        <div class="porch">${DODO}<div class="bubble">${t("What shall we play?|On joue à quoi ?|Ki nou pou zwe?")}</div></div>
        <button class="family" id="fam"><span class="faces">${P.slice(0, 7).map(p => `<i>${p.a}</i>`).join("")}${n > 7 ? `<i class="more">+${n - 7}</i>` : ""}</span><span class="family-t"><b>${t("{n} at home|{n} à la maison|{n} dan lakaz", { n })}</b><small>${t("Tap to change|Touche pour changer|Tape pou sanze")}</small></span></button>
        <button class="btn" id="dice">🎲 ${t("Choose for us!|Choisis pour nous !|Swazir pou nou!")}</button>
        <div class="filters">${FILTERS.map(([id, e, l]) => `<button class="chip ${filter === id ? "on" : ""}" data-f="${id}">${e} ${t(l)}</button>`).join("")}</div>
        ${SECTIONS.map(s => { const gs = GAMES.filter(g => g.sec === s.id && passes(g)); return gs.length ? `<h2 class="sec" style="--g:${s.c}">${s.e} ${t(s.name)}<small>${t(s.sub)}</small></h2><div class="tiles">${gs.map(tile).join("")}</div>` : ""; }).join("")}
        <p class="small center-text">${t("{n} games, no internet needed|{n} jeux, sans internet|{n} zwe, pa bizin internet", { n: GAMES.length })}</p>`
    }, root => {
      wireLang(root, () => home(true));
      root.querySelector("#set").onclick = () => { SFX.tap(); settings(); };
      root.querySelector("#fam").onclick = () => { SFX.tap(); family(); };
      root.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { filter = b.dataset.f; SFX.tap(); home(true); });
      root.querySelectorAll("[data-game]").forEach(b => b.onclick = () => { SFX.tap(); lobby(GAMES.find(g => g.id === b.dataset.game)); });
      root.querySelector("#dice").onclick = () => {
        const ok = GAMES.filter(g => passes(g) && n >= g.min && n <= g.max && !g.tool);
        SFX.reveal(); lobby(U.pick(ok.length ? ok : GAMES.filter(g => n >= g.min && n <= g.max)));
      };
      if (y) window.scrollTo(0, y);
    }).catch(() => {});
  }

  /* ---------- the family ---------- */
  function family(first, back) {
    nav = "family"; accent(HOME); sys();
    const list = getPlayers();
    const free = () => AVATARS.find(a => !list.some(p => p.a === a)) || U.pick(AVATARS);
    if (!list.length) for (let i = 0; i < 4; i++) list.push({ n: "", a: AVATARS[i], l: null });
    const leave = () => { list.forEach((p, i) => { p.n = p.n.trim() || t("Player {i}|Joueur {i}|Zwer {i}", { i: i + 1 }); }); save(list); back ? back() : home(); };
    const draw = () => ui.view({ noHeader: true, sys: true,
      body: `${first ? "" : `<button class="link" id="back">← ${t("Back|Retour|Retourne")}</button>`}<h1 class="title">${t("Who is playing?|Qui joue ?|Kisannla pe zwe?")}</h1>
        <p class="lead">${t("Tap the animal to change it. Tap the language if someone prefers another one: their secret screens will use it.|Touche l'animal pour le changer. Touche la langue si quelqu'un en préfère une autre : ses écrans secrets l'utiliseront.|Tape lor zanimo-la pou sanz li. Tape lor lang-la si enn dimounn prefer enn lot: so bann lekran sekre pou dan sa lang-la.")}</p>
        <div class="players">${list.map((p, i) => `<div class="player-row"><button class="avatar" data-av="${i}" aria-label="${t("Change animal|Changer l'animal|Sanz zanimo")}">${p.a}</button>
          <input class="field" data-i="${i}" value="${U.esc(p.n)}" maxlength="14" placeholder="${t("Player {i}|Joueur {i}|Zwer {i}", { i: i + 1 })}" autocomplete="off" enterkeyhint="done">
          <button class="lang-btn ${p.l == null ? "" : "own"}" data-pl="${i}">${LANGS[p.l ?? L.app].tag}</button>
          <button class="del" data-del="${i}" ${list.length <= 2 ? "disabled" : ""} aria-label="${t("Remove|Enlever|Tire")}">✕</button></div>`).join("")}</div>
        <button class="btn ghost" id="add" ${list.length >= 20 ? "disabled" : ""}>＋ ${t("Add someone|Ajouter quelqu'un|Azout enn dimounn")}</button>`,
      foot: `<button class="btn" id="done">${t("We're ready!|On est prêts !|Nou pare!")}</button>`
    }, root => {
      const again = () => { save(list); draw(); };
      root.querySelectorAll("[data-i]").forEach(f => { f.oninput = () => { list[+f.dataset.i].n = f.value.replace(/\|/g, ""); save(list); }; f.onkeydown = e => { if (e.key === "Enter") f.blur(); }; });
      root.querySelectorAll("[data-av]").forEach(b => b.onclick = () => { const p = list[+b.dataset.av]; let k = AVATARS.indexOf(p.a); do { k = (k + 1) % AVATARS.length; } while (list.length < AVATARS.length && list.some(q => q !== p && q.a === AVATARS[k])); p.a = AVATARS[k]; b.textContent = p.a; SFX.tap(); save(list); });
      root.querySelectorAll("[data-pl]").forEach(b => b.onclick = () => { const p = list[+b.dataset.pl], k = ((p.l ?? L.app) + 1) % 3; p.l = k === L.app ? null : k; b.textContent = LANGS[k].tag; b.classList.toggle("own", p.l != null); SFX.tap(); save(list); });
      root.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { list.splice(+b.dataset.del, 1); SFX.tap(); again(); });
      root.querySelector("#add").onclick = () => { list.push({ n: "", a: free(), l: null }); SFX.tap(); again(); setTimeout(() => { const f = [...app.querySelectorAll("[data-i]")].pop(); f && f.focus(); }, 40); };
      root.querySelector("#done").onclick = () => { SFX.good(); leave(); };
      if (!first) root.querySelector("#back").onclick = leave;
    }).catch(() => {});
    draw();
  }

  /* ---------- settings ---------- */
  function settings() {
    nav = "settings"; accent(HOME); sys();
    const s = Store.get("settings", { sound: true, vibrate: true });
    const row = (id, label, sub, on) => `<div class="opt-row"><div><b>${t(label)}</b><small>${t(sub)}</small></div><button class="switch ${on ? "on" : ""}" data-tg="${id}" role="switch" aria-checked="${on}" aria-label="${t(label)}"></button></div>`;
    ui.view({ noHeader: true, sys: true,
      body: `<button class="link" id="back">← ${t("Back|Retour|Retourne")}</button><h1 class="title">${t("Settings|Réglages|Reglaz")}</h1>
        <div class="card"><b>${t("Language|Langue|Lang")}</b>${langSwitch()}
        ${row("all", "Show words in 3 languages|Mots en 3 langues|Montre bann mo dan 3 lang", "English, French and Kreol together|Anglais, français et kreol ensemble|Angle, Franse ek Kreol ansam", SN.showAll())}</div>
        <div class="card">${row("sound", "Sounds|Sons|Son", "Beeps and whistles|Bips et sifflets|Bip ek siflet", s.sound)}${row("vibrate", "Vibration|Vibration|Vibrasion", "Small buzz on the phone|Petite vibration du téléphone|Telefonn-la vibre enn tigit", s.vibrate)}</div>
        <div class="card"><b>${t("Start the words again|Recommencer les mots|Rekoumans bann mo")}</b><p class="small">${t("Words don't come back until you've seen them all. Tap to mix everything again.|Les mots ne reviennent pas avant de tous les avoir vus. Touche pour tout remélanger.|Bann mo pa retourne tanki zot pankor pas tou. Tape pou melanz tou ankor.")}</p><button class="btn ghost" id="reset">🔀 ${t("Mix again|Remélanger|Melanz ankor")}</button></div>`
    }, root => {
      wireLang(root, settings);
      root.querySelectorAll("[data-tg]").forEach(b => b.onclick = () => { const k = b.dataset.tg; if (k === "all") Store.set("allLangs", !SN.showAll()); else { s[k] = !s[k]; Store.set("settings", s); } SFX.tap(); settings(); });
      root.querySelector("#reset").onclick = () => { Store.set("used", {}); ui.modal({ title: "Done!|C'est fait !|Fini!" }); };
      root.querySelector("#back").onclick = () => home();
    }).catch(() => {});
  }

  /* ---------- how to play ---------- */
  const howHTML = g => `<ol class="how">${g.how.map(([e, x], i) => `<li><span class="how-e">${e}</span><span class="how-t"><i>${i + 1}</i>${t(x)}</span></li>`).join("")}</ol>${g.ex ? `<div class="example"><b>💡 ${t("Example|Exemple|Lexanp")}</b><p>${t(g.ex)}</p></div>` : ""}`;
  const readBtn = `<button class="read" data-read>🔊 <span></span></button>`;
  function wireRead(root, g) {
    const b = root.querySelector("[data-read]"); if (!b) return;
    let on = false; const lab = () => { b.querySelector("span").textContent = t(on ? "Stop|Arrêter|Arete" : "Read it to me|Lis-le-moi|Lir li pou mwa"); }; lab();
    b.onclick = () => { on = !on; on ? SN.speak([t(g.name), ...g.how.map(h => t(h[1])), g.ex ? t(g.ex) : ""].join(". ")) : SN.stopSpeaking(); lab(); };
  }
  function help(g) {
    const p = ui.modal({ title: `${g.e} ${t(g.name)}`, cls: "helpbox", html: howHTML(g) + readBtn, btns: [{ id: "ok", label: "Back to the game|Retour au jeu|Retourn dan zwe" }] });
    const m = [...document.querySelectorAll(".modal")].pop(); wireRead(m, g);
    p.then(() => SN.stopSpeaking());
  }

  /* ---------- lobby ---------- */
  const SHARED = {
    level: { id: "level", label: "Words|Mots|Bann mo", type: "choice", def: 2, choices: [[1, "🧸 Easy|🧸 Facile|🧸 Fasil"], [2, "😊 Normal|😊 Normal|😊 Normal"], [3, "🧠 Harder too|🧠 Difficile aussi|🧠 Difisil osi"]] },
    rounds: { id: "rounds", label: "Rounds|Manches|Kantite tour", type: "step", min: 1, max: 10, def: 3 },
    turns: { id: "turns", label: "Turns for each team|Tours par équipe|Tour pou sak lekip", type: "step", min: 1, max: 6, def: 3 },
    secs: { id: "secs", label: "Time for each turn|Temps par tour|Letan pou sak tour", type: "step", min: 30, max: 120, step: 15, def: 60, unit: " s" }
  };
  const optList = g => (g.opts || []).map(o => typeof o === "string" ? SHARED[o] : o.like ? { ...SHARED[o.like], ...o } : o);
  function getOpts(g) {
    const saved = Store.get("opts", {})[g.id] || {}, o = {}, n = getPlayers().length;
    for (const d of optList(g)) {
      const max = typeof d.max === "function" ? d.max(n) : d.max;
      let v = d.id in saved ? saved[d.id] : typeof d.def === "function" ? d.def(n) : d.def;
      if (d.type === "step") v = U.clamp(+v, d.min, max);
      if (d.type === "choice" && !d.choices.some(c => c[0] === v)) v = d.def;
      o[d.id] = v;
    }
    return o;
  }
  function optHTML(d, v) {
    const head = `<div><b>${t(d.label)}</b>${d.sub ? `<small>${t(d.sub)}</small>` : ""}</div>`;
    if (d.type === "step") return `<div class="opt-row">${head}<div class="stepper"><button data-step="${d.id}" data-dir="-1" aria-label="−">−</button><span>${v}${t(d.unit)}</span><button data-step="${d.id}" data-dir="1" aria-label="+">+</button></div></div>`;
    if (d.type === "toggle") return `<div class="opt-row">${head}<button class="switch ${v ? "on" : ""}" data-toggle="${d.id}" role="switch" aria-checked="${v}" aria-label="${t(d.label)}"></button></div>`;
    return `<div class="opt-block">${head}<div class="chips">${d.choices.map(([cv, cl], k) => `<button class="chip ${v === cv ? "on" : ""}" data-choice="${d.id}" data-k="${k}">${t(cl)}</button>`).join("")}</div></div>`;
  }
  function lobby(g, keep) {
    const y = keep ? window.scrollY : 0;
    nav = "lobby"; accent(sec(g)); sys();
    const n = getPlayers().length, o = getOpts(g), list = optList(g);
    const few = n < g.min, many = n > g.max;
    const set = (id, v) => { const all = Store.get("opts", {}); all[g.id] = { ...(all[g.id] || {}), [id]: v }; Store.set("opts", all); SFX.tap(); lobby(g, true); };
    ui.view({ noHeader: true, sys: true, cls: "lobby",
      body: `<div class="hero"><button class="round" id="back" aria-label="${t("Back|Retour|Retourne")}">←</button><div class="hero-e">${g.e}</div><h1>${t(g.name)}</h1><p>${t(g.tag)}</p>
          <div class="pills"><span>👤 ${people(g)}</span><span>⏱️ ${g.mins} min</span>${g.kid ? `<span>🧸 ${t("Little ones too|Aussi pour les petits|Bann tipti osi")}</span>` : ""}</div></div>
        <div class="card"><div class="card-h"><h2>${t("How to play|Comment jouer|Kouma pou zwe")}</h2>${readBtn}</div>${howHTML(g)}</div>
        ${list.length ? `<div class="card"><h2>${t("Options|Options|Opsion")}</h2>${list.map(d => optHTML(d, o[d.id])).join("")}</div>` : ""}
        ${few || many ? `<div class="warn">${t(few ? "You need at least {m} people. You are {n}.|Il faut au moins {m} personnes. Vous êtes {n}.|Bizin omwin {m} dimounn. Zot {n}." : "This game is for {m} people at most. You are {n}.|Ce jeu est pour {m} personnes maximum. Vous êtes {n}.|Sa zwe-la pou {m} dimounn maximum. Zot {n}.", { m: few ? g.min : g.max, n })}</div>` : ""}
        <button class="btn ghost" id="fam">👨‍👩‍👧 ${t("{n} players|{n} joueurs|{n} zwer", { n })}</button>`,
      foot: `<button class="btn" id="go" ${few || many ? "disabled" : ""}>▶ ${t("Play!|Jouer !|Zwe!")}</button>`
    }, root => {
      wireRead(root, g); SN.onCleanup(SN.stopSpeaking);
      root.querySelector("#back").onclick = () => { SFX.tap(); home(); };
      root.querySelector("#fam").onclick = () => { SFX.tap(); family(false, () => lobby(g)); };
      root.querySelectorAll("[data-step]").forEach(b => b.onclick = () => { const d = list.find(x => x.id === b.dataset.step), max = typeof d.max === "function" ? d.max(n) : d.max; set(d.id, U.clamp(o[d.id] + (d.step || 1) * +b.dataset.dir, d.min, max)); });
      root.querySelectorAll("[data-toggle]").forEach(b => b.onclick = () => set(b.dataset.toggle, !o[b.dataset.toggle]));
      root.querySelectorAll("[data-choice]").forEach(b => b.onclick = () => set(b.dataset.choice, list.find(x => x.id === b.dataset.choice).choices[+b.dataset.k][0]));
      root.querySelector("#go").onclick = () => play(g);
      if (y) window.scrollTo(0, y);
    }).catch(() => {});
  }

  /* ---------- running a game ---------- */
  let wake = null, gen = 0;
  async function awake() { try { if ("wakeLock" in navigator) wake = await navigator.wakeLock.request("screen"); } catch {} }
  async function onQuit() {
    if (document.querySelector(".modal")) return;
    const r = await ui.modal({ title: "Stop this game?|Arrêter ce jeu ?|Aret sa zwe-la?", btns: [{ id: "no", label: "Keep playing|Continuer|Kontinie zwe" }, { id: "yes", label: "Stop|Arrêter|Arete", kind: "ghost" }] });
    if (r === "yes") SN.abortAll();
  }
  async function play(g) {
    SN.abortAll(); SN.revive();
    const my = ++gen;
    nav = "game"; SFX.tap(); accent(sec(g)); awake();
    SN.setPlayers(getPlayers());
    let res;
    for (;;) {
      L.cur = L.app;
      SN.setHeader({ title: g.name, emoji: g.e, status: "", onQuit, onHelp: () => { SFX.tap(); help(g); } });
      ui.view({ body: `<div class="center">${DODO}</div>` }).catch(() => {});
      try { res = await g.run({ o: getOpts(g), n: getPlayers().length, finish }); }
      catch (e) {
        res = null;
        if (!(e instanceof Abort)) { console.error(e); try { await ui.msg({ big: "🙈", title: "Oops, something went wrong|Oups, un problème est survenu|Ayo, enn problem finn arive", text: U.esc(e && e.message || e) }); } catch {} }
      }
      if (my !== gen) return;
      if (res !== "again") break;
      SN.revive();
    }
    SN.runCleanups(); SN.stopSpeaking(); try { wake && wake.release(); } catch {} wake = null;
    document.querySelectorAll(".modal").forEach(m => m.remove());
    res === "hub" ? home() : lobby(g);
  }

  /* end of a game. board: per-player scores | teams+sc: team scores | winners: player indexes */
  async function finish({ board, teams, sc, winners, losers, title, text = "", html = "" } = {}) {
    let draw = false, who = "";
    if (teams) {
      draw = sc.every(x => x === sc[0]); const b = sc.indexOf(Math.max(...sc));
      if (!draw) { who = teams[b].label; losers = losers || teams[sc.indexOf(Math.min(...sc))].members; }
      html = SN.kit.teamStrip(teams, sc) + html;
    } else if (board) {
      draw = board.level(); if (!winners && !draw) winners = board.top();
      if (!losers && !draw) losers = board.bottom();
      html = html + board.html();
    }
    if (!who && winners && winners.length) who = winners.length > 4 ? `🎉 ${winners.length}` : winners.map(nm).join(" ");
    SN.setStatus(""); SFX.fanfare(); SN.vibrate([60, 60, 120]); if (!draw || title) SN.confetti();
    const head = title ? t(title) : draw ? t("It's a draw! 🤝|Égalité ! 🤝|Egalite! 🤝") : t("Well done!|Bravo !|Bravo!");
    for (;;) {
      const btns = [{ id: "again", label: "🔁 Play again|🔁 Rejouer|🔁 Zwe ankor" }];
      if (losers && losers.length) btns.push({ id: "dare", label: "🎭 A fun dare for the last one|🎭 Un gage pour le dernier|🎭 Enn gaz pou dernie-la", kind: "ghost" });
      btns.push({ id: "hub", label: "🏠 Other games|🏠 Autres jeux|🏠 Lot zwe", kind: "ghost" });
      const r = await ui.msg({ cls: "results", center: false, html: `<div class="podium">${DODO}<h1>${head}</h1>${who ? `<div class="winner">🏆 ${who}</div>` : ""}${text ? `<p>${t(text)}</p>` : ""}</div>${html}`, btns });
      if (r !== "dare") return r;
      const l = U.pick(losers);
      await ui.msg({ big: "🎭", kicker: "A dare for|Un gage pour|Enn gaz pou", title: nm(l), html: `<div class="big-card">${t(SN.Packs.draw(window.FAMILY.DARES, 1, "dares")[0])}</div>`, btn: "Done!|Fait !|Fini!" });
    }
  }

  /* ---------- Android back button ---------- */
  window.SN_back = () => {
    const m = [...document.querySelectorAll(".modal")].pop(); if (m) { m.click(); return true; }
    if (nav === "game") { onQuit(); return true; }
    if (nav === "lobby" || nav === "family" || nav === "settings") { if (!getPlayers().length) return false; home(); return true; }
    return false;
  };
  document.addEventListener("visibilitychange", () => { if (!document.hidden && nav === "game") awake(); });

  const lang = Store.get("lang", null);
  if (lang == null) welcome(); else { setLang(lang); getPlayers().length ? home() : family(true); }
})();
