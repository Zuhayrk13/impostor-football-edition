/* Laugh together: opinions, drawings and dares */
(() => {
  "use strict";
  const G = window.LAKAZ_GAMES = window.LAKAZ_GAMES || [];
  const { U, t, SFX, ui, nm, wt, Packs, Board, kit } = SN;
  const F = window.FAMILY, esc = U.esc, all = n => U.range(n);
  const round = (r, m) => SN.setStatus(t("Round {r} of {n}|Manche {r} sur {n}|Tour {r} lor {n}", { r, n: m }));
  const NEXT = "Next|Suivant|Swivan", END = "See the winner|Voir le gagnant|Get gagnan";

  /* ================= WHO'S MOST LIKELY ================= */
  G.push({
    id: "likely", e: "👉", sec: "laugh", min: 3, max: 20, mins: 5, kid: true,
    name: "Who Will...?|Qui va... ?|Kisannla pou...?", tag: "Point at the right person!|Montrez du doigt la bonne personne !|Montre bon dimounn-la ar ledwa!",
    how: [
      ["📖", "Someone reads the sentence out loud: \"Who will eat the last slice of cake?\"|Quelqu'un lit la phrase à voix haute : « Qui va manger la dernière part de gâteau ? »|Kikenn lir fraz-la for: \"Kisannla pou manz dernie bout gato?\""],
      ["👉", "One, two, three: everyone points at someone.|Un, deux, trois : chacun montre quelqu'un du doigt.|Enn, de, trwa: sakenn montre enn dimounn ar so ledwa."],
      ["🏅", "The person with the most fingers wins the medal.|Celui qui a le plus de doigts gagne la médaille.|Sanla ki gagn plis ledwa gagn meday-la."],
      ["😂", "At the end, look at everyone's medals. Tell the stories!|À la fin, regardez les médailles de chacun. Racontez les histoires !|Alafin, get meday sakenn. Rakont bann zistwar!"]
    ],
    ex: "\"Who will fall asleep in front of the TV?\" Five fingers point at Grandpa. Medal!|« Qui va s'endormir devant la télé ? » Cinq doigts montrent Papi. Médaille !|\"Kisannla pou dormi devan televizion?\" Sink ledwa montre Granpapa. Meday!",
    opts: [{ id: "q", label: "Number of questions|Nombre de questions|Kantite kestion", type: "step", min: 5, max: 20, def: 10 }],
    async run({ o, finish }) {
      const qs = Packs.draw(F.LIKELY, o.q, "likely"), won = [], board = new Board();
      for (let k = 0; k < qs.length; k++) {
        SN.setStatus(`${k + 1} / ${qs.length}`);
        const p = await ui.pickPlayer({ kicker: "Who will...|Qui va...|Kisannla pou...", title: `${t(qs[k])} ?`.replace(" ?", SN.L.cur === 1 ? "\u00a0?" : "?"), text: "1, 2, 3... point! Then tap who got the most fingers.|1, 2, 3... montrez ! Puis touchez celui qui a le plus de doigts.|1, 2, 3... montre! Apre tap lor sanla ki gagn plis ledwa.", extra: [{ id: "x", label: "⏭️ Skip|⏭️ Passer|⏭️ Pase" }] });
        if (p !== "x") { won.push([p, qs[k]]); board.add(p); SFX.good(); }
      }
      return finish({ title: "Medals for everyone!|Des médailles pour tous !|Meday pou tou dimounn!", winners: won.length ? board.top() : [], losers: [], html: `<div class="list">${won.map(([p, q]) => `<div class="li col">🏅 ${nm(p)}<span>${t(q)}</span></div>`).join("")}</div>` });
    }
  });

  /* ================= WOULD YOU RATHER ================= */
  G.push({
    id: "rather", e: "⚖️", sec: "laugh", min: 2, max: 16, mins: 5, kid: true, fresh: true,
    name: "Would You Rather?|Tu préfères ?|To prefere?", tag: "Do you really know each other?|Vous vous connaissez vraiment ?|Eski zot vremem konn zot kamarad?",
    how: [
      ["🤔", "One person gets a choice between two things and answers <b>in secret</b>.|Une personne doit choisir entre deux choses et répond <b>en secret</b>.|Enn dimounn bizin swazir ant de zafer ek li reponn <b>an sekre</b>."],
      ["👍", "The others guess: thumbs <b>up</b> for the first one, <b>down</b> for the second one.|Les autres devinent : pouce <b>en haut</b> pour le premier, <b>en bas</b> pour le deuxième.|Lezot devine: lepous <b>anler</b> pou premie-la, <b>anba</b> pou deziem-la."],
      ["⭐", "Everyone who guessed right gets a point.|Ceux qui ont bien deviné gagnent un point.|Tou seki finn bien devine gagn enn pwin."]
    ],
    ex: "Grandma must choose: fly, or be invisible? Everyone thinks \"fly\"... but Grandma chose invisible!|Mamie doit choisir : voler ou être invisible ? Tout le monde pense « voler »... mais Mamie a choisi invisible !|Granmama bizin swazir: anvole ouswa vinn invizib? Tou dimounn pans \"anvole\"... me Granmama finn swazir invizib!",
    opts: [{ like: "rounds", max: 5, def: 2, label: "Turns for each person|Tours par personne|Tour pou sakenn" }],
    async run({ o, n, finish }) {
      const board = new Board(), m = o.rounds * n, st = U.rnd(n);
      for (let k = 0; k < m; k++) {
        round(k + 1, m);
        const p = (st + k) % n, [a, b] = Packs.draw(F.WYR, 1, "wyr")[0], two = [{ id: "a", emoji: "👍", label: a, cls: "tall" }, { id: "b", emoji: "👎", label: b, cls: "tall" }];
        const pick = await ui.secret(p, () => ui.choose({ kicker: nm(p), title: "Would you rather...|Tu préfères...|To prefere...", options: two }));
        await ui.msg({ kicker: t("What did {n} choose?|Qu'a choisi {n} ?|Ki {n} finn swazir?", { n: nm(p) }), html: `<div class="big-card">👍 ${t(a)}</div><div class="or">${t("or|ou|ou")}</div><div class="big-card">👎 ${t(b)}</div>`, text: "Thumbs up or down on three!|Pouce en haut ou en bas à trois !|Lepous anler ouswa anba lor trwa!", btn: "Show the answer|Voir la réponse|Montre repons-la" });
        SFX.reveal();
        const ok = await ui.pickPlayers({ kicker: `${pick === "a" ? "👍 " + t(a) : "👎 " + t(b)}`, title: "Who guessed right?|Qui a bien deviné ?|Kisannla finn bien devine?", only: all(n).filter(i => i !== p), min: 0, btn: NEXT });
        ok.forEach(i => board.add(i));
      }
      return finish({ board });
    }
  });

  /* ================= SAME ANSWER ================= */
  G.push({
    id: "same", e: "🧠", sec: "laugh", min: 3, max: 14, mins: 8,
    name: "Same Answer|Même réponse|Mem repons", tag: "Don't be original. Think like the others!|Ne sois pas original. Pense comme les autres !|Pa bizin orizinal. Pans kouma lezot!",
    how: [
      ["✍️", "Everyone secretly answers the same question.|Chacun répond en secret à la même question.|Sakenn reponn mem kestion an sekre."],
      ["🤝", "You want to write the <b>same thing as the others</b>.|Il faut écrire la <b>même chose que les autres</b>.|Bizin ekrir <b>mem zafer ki lezot</b>."],
      ["⭐", "You get one point for each person who wrote the same as you.|Tu gagnes un point pour chaque personne qui a écrit comme toi.|To gagn enn pwin pou sak dimounn ki finn ekrir parey ki twa."],
      ["🌍", "Any language works: \"banana\", \"banane\" and \"banann\" are the same!|Toutes les langues marchent : « banana », « banane » et « banann », c'est pareil !|Tou lang bon: \"banana\", \"banane\" ek \"banann\" li parey!"]
    ],
    ex: "\"Name a fruit\": four people write \"mango\", one writes \"lychee\". The mangoes get 3 points each!|« Cite un fruit » : quatre personnes écrivent « mangue », une écrit « litchi ». Les mangues gagnent 3 points chacun !|\"Dir enn fri\": kat dimounn ekrir \"mang\", enn dimounn ekrir \"letsi\". Bann mang gagn 3 pwin sakenn!",
    opts: [{ like: "rounds", def: 4 }],
    async run({ o, n, finish }) {
      const board = new Board(), qs = Packs.draw(F.SAME, o.rounds, "same");
      const canon = x => (SN.WORDS.find(w => SN.matchWord(x, w)) || { w: [x] }).w[0];
      for (let r = 0; r < qs.length; r++) {
        round(r + 1, qs.length);
        const ans = []; for (const i of all(n)) ans[i] = await ui.secret(i, () => ui.ask({ kicker: nm(i), title: qs[r], text: "What will the others write?|Que vont écrire les autres ?|Ki lezot pou ekrir?", maxlength: 24 }));
        let gr = [];
        all(n).forEach(i => { const g = gr.find(x => U.same(canon(x.a), canon(ans[i]))); g ? g.p.push(i) : gr.push({ a: ans[i], p: [i] }); });
        const show = () => `<div class="list">${gr.slice().sort((a, b) => b.p.length - a.p.length).map(x => `<div class="li ${x.p.length > 1 ? "hl" : ""}"><b>${esc(x.a)}</b><span>${x.p.map(nm).join(" ")}</span></div>`).join("")}</div>`;
        while (gr.length > 1) {
          const a = await ui.msg({ kicker: qs[r], title: "The answers|Les réponses|Bann repons", center: false, html: show(), btns: [{ id: "ok", label: "Count the points|Compter les points|Konte bann pwin" }, { id: "join", label: "🔗 Two answers are the same|🔗 Deux réponses sont pareilles|🔗 De repons parey" }] });
          if (a === "ok") break;
          const s = (await ui.multiPick({ title: "Which ones are the same?|Lesquelles sont pareilles ?|Kisannla ki parey?", options: gr.map((x, i) => ({ id: String(i), label: esc(x.a) })), min: 2 })).map(Number);
          gr = [{ a: gr[s[0]].a, p: s.flatMap(k => gr[k].p) }, ...gr.filter((_, i) => !s.includes(i))];
        }
        const snap = board.snapshot(); gr.forEach(x => x.p.forEach(i => board.add(i, x.p.length - 1))); SFX.good();
        await ui.msg({ kicker: qs[r], center: false, html: show() + board.html(snap), btn: r < qs.length - 1 ? NEXT : END });
      }
      return finish({ board });
    }
  });

  /* ================= BLIND RANKING ================= */
  G.push({
    id: "rank", e: "🙈", sec: "laugh", min: 2, max: 10, mins: 6,
    name: "Blind Ranking|Classement surprise|Klasman sirpriz", tag: "Number 1... or wait for something better?|Numéro 1... ou attendre mieux ?|Nimero 1... ouswa atann enn pli bon?",
    how: [
      ["🎁", "Five things appear <b>one by one</b>. You don't know what comes next!|Cinq choses arrivent <b>une par une</b>. Tu ne sais pas ce qui vient après !|Sink zafer vini <b>enn par enn</b>. To pa kone ki pou vini apre!"],
      ["🔢", "Put each one in a place from 1 (the best) to 5.|Donne à chacune une place de 1 (la meilleure) à 5.|Donn sakenn enn plas depi 1 (pli bon) ziska 5."],
      ["🔒", "Once it's placed, you <b>can't change</b> it!|Une fois placée, on <b>ne change plus</b> !|Kan finn plas li, to <b>pa kapav sanze</b>!"],
      ["😂", "Compare your lists and laugh at the disasters.|Comparez vos listes et riez des catastrophes.|Konpar zot lalis ek riye lor bann katastrof."]
    ],
    ex: "Best pet? First comes 🐢: you give it number 1. Then comes 🐶... too late!|Meilleur animal ? D'abord 🐢 : tu lui donnes le numéro 1. Ensuite arrive 🐶... trop tard !|Pli bon zanimo? Dabor 🐢: to donn li nimero 1. Apre 🐶 vini... tro tar!",
    async run({ n, finish }) {
      const [q, cat] = Packs.draw(F.RANK, 1, "rank")[0], items = Packs.draw(Packs.pool({ cats: [cat] }), 5, "rank-" + cat), lists = [];
      await ui.msg({ big: "🙈", title: q, text: "Everyone will rank the same 5 things, alone.|Chacun va classer les 5 mêmes choses, tout seul.|Sakenn pou klas mem 5 zafer, tousel." });
      for (const p of all(n)) lists[p] = await ui.secret(p, async () => {
        const s = Array(5).fill(null);
        for (let k = 0; k < 5; k++) {
          const at = await ui.view({ body: `<div class="stack"><p class="kicker">${t(q)}</p><div class="show pop">${SN.wordCard(items[k], { desc: false })}</div><div class="slots">${s.map((x, i) => `<button class="slot ${x ? "taken" : ""}" data-s="${i}" ${x ? "disabled" : ""}><b>${i + 1}</b><span>${x ? `${x.e} ${esc(wt(x))}` : t("Tap to put it here|Touche pour le mettre ici|Tape pou met li la")}</span></button>`).join("")}</div></div>` }, (root, done) => root.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { SFX.tap(); done(+b.dataset.s); }));
          s[at] = items[k];
        }
        await ui.msg({ kicker: nm(p), title: "Your list|Ta liste|To lalis", center: false, html: `<div class="slots">${s.map((x, i) => `<div class="slot taken"><b>${i + 1}</b><span>${x.e} ${esc(wt(x))}</span></div>`).join("")}</div>`, btn: "Done|Terminé|Fini" });
        return s;
      });
      const mean = items.map(x => [x, lists.reduce((a, l) => a + l.indexOf(x), 0)]).sort((a, b) => a[1] - b[1]);
      return finish({ title: t("The family's number 1: {x}|Le numéro 1 de la famille : {x}|Nimero 1 lafami: {x}", { x: `${mean[0][0].e} ${esc(wt(mean[0][0]))}` }), text: q, winners: [], losers: [], html: `<div class="tables">${lists.map((l, p) => `<div>${nm(p)}${l.map((x, i) => `<span>${i + 1}. ${x.e} ${esc(wt(x))}</span>`).join("")}</div>`).join("")}</div>` });
    }
  });

  /* ================= FUNNY ANSWERS ================= */
  G.push({
    id: "funny", e: "🤪", sec: "laugh", min: 3, max: 10, mins: 12,
    name: "Funny Answers|Réponses rigolotes|Repons komik", tag: "Write something silly. Who makes everyone laugh?|Écris une bêtise. Qui fait rire tout le monde ?|Ekrir enn betiz. Kisannla fer tou dimounn riye?",
    how: [
      ["✍️", "Everyone secretly finishes the same funny sentence.|Chacun complète en secret la même phrase rigolote.|Sakenn konplet mem fraz komik an sekre."],
      ["📖", "One person reads all the answers in a serious voice.|Une personne lit toutes les réponses avec une voix sérieuse.|Enn dimounn lir tou bann repons ar enn lavwa serye."],
      ["🗳️", "Vote in secret for your favourite (not yours!).|Vote en secret pour ta préférée (pas la tienne !).|Vot an sekre pou sanla ki to prefere (pa pou twa!)."],
      ["⭐", "Each vote gives one point.|Chaque vote donne un point.|Sak vot donn enn pwin."]
    ],
    ex: "\"A strange flavour of ice cream\": \"Fish and chocolate\", \"Grandpa's sock\"...|« Un parfum de glace bizarre » : « Poisson-chocolat », « Chaussette de Papi »...|\"Enn gou sorbe bizar\": \"Pwason ek sokola\", \"Soset Granpapa\"...",
    opts: [{ like: "rounds", def: 2, max: 6 }],
    async run({ o, n, finish }) {
      const board = new Board(), qs = Packs.draw(F.FUNNY, o.rounds, "funny");
      for (let r = 0; r < qs.length; r++) {
        round(r + 1, qs.length);
        const ans = []; for (const i of all(n)) ans[i] = await ui.secret(i, () => ui.ask({ kicker: nm(i), title: qs[r], placeholder: "Something funny!|Quelque chose de drôle !|Enn zafer komik!", maxlength: 70 }));
        const ord = U.shuffle(all(n));
        await ui.msg({ kicker: "Read them out loud!|Lisez à voix haute !|Lir zot for!", title: qs[r], center: false, html: `<div class="list">${ord.map((i, k) => `<div class="li say"><b class="num">${k + 1}</b><span>${esc(ans[i])}</span></div>`).join("")}</div>`, btn: "🗳️ Vote|🗳️ Voter|🗳️ Vote" });
        const got = all(n).map(() => 0);
        for (const i of all(n)) got[ord[+await ui.secret(i, () => ui.choose({ kicker: nm(i), title: "Which one is the funniest?|Laquelle est la plus drôle ?|Kisannla pli komik?", options: ord.map((p, k) => ({ id: String(k), label: esc(ans[p]), p })).filter(x => x.p !== i) }), "Your vote is secret.|Ton vote est secret.|To vot sekre.")]]++;
        const snap = board.snapshot(); got.forEach((v, i) => board.add(i, v)); SFX.fanfare();
        await ui.msg({ kicker: qs[r], center: false, html: `<div class="list">${ord.slice().sort((a, b) => got[b] - got[a]).map((i, k) => `<div class="li col ${!k && got[i] ? "hl" : ""}"><b>${esc(ans[i])}</b><span>${nm(i)} · ${"⭐".repeat(got[i]) || "0"}</span></div>`).join("")}</div>${board.html(snap)}`, btn: r < qs.length - 1 ? NEXT : END });
      }
      return finish({ board });
    }
  });

  /* ================= SOMEWHERE BETWEEN ================= */
  G.push({
    id: "dial", e: "🎚️", sec: "laugh", min: 2, max: 20, mins: 8,
    name: "Somewhere Between|Entre les deux|Ant le de", tag: "How hot is tea, exactly?|Le thé est chaud à quel point ?|Ziska ki pwin dite so?",
    how: [
      ["🎯", "One person secretly sees a target between two words, like <b>cold</b> and <b>hot</b>.|Une personne voit en secret une cible entre deux mots, comme <b>froid</b> et <b>chaud</b>.|Enn dimounn trouv an sekre enn sib ant de mo, kouma <b>fre</b> ek <b>so</b>."],
      ["🗣️", "They say <b>one thing</b> that is in the right place between the two.|Elle dit <b>une chose</b> qui est au bon endroit entre les deux.|Li dir <b>enn zafer</b> ki dan bon plas ant le de."],
      ["👆", "The family talks and slides the needle to the right place.|La famille discute et déplace l'aiguille au bon endroit.|Lafami koz ansam ek bouz zegwi-la dan bon plas."],
      ["⭐", "The closer you are, the more points: 4, 3 or 2. You all play together!|Plus vous êtes proches, plus vous gagnez de points : 4, 3 ou 2. Vous jouez tous ensemble !|Pli pre zot ete, plis pwin zot gagne: 4, 3 ouswa 2. Zot tou zwe ansam!"]
    ],
    ex: "Between COLD and HOT, the target is near hot but not at the end. Say \"tea\". For the very end, say \"the sun\"!|Entre FROID et CHAUD, la cible est près de chaud, mais pas au bout. Dis « le thé ». Tout au bout, dis « le soleil » !|Ant FRE ek SO, sib-la pre ar so me pa dan bout. Dir \"dite\". Dan bout-bout, dir \"soley\"!",
    opts: [{ like: "rounds", def: n => Math.min(8, Math.max(4, n)), max: 12 }],
    async run({ o, n, finish }) {
      let sum = 0, p = U.rnd(n); const sp = Packs.draw(F.SPECTRA, o.rounds, "dial");
      const dial = (target, needle, show) => `<div class="dial" id="dial">${show ? [[18, 2], [11, 3], [4, 4]].map(([w, k]) => `<i class="band b${k}" style="left:${target - w}%;width:${w * 2}%"></i>`).join("") : ""}${needle != null ? `<b class="needle" id="nd" style="left:${needle}%"></b>` : ""}</div>`;
      for (let r = 0; r < sp.length; r++, p = (p + 1) % n) {
        round(r + 1, sp.length);
        const [a, b] = sp[r], target = 8 + U.rnd(85), ends = () => `<div class="ends"><span>⬅️ ${t(a)}</span><span>${t(b)} ➡️</span></div>`;
        await ui.secret(p, () => ui.reveal({ kicker: nm(p), html: `<div class="wc wide"><div class="tag">${t("The target is here|La cible est ici|Sib-la isi")}</div>${ends()}${dial(target, null, true)}<p class="wc-d">${t("Think of one thing that fits here. Then say it out loud.|Trouve une chose qui va ici. Puis dis-la à voix haute.|Pans enn zafer ki al la. Apre dir li for.")}</p></div>` }));
        const v = await ui.view({ body: `<div class="stack"><p class="kicker">${t("{n} says one thing...|{n} dit une chose...|{n} dir enn zafer...", { n: nm(p) })}</p><h2 class="title">${t("Where does it go?|Où la placer ?|Kot plas li?")}</h2>${ends()}${dial(target, 50, false)}<p class="lead center-text">${t("Slide the white needle.|Déplace l'aiguille blanche.|Bouz zegwi blan-la.")}</p></div>`, foot: `<button class="btn" id="lock">🔒 ${t("Here!|Ici !|La mem!")}</button>` }, (root, done) => {
          const d = root.querySelector("#dial"), nd = root.querySelector("#nd"); let val = 50, on = false;
          const set = e => { const q = d.getBoundingClientRect(); val = U.clamp(Math.round((e.clientX - q.left) / q.width * 100), 0, 100); nd.style.left = val + "%"; };
          d.onpointerdown = e => { on = true; try { d.setPointerCapture(e.pointerId); } catch {} set(e); }; d.onpointermove = e => { if (on) set(e); }; d.onpointerup = d.onpointercancel = () => { on = false; };
          root.querySelector("#lock").onclick = () => { SFX.tap(); done(val); };
        });
        const g = Math.abs(target - v), pts = g <= 4 ? 4 : g <= 11 ? 3 : g <= 18 ? 2 : 0; sum += pts; pts ? SFX.good() : SFX.bad();
        await ui.msg({ big: ["🙈", "", "🙂", "😃", "🤩"][pts], title: t("{n} points|{n} points|{n} pwin", { n: pts }), html: ends() + dial(target, v, true), text: t("Total: {n}|Total : {n}|Total: {n}", { n: sum }), btn: NEXT });
      }
      return finish({ title: t("Family score: {a} out of {b}|Score de la famille : {a} sur {b}|Skor lafami: {a} lor {b}", { a: sum, b: sp.length * 4 }) });
    }
  });

  /* ================= MARKET DAY ================= */
  G.push({
    id: "market", e: "🧺", sec: "laugh", min: 3, max: 8, mins: 15,
    name: "Market Day|Jour de bazar|Zour bazar", tag: "Rs 100 to make the best meal!|100 roupies pour le meilleur repas !|Rs 100 pou fer pli bon repa!",
    how: [
      ["💰", "Everyone gets <b>100 rupees</b> to buy 3 things to eat.|Chacun reçoit <b>100 roupies</b> pour acheter 3 choses à manger.|Sakenn gagn <b>100 roupi</b> pou aste 3 zafer pou manze."],
      ["🤫", "Something is for sale. Everyone <b>secretly writes a price</b>. Not interested? Write 0.|Un aliment est à vendre. Chacun <b>écrit un prix en secret</b>. Pas intéressé ? Écris 0.|Enn manze pou vann. Sakenn <b>ekrir enn pri an sekre</b>. Pa interese? Ekrir 0."],
      ["🔨", "The highest price buys it and pays. The others keep their money.|Le prix le plus haut l'achète et paie. Les autres gardent leur argent.|Pli gran pri aste li ek peye. Lezot gard zot larzan."],
      ["🍽️", "At the end, describe your meal! Everyone votes for the best one.|À la fin, décris ton repas ! Tout le monde vote pour le meilleur.|Alafin, dekrir to repa! Tou dimounn vot pou pli bon-la."]
    ],
    ex: "Mango for sale! You write 20, your sister writes 35. She gets the mango and has 65 left.|Mangue à vendre ! Tu écris 20, ta sœur écrit 35. Elle gagne la mangue et il lui reste 65.|Mang pou vann! To ekrir 20, to ser ekrir 35. Li gagn mang-la ek li res ar 65.",
    async run({ n, finish }) {
      const money = all(n).map(() => 100), bag = all(n).map(() => []), full = i => bag[i].length >= 3, lots = Packs.draw(Packs.pool({ cats: ["food"] }), Math.min(48, n * 5), "market"); let k = 0;
      const table = () => `<div class="list">${all(n).map(i => `<div class="li"><span>${nm(i)}</span><span>${bag[i].map(x => x.e).join(" ") || "🧺"} <b>Rs ${money[i]}</b></span></div>`).join("")}</div>`;
      while (k < lots.length) {
        const who = all(n).filter(i => !full(i) && money[i] > 0); if (!who.length) break;
        const w = lots[k++], bids = {};
        SN.setStatus("");
        await ui.msg({ kicker: "For sale!|À vendre !|Pou vann!", center: false, html: `<div class="show">${SN.wordCard(w)}</div>${table()}`, btn: "Write the prices|Écrire les prix|Ekrir bann pri" });
        for (const i of who) bids[i] = Math.round(await ui.secret(i, () => ui.ask({ kicker: `${nm(i)} · Rs ${money[i]}`, title: t("How much for {x}?|Combien pour {x} ?|Komie pou {x}?", { x: `${w.e} ${esc(wt(w))}` }), text: "0 = no, thank you|0 = non merci|0 = non mersi", type: "number", min: 0, max: money[i], placeholder: "0" })));
        const top = Math.max(...Object.values(bids));
        if (top <= 0) { await ui.msg({ big: "🤷", title: "Nobody wants it!|Personne n'en veut !|Personn pa le li!", btn: NEXT }); continue; }
        const ties = who.filter(i => bids[i] === top), p = U.pick(ties); money[p] -= top; bag[p].push(w); SFX.good();
        await ui.msg({ big: w.e, title: t("Sold to {n} for Rs {x}!|Vendu à {n} pour {x} roupies !|Finn vann ar {n} pou Rs {x}!", { n: nm(p), x: top }), text: ties.length > 1 ? "Same price! The phone chose.|Même prix ! Le téléphone a choisi.|Mem pri! Telefonn-la finn swazir." : "", center: false, html: table(), btn: NEXT });
      }
      await ui.msg({ big: "🍽️", title: "Present your meal!|Présentez votre repas !|Prezant zot repa!", text: "One by one, make everyone hungry.|Chacun son tour, donnez faim à tout le monde.|Sakenn so tour, fer tou dimounn gagn fin.", center: false, html: table(), btn: "🗳️ Vote|🗳️ Voter|🗳️ Vote" });
      const v = await ui.secretVote({ voters: all(n), title: "Which meal is the best?|Quel est le meilleur repas ?|Ki repa pli bon?" }), board = new Board(); v.forEach((x, i) => board.add(i, x));
      return finish({ board, html: table() });
    }
  });

  /* ================= DRAW AND PASS ================= */
  G.push({
    id: "relay", e: "🖍️", sec: "laugh", min: 3, max: 12, mins: 10,
    name: "Draw and Pass|Dessine et passe|Desine ek pase", tag: "It starts with a cat. It ends with a... spaceship?|Ça commence par un chat. Ça finit par... une fusée ?|Li koumans ar enn sat. Li fini ar... enn fize?",
    how: [
      ["🖍️", "The first person draws a funny sentence.|La première personne dessine une phrase rigolote.|Premie dimounn-la desinn enn fraz komik."],
      ["🤔", "The next person sees only the <b>drawing</b> and writes what it is.|La suivante voit seulement le <b>dessin</b> et écrit ce que c'est.|Prosin-la trouv zis <b>desin-la</b> ek ekrir ki sa ete."],
      ["🔁", "The next one sees only the <b>words</b> and draws them. And so on!|La suivante voit seulement la <b>phrase</b> et la dessine. Et ainsi de suite !|Lot-la trouv zis <b>bann mo</b> ek desinn zot. Ek kontinie koumsa!"],
      ["😂", "At the end, look at everything from the beginning!|À la fin, regardez tout depuis le début !|Alafin, get tou depi koumansman!"]
    ],
    ex: "\"A cow on the Moon\" ➡️ 🖍️ ➡️ \"A dog on a pizza\" ➡️ 🖍️ ➡️ ...|« Une vache sur la Lune » ➡️ 🖍️ ➡️ « Un chien sur une pizza » ➡️ 🖍️ ➡️ ...|\"Enn vas lor lalinn\" ➡️ 🖍️ ➡️ \"Enn lisien lor enn pizza\" ➡️ 🖍️ ➡️ ...",
    opts: [{ id: "secs", label: "Time to draw|Temps pour dessiner|Letan pou desine", type: "step", min: 30, max: 120, step: 15, def: 60, unit: " s" }],
    async run({ o, n, finish }) {
      const C = ["#17323a", "#e8344e", "#1f6fd6", "#1fa866", "#ffc21a", "#e85d1c", "#8b3fd1", "#7a4a21"], start = Packs.draw(F.SCENES, 1, "scenes")[0], steps = [], st = U.rnd(n);
      for (let k = 0; k < n; k++) {
        const p = (st + k) % n, prev = steps[k - 1]; SN.setStatus(`${k + 1} / ${n}`);
        steps.push(await ui.secret(p, async () => k % 2 === 0
          ? { p, s: await ui.view({ cls: "drawing", body: `<p class="kicker">${t("Draw this|Dessine ça|Desinn sa")} · <span id="cl">${o.secs}</span> s</p><h2 class="title sm">${k ? esc(prev.x) : t(start)}</h2><canvas class="canvas" id="cv"></canvas><div class="palette">${C.map((c, i) => `<button class="sw ${i ? "" : "on"}" data-c="${c}" style="background:${c}" aria-label="${i + 1}"></button>`).join("")}<button class="sw tool" id="un" aria-label="${t("Undo|Annuler|Efase")}">↩️</button></div>`, foot: `<button class="btn" id="ok">${t("Finished!|Terminé !|Fini!")}</button>` }, (root, done) => {
            const pad = kit.pad(root.querySelector("#cv"), { color: C[0] });
            root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { pad.setColor(b.dataset.c); root.querySelectorAll("[data-c]").forEach(x => x.classList.toggle("on", x === b)); });
            root.querySelector("#un").onclick = () => pad.undo();
            ui.timer(o.secs, { onTick: l => { root.querySelector("#cl").textContent = Math.ceil(l); }, onEnd: () => done(pad.strokes.slice()) }); root.querySelector("#ok").onclick = () => done(pad.strokes.slice());
          }) }
          : { p, x: await ui.view({ body: `<div class="stack"><h2 class="title">${t("What is this?|Qu'est-ce que c'est ?|Ki sa ete?")}</h2><canvas class="canvas" id="cv"></canvas><input class="field" id="f" maxlength="50" autocomplete="off" placeholder="${t("Write what you see|Écris ce que tu vois|Ekrir seki to trouve")}"><p class="err" id="err"></p></div>`, foot: `<button class="btn" id="ok">OK</button>` }, (root, done) => {
            kit.paint(root.querySelector("#cv"), prev.s); const f = root.querySelector("#f"), go = () => { if (f.value.trim()) done(f.value.trim()); else root.querySelector("#err").textContent = t("Write something first|Écris d'abord quelque chose|Ekrir kitsoz avan"); };
            root.querySelector("#ok").onclick = go; f.onkeydown = e => { if (e.key === "Enter") go(); };
          }) }));
      }
      await ui.view({ body: `<div class="stack"><h2 class="title">${t("What happened?!|Que s'est-il passé ?!|Ki finn arive?!")}</h2><div class="card"><small>${t("It started with|Au début|Okoumansman")}</small><b>${t(start)}</b></div>${steps.map((s, k) => `<div class="card"><small>${nm(s.p)}</small>${s.s ? `<canvas class="canvas" data-k="${k}"></canvas>` : `<b>${esc(s.x)}</b>`}</div>`).join("")}</div>`, foot: `<button class="btn" data-go="ok">😂 ${t("Finish|Terminer|Fini")}</button>` }, root => root.querySelectorAll("[data-k]").forEach(c => kit.paint(c, steps[+c.dataset.k].s)));
      return finish({ title: "What artists!|Quels artistes !|Ki bann artis!" });
    }
  });

  /* ================= FUN DARES ================= */
  G.push({
    id: "dares", e: "🃏", sec: "laugh", min: 2, max: 20, mins: 5, kid: true,
    name: "Fun Dares|Gages rigolos|Gaz komik", tag: "Walk like a penguin. Yes, now!|Marche comme un pingouin. Oui, maintenant !|Mars kouma enn pingwin. Wi, aster mem!",
    how: [
      ["🃏", "Tap the card. The phone chooses a person and a dare.|Touche la carte. Le téléphone choisit une personne et un gage.|Tap lor kart-la. Telefonn-la swazir enn dimounn ek enn gaz."],
      ["🎭", "Do the dare in front of the family. Everyone claps!|Fais le gage devant la famille. Tout le monde applaudit !|Fer gaz-la devan lafami. Tou dimounn bat lame!"],
      ["🔄", "Don't want to? No problem, take another card.|Tu ne veux pas ? Pas de problème, prends une autre carte.|To pa le? Pena problem, pran enn lot kart."]
    ],
    ex: "\"Sing a song with your mouth closed\" ... and everybody has to guess it!|« Chante une chanson la bouche fermée » ... et tout le monde doit deviner !|\"Sant enn sante labous ferme\" ... ek tou dimounn bizin devine!",
    async run({ n }) {
      let last = -1;
      for (;;) {
        const r = await ui.view({ body: `<div class="center"><button class="deck" data-go="draw"><span>🎭</span><b>${t("Tap the card|Touche la carte|Tap lor kart-la")}</b></button></div>`, foot: `<button class="btn ghost" data-go="hub">🏠 ${t("Other games|Autres jeux|Lot zwe")}</button>` });
        if (r !== "draw") return r;
        const p = U.pick(all(n).filter(i => i !== last)); last = p;
        for (;;) {
          SFX.reveal();
          const a = await ui.msg({ kicker: "A dare for|Un gage pour|Enn gaz pou", title: nm(p), html: `<div class="big-card pop">${t(Packs.draw(F.DARES, 1, "dares")[0])}</div>`, btns: [{ id: "ok", label: "👏 Done!|👏 Fait !|👏 Fini!" }, { id: "x", label: "🔄 Another one|🔄 Un autre|🔄 Enn lot" }] });
          if (a === "ok") { SN.confetti(24); break; }
        }
      }
    }
  });
})();
