/* Quiz: for every age, with answers in three languages */
(() => {
  "use strict";
  const G = window.LAKAZ_GAMES = window.LAKAZ_GAMES || [];
  const { U, t, L, SFX, ui, nm, wt, Packs, Board, kit } = SN;
  const F = window.FAMILY, esc = U.esc, all = n => U.range(n);
  const round = (r, m) => SN.setStatus(t("Question {r} of {n}|Question {r} sur {n}|Kestion {r} lor {n}", { r, n: m }));
  const NEXT = "Next|Suivant|Swivan", END = "See the winner|Voir le gagnant|Get gagnan";
  const QN = { id: "q", label: "Number of questions|Nombre de questions|Kantite kestion", type: "step", min: 5, max: 20, def: 10 };
  const say = `<button class="read" id="say">🔊</button>`;
  const wireSay = (root, x) => { const b = root.querySelector("#say"); if (b) b.onclick = () => SN.speak(t(x)); };

  /* ================= TRUE OR FALSE ================= */
  G.push({
    id: "truefalse", e: "👍", sec: "quiz", min: 2, max: 20, mins: 6, kid: true, fresh: true,
    name: "True or False?|Vrai ou faux ?|Vre ou fos?", tag: "An octopus has three hearts. Really?|La pieuvre a trois cœurs. Vraiment ?|Ourit ena trwa leker. Vremem?",
    how: [
      ["📖", "Someone reads the sentence out loud (or tap 🔊).|Quelqu'un lit la phrase à voix haute (ou touchez 🔊).|Kikenn lir fraz-la for (ouswa tap 🔊)."],
      ["👍", "On three: thumb <b>up</b> if it's true, thumb <b>down</b> if it's false.|À trois : pouce <b>en haut</b> si c'est vrai, <b>en bas</b> si c'est faux.|Lor trwa: lepous <b>anler</b> si li vre, <b>anba</b> si li fos."],
      ["💡", "See the answer and learn why. Then tap everyone who was right.|Regardez la réponse et apprenez pourquoi. Puis touchez ceux qui avaient raison.|Get repons-la ek aprann kifer. Apre tap lor tou seki ti ena rezon."]
    ],
    ex: "\"A spider is an insect.\" Thumbs down! Insects have 6 legs, spiders have 8.|« L'araignée est un insecte. » Pouce en bas ! Les insectes ont 6 pattes, les araignées 8.|\"Enn zarenie li enn insek.\" Lepous anba! Bann insek ena 6 lipie, zarenie ena 8.",
    opts: [QN],
    async run({ o, finish }) {
      const board = new Board(), qs = Packs.draw(F.TF, o.q, "tf");
      for (let k = 0; k < qs.length; k++) {
        const [q, ok, why] = qs[k]; round(k + 1, qs.length);
        await ui.view({ body: `<div class="center"><div class="big-card">${t(q)}</div>${say}<p class="lead">👍 ${t("true or false|vrai ou faux|vre ou fos")} 👎</p></div>`, foot: `<button class="btn" data-go="ok">1, 2, 3... ${t("Show the answer|Voir la réponse|Montre repons-la")}</button>` }, r => wireSay(r, q));
        ok ? SFX.good() : SFX.bad();
        const w = await ui.pickPlayers({ kicker: ok ? "👍 TRUE!|👍 VRAI !|👍 VRE!" : "👎 FALSE!|👎 FAUX !|👎 FOS!", title: why, text: "Who was right?|Qui avait raison ?|Kisannla ti ena rezon?", min: 0, btn: k < qs.length - 1 ? NEXT : END });
        w.forEach(i => board.add(i));
      }
      return finish({ board });
    }
  });

  /* ================= SAY IT IN KREOL ================= */
  G.push({
    id: "kreol", e: "🇲🇺", sec: "quiz", min: 1, max: 12, mins: 6, kid: true, fresh: true,
    name: "Say It in Kreol!|Dis-le en kreol !|Dir li an Kreol!", tag: "Learn Kreol, French and English together.|Apprenez ensemble le kreol, le français et l'anglais.|Aprann Kreol, Franse ek Angle ansam.",
    how: [
      ["🖼️", "You see a picture. Choose the right word in the language you are learning.|Tu vois une image. Choisis le bon mot dans la langue que tu apprends.|To trouv enn zimaz. Swazir bon mo-la dan lang ki to pe aprann."],
      ["🔊", "Tap 🔊 to hear the word, then say it out loud!|Touche 🔊 pour écouter le mot, puis dis-le à voix haute !|Tap 🔊 pou ekout mo-la, apre dir li for!"],
      ["⭐", "Right answer: one point. Then pass the phone.|Bonne réponse : un point. Puis passe le téléphone.|Bon repons: enn pwin. Apre pas telefonn-la."]
    ],
    ex: "🐢 In Kreol, is it \"kourpa\", \"torti\" or \"zako\"? It's torti!|🐢 En kreol, c'est « kourpa », « torti » ou « zako » ? C'est torti !|🐢 An Kreol, eski li \"kourpa\", \"torti\" ouswa \"zako\"? Li torti!",
    opts: [{ id: "to", label: "We are learning|On apprend|Nou pe aprann", type: "choice", def: 2, choices: [[2, "Kreol"], [1, "Français"], [0, "English"]] }, { like: "level", def: 1 }, { like: "rounds", def: 4, label: "Questions for each person|Questions par personne|Kestion pou sakenn" }],
    async run({ o, n, finish }) {
      const board = new Board(), m = o.rounds * n, st = U.rnd(n), pool = Packs.pool({ level: o.level }).filter(w => !["actions", "stories", "mauritius"].includes(w.cat.id));
      const langName = ["English|anglais|Angle", "French|français|Franse", "Kreol|kreol|Kreol"][o.to], from = o.to === L.app ? (o.to + 1) % 3 : L.app, ask = pool.filter(w => w.w[from] !== w.w[o.to]);
      for (let k = 0; k < m; k++) {
        const p = (st + k) % n, w = Packs.draw(ask, 1, "learn" + o.to)[0]; round(k + 1, m);
        const near = pool.filter(x => x.cat === w.cat && x.w[o.to] !== w.w[o.to]), opts = U.shuffle([w, ...U.sample(near, 3)]);
        const pick = opts[+await ui.choose({ kicker: nm(p), title: t("How do you say it in {l}?|Comment dit-on en {l} ?|Kouma dir li an {l}?", { l: t(langName) }), html: `<div class="show"><div class="wc"><div class="wc-e">${w.e}</div><div class="wc-w">${esc(w.w[from])}</div></div></div>`, cols: 2, options: opts.map((x, i) => ({ id: String(i), label: esc(x.w[o.to]), cls: "big" })) })];
        const ok = pick === w; if (ok) { board.add(p); SFX.good(); } else SFX.bad();
        await ui.view({ body: `<div class="center"><div class="big-e">${ok ? "🎉" : "💪"}</div><p class="kicker">${ok ? t("Yes!|Oui !|Wi!") : t("Almost! It is:|Presque ! C'est :|Preske! Li:")}</p><div class="show"><div class="wc"><div class="wc-e">${w.e}</div><div class="wc-w">${esc(w.w[o.to])}</div><div class="wc-o">${[0, 1, 2].filter(i => i !== o.to).map(i => `<span><i>${SN.LANGS[i].tag}</i>${esc(w.w[i])}</span>`).join("")}</div><p class="wc-d">${esc(w.d[o.to])}</p></div></div>${say}<p class="lead">${t("Say it all together!|Dites-le tous ensemble !|Dir li tou ansam!")}</p></div>`, foot: `<button class="btn" data-go="ok">${t(k < m - 1 ? NEXT : END)}</button>` }, r => { r.querySelector("#say").onclick = () => SN.speak(w.w[o.to], o.to); });
      }
      return finish({ board });
    }
  });

  /* ================= RIDDLES ================= */
  G.push({
    id: "riddles", e: "🧩", sec: "quiz", min: 2, max: 20, mins: 8, kid: true, fresh: true,
    name: "Sirandann? Sanpek!|Sirandann ? Sanpek !|Sirandann? Sanpek!", tag: "Riddles, old and new, like Granny used to tell.|Devinettes d'hier et d'aujourd'hui, comme chez Mamie.|Bann sirandann lontan ek zordi, kouma Granmama ti kontan.",
    how: [
      ["🗣️", "One person reads: \"Sirandann?\" Everyone answers: \"<b>Sanpek!</b>\"|Une personne dit : « Sirandann ? » Tout le monde répond : « <b>Sanpek !</b> »|Enn dimounn dir: \"Sirandann?\" Tou dimounn reponn: \"<b>Sanpek!</b>\""],
      ["🤔", "Read the riddle. The first to find it says the answer.|Lisez la devinette. Le premier qui trouve dit la réponse.|Lir sirandann-la. Premie ki gagne dir repons-la."],
      ["💡", "Show the answer, then tap who found it.|Montrez la réponse, puis touchez celui qui a trouvé.|Montre repons-la, apre tap lor sanla ki finn gagne."]
    ],
    ex: "\"Water standing up?\" ... Sugar cane! It's a tall plant full of sweet water. This one is a real old Mauritian riddle.|« De l'eau debout ? » ... La canne à sucre ! Une grande plante pleine d'eau sucrée. C'est une vraie devinette mauricienne.|\"Dilo dibout?\" ... Kann! Enn gran plant ki plin ar dilo dou. Sa enn vre sirandann lontan sa.",
    opts: [QN],
    async run({ o, finish }) {
      const board = new Board(), qs = Packs.draw(F.RIDDLES, o.q, "riddles");
      for (let k = 0; k < qs.length; k++) {
        const [q, a, old] = qs[k]; round(k + 1, qs.length);
        await ui.view({ body: `<div class="center"><p class="kicker">Sirandann? — Sanpek!</p><div class="big-card">${t(q)}</div>${old ? `<span class="pill">🇲🇺 ${t("Traditional riddle|Devinette traditionnelle|Sirandann lontan")}</span>` : ""}${say}</div>`, foot: `<button class="btn" data-go="ok">💡 ${t("Show the answer|Voir la réponse|Montre repons-la")}</button>` }, r => wireSay(r, q));
        SFX.reveal();
        const w = await ui.pickPlayer({ kicker: q, title: a, text: "Who found it?|Qui a trouvé ?|Kisannla finn gagne?", extra: [{ id: "x", label: "Nobody|Personne|Personn" }] });
        if (w !== "x") { board.add(w); SFX.good(); }
      }
      return finish({ board });
    }
  });

  /* ================= GUESS THE NUMBER ================= */
  G.push({
    id: "numbers", e: "🔢", sec: "quiz", min: 2, max: 12, mins: 8,
    name: "Guess the Number|Devine le nombre|Devinn nomb-la", tag: "Nobody knows exactly. The closest wins!|Personne ne sait exactement. Le plus proche gagne !|Personn pa konn exakt. Sanla ki pli pre gagne!",
    how: [
      ["❓", "Read the question. The answer is always a <b>number</b>.|Lisez la question. La réponse est toujours un <b>nombre</b>.|Lir kestion-la. Repons-la touzour enn <b>nomb</b>."],
      ["🤫", "Everyone secretly writes a guess. It's OK not to know!|Chacun écrit une réponse en secret. Ce n'est pas grave de ne pas savoir !|Sakenn ekrir enn repons an sekre. Pa grav si to pa kone!"],
      ["🎯", "The closest gets <b>2 points</b>. Exactly right: <b>3 points</b>!|Le plus proche gagne <b>2 points</b>. Exactement juste : <b>3 points</b> !|Sanla ki pli pre gagn <b>2 pwin</b>. Exakteman bon: <b>3 pwin</b>!"]
    ],
    ex: "\"How many keys on a piano?\" You say 60, Dad says 100. The answer is 88: Dad is closer!|« Combien de touches sur un piano ? » Tu dis 60, Papa dit 100. La réponse est 88 : Papa est plus proche !|\"Komie tous lor enn piano?\" To dir 60, Papa dir 100. Repons-la 88: Papa pli pre!",
    opts: [{ ...QN, min: 3, max: 15, def: 6 }],
    async run({ o, n, finish }) {
      const board = new Board(), qs = Packs.draw(F.NUMBERS, o.q, "numbers");
      for (let k = 0; k < qs.length; k++) {
        const [q, a] = qs[k], g = []; round(k + 1, qs.length);
        await ui.view({ body: `<div class="center"><div class="big-card">${t(q)}</div>${say}<p class="lead">${t("Think... then everyone writes a number in secret.|Réfléchissez... puis chacun écrit un nombre en secret.|Reflesi... apre sakenn ekrir enn nomb an sekre.")}</p></div>`, foot: `<button class="btn" data-go="ok">✍️ ${t("Write our answers|Écrire nos réponses|Ekrir nou bann repons")}</button>` }, r => wireSay(r, q));
        for (const i of all(n)) g[i] = await ui.secret(i, () => ui.ask({ kicker: nm(i), title: q, type: "number", placeholder: "123", maxlength: 9 }));
        const d = g.map(x => Math.abs(x - a)), best = Math.min(...d), snap = board.snapshot();
        d.forEach((x, i) => { if (x === best) board.add(i, x === 0 ? 3 : 2); }); SFX.reveal();
        await ui.msg({ kicker: q, title: String(a), cls: "bignum", center: false, html: `<div class="list">${all(n).sort((x, y) => d[x] - d[y]).map(i => `<div class="li ${d[i] === best ? "hl" : ""}">${nm(i)}<b>${g[i]}${d[i] === 0 ? " 🎯" : d[i] === best ? " ⭐" : ""}</b></div>`).join("")}</div>${board.html(snap)}`, btn: k < qs.length - 1 ? NEXT : END });
      }
      return finish({ board });
    }
  });

  /* ================= REAL OR MADE UP ================= */
  G.push({
    id: "madeup", e: "🎩", sec: "quiz", min: 3, max: 8, mins: 12,
    name: "Real or Made Up?|Vrai ou inventé ?|Vre ou invante?", tag: "Invent an answer so good that everyone believes it.|Invente une réponse si bonne que tout le monde y croit.|Invant enn repons telman bon ki tou dimounn krwar li.",
    how: [
      ["📖", "Read a strange <b>true fact</b> with a missing word.|Lisez une <b>chose vraie</b> et bizarre avec un mot qui manque.|Lir enn <b>zafer vre</b> ek bizar ki ena enn mo ki manke."],
      ["🎩", "Everyone secretly <b>invents</b> a word to put there.|Chacun <b>invente</b> en secret un mot à mettre.|Sakenn <b>invant</b> an sekre enn mo pou mete."],
      ["🤔", "All the answers are mixed with the real one. Everyone chooses.|Toutes les réponses sont mélangées avec la vraie. Chacun choisit.|Tou bann repons melanze ar vre-la. Sakenn swazir."],
      ["⭐", "You found the real one: <b>2 points</b>. Someone believed yours: <b>1 point</b>!|Tu trouves la vraie : <b>2 points</b>. Quelqu'un croit la tienne : <b>1 point</b> !|To trouv vre-la: <b>2 pwin</b>. Kikenn krwar pou twa: <b>1 pwin</b>!"]
    ],
    ex: "\"The national animal of Scotland is the ___\". You invent \"sheep\". The real answer is \"unicorn\"!|« L'animal national de l'Écosse est ___ ». Tu inventes « le mouton ». La vraie réponse est « la licorne » !|\"Zanimo nasional Lekos, se ___\". To invant \"mouton\". Vre repons-la \"likorn\"!",
    opts: [{ like: "rounds", def: 3, max: 8 }],
    async run({ o, n, finish }) {
      const board = new Board(), qs = Packs.draw(F.FACTS, o.rounds, "facts");
      for (let r = 0; r < qs.length; r++) {
        const [q, a] = qs[r], isReal = x => a.split("|").some(y => U.same(x, y)), fill = x => t(q).replace("___", `<u>${x}</u>`); round(r + 1, qs.length);
        const opts = [{ x: null, by: [] }];
        for (const i of all(n)) {
          const x = await ui.secret(i, () => ui.ask({ kicker: nm(i), title: t(q).replace("___", "<u>&nbsp;?&nbsp;</u>"), text: "Invent the missing word!|Invente le mot qui manque !|Invant mo ki manke-la!", maxlength: 30, check: v => isReal(v) ? "Wow, that's the real answer! Invent another one.|Incroyable, c'est la vraie réponse ! Invente autre chose.|Wow, samem vre repons-la! Invant enn lot." : "" }));
          const same = opts.find(z => z.x && U.same(z.x, x)); same ? same.by.push(i) : opts.push({ x, by: [i] });
        }
        const ord = U.shuffle(opts), lab = z => z.x == null ? t(a) : esc(z.x), vote = [];
        for (const i of all(n)) vote[i] = ord[+await ui.secret(i, () => ui.choose({ kicker: nm(i), title: t(q), text: "Which one is real?|Laquelle est la vraie ?|Kisannla vre-la?", options: ord.map((z, k) => ({ id: String(k), label: lab(z), z })).filter(z => !(z.z.by.length === 1 && z.z.by[0] === i)) }))];
        const snap = board.snapshot(); vote.forEach((z, i) => { if (z.x == null) board.add(i, 2); else z.by.forEach(j => { if (j !== i) board.add(j); }); }); SFX.reveal();
        await ui.msg({ kicker: "The truth is...|La vérité...|Laverite se...", title: fill(t(a)), center: false, html: `<div class="list">${ord.map(z => { const v = all(n).filter(i => vote[i] === z); return `<div class="li col ${z.x == null ? "hl" : ""}"><b>${z.x == null ? "✅ " : ""}${lab(z)}</b><span>${z.by.length ? t("invented by|inventé par|invante par") + " " + z.by.map(nm).join(" ") : ""} ${v.length ? "← " + v.map(nm).join(" ") : ""}</span></div>`; }).join("")}</div>${board.html(snap)}`, btn: r < qs.length - 1 ? NEXT : END });
      }
      return finish({ board });
    }
  });

  /* ================= BUZZER QUIZ ================= */
  const PC = ["#e8344e", "#1f6fd6", "#e0a100", "#1fa866"];
  G.push({
    id: "buzzer", e: "🔔", sec: "quiz", min: 2, max: 20, mins: 8,
    name: "Buzzer Quiz|Quiz buzzer|Kwiz bazer", tag: "Be the first to tap your colour!|Sois le premier à toucher ta couleur !|Tap to kouler avan lezot!",
    how: [
      ["📱", "Put the phone flat on the table. Each player or team has a <b>colour</b>.|Posez le téléphone à plat sur la table. Chaque joueur ou équipe a une <b>couleur</b>.|Poz telefonn-la lor latab. Sak zwer ouswa lekip ena enn <b>kouler</b>."],
      ["📖", "Someone reads the question out loud (or tap 🔊).|Quelqu'un lit la question à voix haute (ou touchez 🔊).|Kikenn lir kestion-la for (ouswa tap 🔊)."],
      ["🔔", "You know it? <b>Tap your colour first!</b> Then say the answer.|Tu sais ? <b>Touche ta couleur en premier !</b> Puis dis la réponse.|To kone? <b>Tap to kouler premie!</b> Apre dir repons-la."],
      ["⭐", "Right: one point. Wrong: the others can try.|Juste : un point. Faux : les autres peuvent essayer.|Bon: enn pwin. Pa bon: lezot kapav seye."]
    ],
    ex: "\"Which bird lived only in Mauritius?\" BUZZ! Blue was first: \"The dodo!\"|« Quel oiseau vivait seulement à Maurice ? » BUZZ ! Bleu est le premier : « Le dodo ! »|\"Ki zwazo ti res zis dan Moris?\" BUZZ! Ble finn tap premie: \"Dodo!\"",
    opts: [QN, { like: "level", label: "Questions|Questions|Bann kestion", def: 2 }],
    async run({ o, n, finish }) {
      let pads;
      if (n <= 4) pads = all(n).map(i => ({ label: nm(i), color: PC[i], members: [i] }));
      else pads = (await SN.makeTeams(2)).map(x => ({ label: x.label, color: x.color, members: x.members }));
      const sc = pads.map(() => 0), qs = Packs.draw(F.QUIZ.filter(q => q[2] <= o.level), o.q, "quiz");
      await ui.msg({ big: "📱", title: "Phone flat on the table!|Téléphone à plat sur la table !|Telefonn plat lor latab!", text: "One finger near your colour. Wait until the question is finished!|Un doigt près de ta couleur. Attends la fin de la question !|Enn ledwa pre ar to kouler. Atann kestion-la fini!" });
      await ui.view({ cls: "quiz", noHeader: true, body: `<div class="qz p${pads.length}" id="qz"></div>` }, (root, done) => {
        const qz = root.querySelector("#qz"); let k = 0, st = "ask", bz = -1; const out = new Set();
        const draw = () => {
          const [q, a] = qs[k];
          const mid = st === "ask" ? `<small>${k + 1} / ${qs.length}</small><p>${t(q)}</p><div class="btn-row"><button class="btn ghost" data-a="say">🔊</button><button class="btn ghost" data-a="none">${t("Nobody knows|Personne ne sait|Personn pa kone")}</button><button class="btn ghost" data-a="quit">✕</button></div>`
            : st === "buzz" ? `<small>${pads[bz].label}</small><p>${t("Say your answer!|Dis ta réponse !|Dir to repons!")}</p><div class="btn-row"><button class="btn" data-a="show">${t("Show the answer|Voir la réponse|Montre repons-la")}</button></div>`
              : `<small>${t("The answer|La réponse|Repons-la")}</small><p>${t(a)}</p><div class="btn-row">${bz >= 0 ? `<button class="btn good" data-a="yes">✅ ${t("Right|Juste|Bon")}</button><button class="btn ghost" data-a="no">❌ ${t("Wrong|Faux|Pa bon")}</button>` : `<button class="btn" data-a="next">${t(NEXT)}</button>`}</div>`;
          qz.innerHTML = pads.map((p, i) => `<button class="pad ${i === bz ? "buzz" : ""} ${out.has(i) ? "locked" : ""}" data-p="${i}" style="--pc:${p.color}"><b>${p.label}</b><span>${sc[i]}</span></button>`).join("") + `<div class="qz-mid">${mid}</div>`;
          qz.querySelectorAll("[data-p]").forEach(b => b.onpointerdown = e => { e.preventDefault(); const i = +b.dataset.p; if (st !== "ask" || out.has(i)) return; bz = i; st = "buzz"; SN.stopSpeaking(); SFX.buzz(); SN.vibrate(100); draw(); });
          qz.querySelectorAll("[data-a]").forEach(b => b.onclick = () => act(b.dataset.a));
        };
        const next = () => { out.clear(); bz = -1; st = "ask"; ++k >= qs.length ? done() : draw(); };
        const act = x => {
          if (x === "quit") return SN.getHeader().onQuit();
          if (x === "say") return SN.speak(t(qs[k][0]));
          SFX.tap();
          if (x === "none") { bz = -1; st = "show"; draw(); }
          else if (x === "show") { st = "show"; draw(); }
          else if (x === "yes") { sc[bz]++; SFX.good(); next(); }
          else if (x === "no") { SFX.bad(); next(); }
          else next();
        };
        draw();
      });
      const teams = pads.map(p => ({ ...p })); return finish({ teams, sc });
    }
  });
})();
