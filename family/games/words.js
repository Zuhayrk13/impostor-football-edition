/* Words: say it, mime it, guess it */
(() => {
  "use strict";
  const G = window.LAKAZ_GAMES = window.LAKAZ_GAMES || [];
  const { U, t, SFX, ui, nm, wordCard, wt, Packs, Board, kit } = SN;
  const F = window.FAMILY, esc = U.esc, all = n => U.range(n);
  const NEXT = "Next|Suivant|Swivan";
  const GOT = { id: "got", label: "✅ Found!|✅ Trouvé !|✅ Finn gagne!", kind: "good" }, SKIP = { id: "skip", label: "⏭️ Next word|⏭️ Mot suivant|⏭️ Lot mo", kind: "ghost" };

  /* one player performs, everybody else guesses; every player gets `rounds` turns */
  async function solo({ o, n, finish }, { deck, render, intro, sub, tilt = false, buttons = [SKIP, GOT] }) {
    const board = new Board(), st = U.rnd(n);
    for (let x = 0; x < o.rounds * n; x++) {
      const p = (st + x) % n;
      SN.setStatus(t("Turn {a} of {b}|Tour {a} sur {b}|Tour {a} lor {b}", { a: x + 1, b: o.rounds * n }));
      await ui.msg({ big: `<div class="avatar xl">${SN.players()[p].a}</div>`, title: t(intro, { n: nm(p) }), text: sub, btn: "Ready|Prêt|Pare" });
      if (tilt) await kit.motionPermission();
      await ui.ready();
      const { log } = await kit.timedCards({ kicker: nm(p), seconds: o.secs, next: deck, render, buttons, tilt });
      const got = log.filter(z => z.id === "got").length, snap = board.snapshot(); board.add(p, got);
      await ui.msg({ kicker: nm(p), title: t("{n} found!|{n} trouvés !|Finn gagn {n}!", { n: got }), center: false, html: `<div class="list">${log.map(z => `<div class="li"><span>${z.card.w ? `${z.card.e} ${esc(wt(z.card))}` : t(z.card)}</span><b>${z.id === "got" ? "✅" : "⏭️"}</b></div>`).join("")}</div>${board.html(snap)}`, btn: x < o.rounds * n - 1 ? "Next player|Joueur suivant|Prosin zwer" : "See the winner|Voir le gagnant|Get gagnan" });
    }
    return finish({ board });
  }
  const big = w => `<div class="tc-e">${w.e}</div><div class="card-target">${esc(wt(w))}</div>${SN.otherHTML(w)}`;
  const withDesc = w => big(w) + `<p class="wc-d">${esc(t(w.d))}</p>`;
  const T = { rounds: { like: "rounds", max: 4, def: 1, label: "Turns for each person|Tours par personne|Tour pou sakenn" } };

  /* ================= ON MY FOREHEAD ================= */
  G.push({
    id: "forehead", e: "🤔", sec: "words", min: 2, max: 20, mins: 8, kid: true,
    name: "On My Forehead|Sur mon front|Lor mo fron", tag: "Everyone sees the word except you!|Tout le monde voit le mot sauf toi !|Tou dimounn trouv mo-la exsepte twa!",
    how: [
      ["📱", "Hold the phone on your forehead, with the screen facing the family.|Tiens le téléphone sur ton front, l'écran vers la famille.|Tini telefonn-la lor to fron, lekran get lafami."],
      ["🗣️", "The others help you: they explain, mime or make noises. They can't say the word!|Les autres t'aident : ils expliquent, miment ou font des bruits. Ils ne disent pas le mot !|Lezot ed twa: zot esplike, zot mime ouswa zot fer tapaz. Zot pa gagn drwa dir mo-la!"],
      ["👇", "Found it? Tip the phone <b>down</b>, or someone taps ✅.|Trouvé ? Penche le téléphone vers le <b>bas</b>, ou quelqu'un touche ✅.|Finn gagne? Pans telefonn-la <b>anba</b>, ouswa kikenn tap ✅."],
      ["👆", "Too hard? Tip it <b>up</b>, or tap ⏭️.|Trop dur ? Penche-le vers le <b>haut</b>, ou touche ⏭️.|Tro difisil? Pans li <b>anler</b>, ouswa tap ⏭️."]
    ],
    ex: "The screen says 🐘 ELEPHANT. The family says \"big, grey, long nose!\" and does the trunk with an arm.|L'écran dit 🐘 ÉLÉPHANT. La famille dit « gros, gris, long nez ! » et fait la trompe avec le bras.|Lekran-la dir 🐘 LELEFAN. Lafami dir \"gro, gri, long nene!\" ek fer enn tronp ar lebra.",
    opts: [{ like: "level", def: 1 }, { ...T.rounds }, "secs", { id: "tilt", label: "Tip the phone to answer|Pencher le téléphone|Pans telefonn-la pou reponn", type: "toggle", def: true }],
    run: c => solo(c, { deck: Packs.pile(Packs.pool({ level: c.o.level }), "forehead"), render: big, tilt: c.o.tilt, intro: "{n}, put the phone on your forehead!|{n}, mets le téléphone sur ton front !|{n}, met telefonn-la lor to fron!", sub: "Screen towards the family. Tap \"Ready\", then lift it.|L'écran vers la famille. Touche « Prêt », puis lève-le.|Lekran ver lafami. Tap \"Pare\", apre lev li." })
  });

  /* ================= MIME ================= */
  G.push({
    id: "mime", e: "🎭", sec: "words", min: 3, max: 20, mins: 8, kid: true,
    name: "Mime It!|Mime !|Mim li!", tag: "No talking, only your body!|Sans parler, juste avec le corps !|San koze, zis ar to lekor!",
    how: [
      ["🤐", "Take the phone. Read the card but <b>don't say anything</b>.|Prends le téléphone. Lis la carte mais <b>ne dis rien</b>.|Pran telefonn-la. Lir kart-la me <b>pa dir nanye</b>."],
      ["🕺", "Act it out with your hands, face and body.|Mime avec les mains, le visage et le corps.|Mim li ar to lame, to figir ek to lekor."],
      ["🙋", "The family shouts out answers. Found? Tap ✅.|La famille crie des réponses. Trouvé ? Touche ✅.|Lafami kriy bann repons. Finn gagne? Tap ✅."],
      ["⏱️", "Find as many as you can before the time runs out!|Trouvez-en le plus possible avant la fin du temps !|Trouv plis ki zot kapav avan letan fini!"]
    ],
    ex: "The card says 🎣 FISHING. Hold a rod, wait, then pull hard!|La carte dit 🎣 PÊCHER. Tiens une canne, attends, puis tire fort !|Kart-la dir 🎣 LAPES. Tini enn gol, atann, apre ris for!",
    opts: [{ ...T.rounds }, "secs"],
    run: c => solo(c, { deck: ((a, b) => () => (U.rnd(2) ? a : b)())(Packs.pile(Packs.pool({ cats: ["actions"] }), "mime"), Packs.pile(Packs.pool({ level: 1, cats: ["animals", "jobs", "sports", "fun", "transport"] }), "mime2")), render: withDesc, intro: "{n} is the actor|{n} fait le mime|{n} pou mime", sub: "Only the actor looks at the screen. No sounds!|Seul le mime regarde l'écran. Aucun bruit !|Zis sanla ki mime get lekran-la. San tapaz!" })
  });

  /* ================= HUM ================= */
  G.push({
    id: "hum", e: "🎶", sec: "words", min: 3, max: 20, mins: 8,
    name: "Hum the Song|Fredonne !|Fredonn!", tag: "Mmm mm mmm mmm... what is it?|Mmm mm mmm mmm... c'est quoi ?|Mmm mm mmm mmm... ki sante sa?",
    how: [
      ["📱", "Take the phone and read the name of the song, alone.|Prends le téléphone et lis le nom de la chanson, tout seul.|Pran telefonn-la ek lir nom sante-la, tousel."],
      ["🎵", "Hum the song with your mouth closed. <b>No words!</b>|Fredonne la chanson la bouche fermée. <b>Pas de paroles !</b>|Fredonn sante-la labous ferme. <b>Pena parol!</b>"],
      ["🙋", "The family guesses. Found? Tap ✅. Don't know it? Tap ⏭️.|La famille devine. Trouvé ? Touche ✅. Tu ne la connais pas ? Touche ⏭️.|Lafami devine. Finn gagne? Tap ✅. To pa konn li? Tap ⏭️."]
    ],
    ex: "The card says \"Happy Birthday\". Hum: mm mm mmm mm mmm mmm!|La carte dit « Joyeux anniversaire ». Fredonne : mm mm mmm mm mmm mmm !|Kart-la dir \"Zwaye laniverser\". Fredonn: mm mm mmm mm mmm mmm!",
    opts: [{ ...T.rounds }, "secs"],
    run: c => solo(c, { deck: Packs.pile(F.SONGS, "songs"), render: s => `<div class="tc-e">🎵</div><div class="card-target">${t(s)}</div>`, intro: "{n} hums|{n} fredonne|{n} fredonne", sub: "Only the singer looks at the screen.|Seul le chanteur regarde l'écran.|Zis santer-la get lekran-la." })
  });

  /* ================= DON'T SAY IT ================= */
  G.push({
    id: "taboo", e: "🙊", sec: "words", min: 4, max: 20, mins: 12,
    name: "Don't Say It!|Ne le dis pas !|Pa dir li!", tag: "Explain the word without the forbidden words.|Fais deviner sans les mots interdits.|Fer devine san bann mo interdi.",
    how: [
      ["👥", "Make two teams. The phone does it for you.|Faites deux équipes. Le téléphone s'en occupe.|Fer de lekip. Telefonn-la fer li pou zot."],
      ["🗣️", "Make your team guess the big word by talking.|Fais deviner le grand mot à ton équipe en parlant.|Koze pou ki to lekip devinn gran mo-la."],
      ["🚫", "You can't say the big word, or the three <b>forbidden words</b> below it.|Tu ne peux pas dire le grand mot, ni les trois <b>mots interdits</b>.|To pa gagn drwa dir gran mo-la, ni bann trwa <b>mo interdi</b>."],
      ["👀", "Someone from the other team watches the screen. Forbidden word said? Tap 🚫, no point!|Quelqu'un de l'autre équipe surveille l'écran. Mot interdit ? Touche 🚫, pas de point !|Kikenn dan lot lekip-la vey lekran-la. Mo interdi? Tap 🚫, pena pwin!"]
    ],
    ex: "The word is BEACH. You can't say sand, sea or swim. You can say: \"On Sunday we go there with a picnic!\"|Le mot est PLAGE. Tu ne peux pas dire sable, mer ou nager. Tu peux dire : « Le dimanche on y va avec un pique-nique ! »|Mo-la li LAPLAZ. To pa kapav dir disab, lamer ouswa naze. To kapav dir: \"Dimans nou al laba ar enn piknik!\"",
    opts: ["turns", "secs"],
    run: c => SN.teamCards(c, { deck: Packs.pile(F.TABOO, "taboo"), intro: "{n} explains the words|{n} fait deviner|{n} fer devine", buttons: [{ id: "foul", label: "🚫", kind: "bad" }, { ...SKIP, label: "⏭️" }, GOT],
      render: x => `<div class="tc-e">${x[0]}</div><div class="card-target">${t(x[1])}</div><div class="banned">${t(x[2]).split(", ").map(b => `<span>🚫 ${b}</span>`).join("")}</div>` })
  });

  /* ================= THREE WAYS ================= */
  G.push({
    id: "three", e: "3️⃣", sec: "words", min: 4, max: 20, mins: 20,
    name: "Three Ways|Trois façons|Trwa fason", tag: "The same words, three times, harder and harder!|Les mêmes mots, trois fois, de plus en plus dur !|Mem bann mo, trwa fwa, pli an pli difisil!",
    how: [
      ["👥", "Make two teams. Everyone will play with the <b>same words</b> in three rounds.|Faites deux équipes. On joue avec les <b>mêmes mots</b> pendant trois manches.|Fer de lekip. Nou zwe ar <b>mem bann mo</b> pandan trwa tour."],
      ["🗣️", "Round 1: <b>explain</b> the word, say anything you want (not the word!).|Manche 1 : <b>explique</b> le mot, dis tout ce que tu veux (sauf le mot !).|Tour 1: <b>esplik</b> mo-la, dir seki to anvi (pa mo-la!)."],
      ["☝️", "Round 2: say <b>only one word</b>.|Manche 2 : dis <b>un seul mot</b>.|Tour 2: dir <b>enn sel mo</b>."],
      ["🎭", "Round 3: <b>mime</b>, without talking.|Manche 3 : <b>mime</b>, sans parler.|Tour 3: <b>mime</b>, san koze."],
      ["🧠", "Listen well! The same words come back.|Écoutez bien ! Les mêmes mots reviennent.|Ekout bien! Mem bann mo-la pou retourne."]
    ],
    ex: "PENGUIN. Round 1: \"a bird that lives on the ice\". Round 2: \"ice\". Round 3: walk like a penguin!|PINGOUIN. Manche 1 : « un oiseau qui vit sur la glace ». Manche 2 : « glace ». Manche 3 : marche comme un pingouin !|PINGWIN. Tour 1: \"enn zwazo ki res lor laglas\". Tour 2: \"laglas\". Tour 3: mars kouma enn pingwin!",
    opts: ["level", { id: "cards", label: "Number of words|Nombre de mots|Kantite mo", type: "step", min: 10, max: 50, step: 5, def: 20 }, { like: "secs", def: 45 }],
    async run({ o, finish }) {
      const teams = await SN.makeTeams(2), sc = [0, 0], ptr = [0, 0], deck = Packs.draw(Packs.pool({ level: o.level }), o.cards, "three"); let x = U.rnd(2);
      const PH = [["🗣️", "Explain!|Explique !|Esplike!", "Say anything except the word.|Dis tout sauf le mot.|Dir tou exsepte mo-la."], ["☝️", "Only ONE word!|UN SEUL mot !|ENN SEL mo!", "Choose your word well.|Choisis bien ton mot.|Swazir to mo bien."], ["🎭", "Mime!|Mime !|Mime!", "No talking, no noise.|Sans parler, sans bruit.|San koze, san tapaz."]];
      for (let ph = 0; ph < 3; ph++) {
        const pile = U.shuffle(deck);
        SN.setStatus(t("Round {r} of {n}|Manche {r} sur {n}|Tour {r} lor {n}", { r: ph + 1, n: 3 }));
        await ui.msg({ big: PH[ph][0], kicker: t("Round {r}|Manche {r}|Tour {r}", { r: ph + 1 }), title: PH[ph][1], text: PH[ph][2], html: kit.teamStrip(teams, sc) });
        while (pile.length) {
          const m = teams[x].members, p = m[ptr[x]++ % m.length];
          await ui.msg({ kicker: teams[x].label, title: nm(p), text: PH[ph][1], html: `<p class="lead">${t("{n} words left|Encore {n} mots|Ankor {n} mo", { n: pile.length })}</p>`, btn: "Ready|Prêt|Pare" });
          await ui.ready();
          const { log } = await kit.timedCards({ kicker: PH[ph][0] + " " + teams[x].label, seconds: o.secs, render: ph ? big : withDesc, buttons: [SKIP, GOT], next: a => { if (a === "got") pile.shift(); else if (a === "skip") pile.push(pile.shift()); return pile[0] || null; } });
          const got = log.filter(z => z.id === "got").length; sc[x] += got;
          await ui.msg({ kicker: teams[x].label, title: t("{n} found!|{n} trouvés !|Finn gagn {n}!", { n: got }), html: kit.teamStrip(teams, sc), btn: NEXT });
          x = 1 - x;
        }
      }
      return finish({ teams, sc });
    }
  });

  /* ================= ONE-WORD CLUES ================= */
  G.push({
    id: "echo", e: "✍️", sec: "words", min: 3, max: 10, mins: 12,
    name: "One-Word Clues|Un mot pour aider|Enn mo pou ede", tag: "Help together, but don't write the same thing!|Aidez ensemble, sans écrire la même chose !|Ed ansam, me pa ekrir mem zafer!",
    how: [
      ["🙈", "One person guesses. They don't look at the screen.|Une personne devine. Elle ne regarde pas l'écran.|Enn dimounn devine. Li pa get lekran-la."],
      ["✍️", "The others see the word and each secretly write <b>one word</b> to help.|Les autres voient le mot et écrivent chacun en secret <b>un mot</b> pour aider.|Lezot trouv mo-la ek sakenn ekrir <b>enn mo</b> an sekre pou ede."],
      ["❌", "Two people wrote the same word? It <b>disappears</b>!|Deux personnes ont écrit le même mot ? Il <b>disparaît</b> !|De dimounn finn ekrir mem mo? Li <b>disparet</b>!"],
      ["💡", "The guesser reads the words that are left and gives one answer.|Celui qui devine lit les mots qui restent et donne une réponse.|Sanla ki devine lir bann mo ki reste ek donn enn repons."],
      ["🤝", "You all play together: try to get the best family score!|Vous jouez tous ensemble : visez le meilleur score en famille !|Zot tou zwe ansam: sey gagn pli bon skor an fami!"]
    ],
    ex: "The word is SUN. Two people write \"hot\": it disappears. \"Summer\" and \"yellow\" stay.|Le mot est SOLEIL. Deux personnes écrivent « chaud » : il disparaît. « Été » et « jaune » restent.|Mo-la li SOLEY. De dimounn ekrir \"so\": li disparet. \"Lete\" ek \"zonn\" reste.",
    opts: ["level", { id: "cards", label: "Number of words|Nombre de mots|Kantite mo", type: "step", min: 3, max: 15, def: 6 }],
    async run({ o, n, finish }) {
      const deck = Packs.draw(Packs.pool({ level: o.level }), o.cards, "echo"); let score = 0, g = U.rnd(n);
      for (let k = 0; k < deck.length; k++, g = (g + 1) % n) {
        const w = deck[k], clues = [];
        SN.setStatus(t("Word {a} of {b}|Mot {a} sur {b}|Mo {a} lor {b}", { a: k + 1, b: deck.length }));
        await ui.msg({ big: "🙈", title: t("{n} will guess|{n} va deviner|{n} pou devine", { n: nm(g) }), text: "Close your eyes or turn around!|Ferme les yeux ou tourne-toi !|Ferm to lizie ouswa vir to ledo!" });
        const each = n === 3 ? 2 : 1;
        for (const i of all(n)) if (i !== g) await ui.secret(i, async () => {
          for (let c = 0; c < each; c++) clues.push(await ui.ask({ kicker: nm(i), title: each > 1 ? t("Clue {a} of {b}|Indice {a} sur {b}|Indis {a} lor {b}", { a: c + 1, b: each }) : "One word to help|Un mot pour aider|Enn mo pou ede", html: `<div class="show">${wordCard(w)}</div>`, maxlength: 20, placeholder: "One word|Un mot|Enn mo", check: v => /\s/.test(v) ? "Only one word!|Un seul mot !|Enn sel mo!" : SN.matchWord(v, w) ? "That is the word itself!|C'est le mot lui-même !|Samem mo-la!" : "" }));
        }, t("{n} must not look!|{n} ne doit pas regarder !|{n} pa bizin gete!", { n: nm(g) }));
        const keep = clues.filter((c, i) => !clues.some((d, j) => j !== i && U.same(c, d)));
        await ui.msg({ kicker: nm(g), title: "What is the word?|Quel est le mot ?|Ki mo sa ete?", html: keep.length ? `<div class="cloud">${U.shuffle(keep).map(c => `<span>${esc(c)}</span>`).join("")}</div>` : `<p class="lead">${t("All the clues were the same! 😅 Try anyway.|Tous les indices étaient pareils ! 😅 Essaie quand même.|Tou bann indis ti parey! 😅 Sey kanmem.")}</p>`, text: clues.length > keep.length ? t("{n} clue(s) disappeared.|{n} indice(s) ont disparu.|{n} indis finn disparet.", { n: clues.length - keep.length }) : "", btn: "👀 I said my answer|👀 J'ai donné ma réponse|👀 Mo finn donn mo repons" });
        const ok = await ui.choose({ title: "Was the guess right?|La réponse était-elle bonne ?|Eski repons-la ti bon?", html: `<div class="show">${wordCard(w)}</div>`, cols: 2, options: [{ id: "y", label: "✅ Yes|✅ Oui|✅ Wi" }, { id: "n", label: "❌ No|❌ Non|❌ Non" }] });
        if (ok === "y") { score++; SFX.good(); } else SFX.bad();
        SN.setStatus("");
        await ui.msg({ big: ok === "y" ? "🎉" : "💪", title: t("{a} out of {b}|{a} sur {b}|{a} lor {b}", { a: score, b: k + 1 }), btn: NEXT });
      }
      const pc = score / deck.length;
      return finish({ title: t("Family score: {a} out of {b}|Score de la famille : {a} sur {b}|Skor lafami: {a} lor {b}", { a: score, b: deck.length }), text: pc === 1 ? "Perfect! You think alike! 🤩|Parfait ! Vous pensez pareil ! 🤩|Parfe! Zot pans parey! 🤩" : pc >= .6 ? "What a great team!|Quelle belle équipe !|Ki zoli lekip!" : "Good try! Play again to do better.|Bien essayé ! Rejouez pour faire mieux.|Bien seye! Zwe ankor pou fer pli bien." });
    }
  });

  /* ================= TREASURE WORDS ================= */
  G.push({
    id: "treasure", e: "🗺️", sec: "words", min: 4, max: 14, mins: 15,
    name: "Treasure Words|Les mots trésor|Mo trezor", tag: "One clue to find many words.|Un indice pour trouver plusieurs mots.|Enn indis pou trouv plizir mo.",
    how: [
      ["👥", "Two teams, each with a <b>captain</b>. The screen is full of words.|Deux équipes, chacune a un <b>capitaine</b>. L'écran est plein de mots.|De lekip, sakenn ena enn <b>kapitenn</b>. Lekran-la plin ar mo."],
      ["🔑", "Only the captains look at the secret colours (hold the button).|Seuls les capitaines regardent les couleurs secrètes (garde le bouton appuyé).|Zis bann kapitenn get bann kouler sekre (gard to ledwa lor bouton-la)."],
      ["🗣️", "The captain says <b>one word and a number</b>. The team taps the words that match.|Le capitaine dit <b>un mot et un nombre</b>. L'équipe touche les mots qui vont avec.|Kapitenn-la dir <b>enn mo ek enn nomb</b>. Lekip-la tap bann mo ki al ansam."],
      ["🔁", "Wrong colour? Your turn stops. Tap twice on a word to open it.|Mauvaise couleur ? Ton tour s'arrête. Touche un mot deux fois pour l'ouvrir.|Pa bon kouler? To tour arete. Tap de fwa lor enn mo pou ouver li."],
      ["🦈", "Don't open the <b>shark</b>: you lose straight away! First team to find all its words wins.|N'ouvrez pas le <b>requin</b> : vous perdez tout de suite ! La première équipe qui trouve tous ses mots gagne.|Pa ouver <b>rekin-la</b>: zot perdi toutswit! Premie lekip ki trouv tou so bann mo gagne."]
    ],
    ex: "Your words are FISH, CRAB and BANANA. Say \"sea, 2\": your team looks for two words about the sea.|Tes mots sont POISSON, CRABE et BANANE. Dis « mer, 2 » : ton équipe cherche deux mots de la mer.|To bann mo se PWASON, KRAB ek BANANN. Dir \"lamer, 2\": to lekip rod de mo lor lamer.",
    opts: [{ like: "level", def: 2 }, { id: "size", label: "Words on the board|Mots sur la grille|Mo lor griy-la", type: "choice", def: 16, choices: [[16, "16"], [20, "20"], [24, "24"]] }],
    async run({ o, finish }) {
      const S = o.size, half = { 16: 5, 20: 6, 24: 8 }[S];
      const teams = await SN.makeTeams(2), first = U.rnd(2), words = Packs.draw(Packs.pool({ level: o.level }), S, "treasure");
      const key = U.shuffle([...Array(half + 1).fill(first), ...Array(half).fill(1 - first), ...Array(S - 2 * half - 2).fill(2), 3]), open = Array(S).fill(false), COL = [teams[0].color, teams[1].color, "#b9a98a", "#17323a"];
      let turn = first, armed = -1, win = -1, shark = false; const left = x => key.filter((k, i) => k === x && !open[i]).length, cap = teams.map(x => U.pick(x.members));
      await ui.msg({ big: "🔑", title: "The captains|Les capitaines|Bann kapitenn", html: `<div class="teams">${teams.map((x, i) => `<div class="team" style="--tc:${x.color}"><h3>${x.label}</h3>${nm(cap[i])}</div>`).join("")}</div>`, text: "Captains sit together and look at the colours first.|Les capitaines s'assoient ensemble et regardent d'abord les couleurs.|Bann kapitenn asiz ansam ek get bann kouler avan." });
      await ui.view({ cls: "tb", body: `<div id="top"></div><div class="tb-grid" id="grid"></div><button class="btn ghost hold" id="peek">🔑 ${t("Captains: hold to see the colours|Capitaines : appuyez pour voir les couleurs|Kapitenn: peze pou trouv bann kouler")}</button>`, foot: `<button class="btn" id="end">${t("We stop here, next team|On s'arrête, équipe suivante|Nou arete la, lekip swivan")}</button>` }, (root, done) => {
        const grid = root.querySelector("#grid");
        const draw = () => {
          root.querySelector("#top").innerHTML = kit.teamStrip(teams, [left(0), left(1)], turn) + `<p class="small center-text">${t("{n} plays|À {n} de jouer|{n} pe zwe", { n: `<b>${teams[turn].label}</b>` })}</p>`;
          grid.innerHTML = words.map((w, i) => `<button class="tb-cell ${open[i] ? "open" : ""} ${armed === i ? "armed" : ""}" data-i="${i}" style="--kc:${COL[key[i]]}"><i>${open[i] && key[i] === 3 ? "🦈" : w.e}</i>${esc(wt(w))}</button>`).join("");
          grid.querySelectorAll("[data-i]").forEach(b => b.onclick = () => tap(+b.dataset.i));
        };
        const over = () => { draw(); grid.querySelectorAll(".tb-cell").forEach(c => c.classList.add("open")); const h = setTimeout(done, 1800); SN.onCleanup(() => clearTimeout(h)); };
        const tap = i => {
          if (open[i] || win >= 0) return;
          if (armed !== i) { armed = i; SFX.tap(); return draw(); }
          armed = -1; open[i] = true; const k = key[i];
          if (k === 3) { shark = true; win = 1 - turn; SFX.boom(); SN.vibrate(300); return over(); }
          if (k === turn) SFX.good(); else { SFX.bad(); turn = 1 - turn; }
          if (!left(0)) win = 0; else if (!left(1)) win = 1;
          win >= 0 ? over() : draw();
        };
        root.querySelector("#end").onclick = () => { if (win >= 0) return; armed = -1; turn = 1 - turn; SFX.tock(); draw(); };
        const pk = root.querySelector("#peek");
        pk.onpointerdown = e => { e.preventDefault(); grid.classList.add("peek"); }; pk.onpointerup = pk.onpointerleave = pk.onpointercancel = () => grid.classList.remove("peek"); pk.oncontextmenu = e => e.preventDefault();
        draw();
      });
      return finish({ title: t("{n} wins!|{n} gagne !|{n} gagne!", { n: teams[win].label }), text: shark ? "The other team met the shark! 🦈|L'autre équipe a rencontré le requin ! 🦈|Lot lekip-la finn zwenn rekin! 🦈" : "", winners: teams[win].members, losers: teams[1 - win].members });
    }
  });

  /* ================= HOT POTATO ================= */
  G.push({
    id: "potato", e: "🥔", sec: "words", min: 3, max: 20, mins: 8, kid: true,
    name: "Hot Potato|La patate chaude|Patat so", tag: "Say one, pass it, quick!|Dis-en un, passe, vite !|Dir enn, pase, vit!",
    how: [
      ["🥔", "The phone is a <b>hot potato</b>! It shows something, like \"Fruits\".|Le téléphone est une <b>patate chaude</b> ! Il affiche un thème, comme « Des fruits ».|Telefonn-la li enn <b>patat so</b>! Li montre enn zafer, kouma \"Bann fri\"."],
      ["🗣️", "Say one thing that fits, then <b>pass the phone</b> to the next person.|Dis une chose qui convient, puis <b>passe le téléphone</b> au suivant.|Dir enn zafer ki korek, apre <b>pas telefonn-la</b> ar prosin dimounn."],
      ["💥", "It explodes without warning! If you are holding it, you lose a heart.|Elle explose sans prévenir ! Si tu la tiens, tu perds un cœur.|Li eklate san prevenir! Si to pe tini li, to perdi enn leker."],
      ["❤️", "The last person with a heart wins.|La dernière personne qui a encore un cœur gagne.|Dernie dimounn ki ankor ena enn leker gagne."]
    ],
    ex: "\"Fruits\": Mum says \"mango!\" and passes. Leo says \"apple!\" and passes. Dad thinks... 💥|« Des fruits » : Maman dit « mangue ! » et passe. Léo dit « pomme ! » et passe. Papa réfléchit... 💥|\"Bann fri\": Mama dir \"mang!\" ek pase. Leo dir \"pom!\" ek pase. Papa pe reflesi... 💥",
    opts: [{ id: "lives", label: "Hearts|Cœurs|Leker", type: "step", min: 1, max: 5, def: 2 }],
    async run({ o, n, finish }) {
      const lives = all(n).map(() => o.lives), alive = () => all(n).filter(i => lives[i] > 0); let st = U.rnd(n);
      const strip = () => `<div class="list">${all(n).map(i => `<div class="li ${lives[i] ? "" : "gone"}">${nm(i)}<b>${lives[i] ? "❤️".repeat(lives[i]) : "💨"}</b></div>`).join("")}</div>`;
      while (alive().length > 1) {
        await ui.msg({ title: t("{n} starts|{n} commence|{n} koumanse", { n: nm(st) }), center: false, html: strip(), btn: "🔥 Go!|🔥 C'est parti !|🔥 Ale!" });
        const fuse = (12 + Math.random() * 26) * 1000;
        await ui.view({ body: `<div class="center"><div class="big-card" id="cat"></div><div class="bomb" id="b">🥔</div><p class="lead">${t("Say one, then pass the phone!|Dis-en un, puis passe le téléphone !|Dir enn, apre pas telefonn-la!")}</p></div>`, foot: `<button class="btn ghost" id="sk">🔄 ${t("Too hard, change|Trop dur, changer|Tro difisil, sanze")}</button>` }, (root, done) => {
          const cat = root.querySelector("#cat"), b = root.querySelector("#b"), set = () => { cat.textContent = t(Packs.draw(F.HOT, 1, "hot")[0]); }, t0 = Date.now(); let h;
          set(); root.querySelector("#sk").onclick = () => { SFX.tap(); set(); };
          const tick = () => {
            const f = (Date.now() - t0) / fuse;
            if (f >= 1) { SFX.boom(); SN.vibrate([400, 100, 400]); b.textContent = "💥"; b.classList.add("boom"); h = setTimeout(done, 1000); return; }
            SFX[Math.floor(f * 40) % 2 ? "tick" : "tock"](); b.style.fontSize = 110 + f * 60 + "px"; h = setTimeout(tick, Math.max(120, 650 - f * 540));
          };
          tick(); SN.onCleanup(() => clearTimeout(h));
        });
        const p = await ui.pickPlayer({ kicker: "💥 BOUM!", title: "Who was holding it?|Qui la tenait ?|Kisannla ti pe tini li?", only: alive() });
        lives[p]--; SFX.bad(); st = lives[p] ? p : U.pick(alive());
        await ui.msg({ big: lives[p] ? "😅" : "👋", title: lives[p] ? t("{n} loses a heart|{n} perd un cœur|{n} perdi enn leker", { n: nm(p) }) : t("{n} is out|{n} est éliminé|{n} finn sorti", { n: nm(p) }), center: false, html: strip(), btn: NEXT });
      }
      const w = alive(); return finish({ winners: w, losers: all(n).filter(i => i !== w[0]), html: strip() });
    }
  });

  /* ================= LETTER GRID ================= */
  G.push({
    id: "grid", e: "🔤", sec: "words", min: 2, max: 20, mins: 8,
    name: "The Letter Grid|La grille des lettres|Griy let", tag: "A food that starts with M? In any language!|Un aliment qui commence par M ? Dans n'importe quelle langue !|Enn manze ki koumans par M? Dan ninport ki lang!",
    how: [
      ["👥", "Two teams. The grid has 9 squares.|Deux équipes. La grille a 9 cases.|De lekip. Griy-la ena 9 kare."],
      ["🔤", "Choose a square. Find a word for its <b>row</b> that starts with its <b>letter</b>.|Choisis une case. Trouve un mot pour sa <b>ligne</b> qui commence par sa <b>lettre</b>.|Swazir enn kare. Trouv enn mo pou so <b>lalign</b> ki koumans par so <b>let</b>."],
      ["🌍", "English, French or Kreol: every language counts!|Anglais, français ou kreol : toutes les langues comptent !|Angle, Franse ouswa Kreol: tou bann lang konte!"],
      ["🏆", "The other team says if it's OK. Three squares in a line wins!|L'autre équipe dit si c'est bon. Trois cases alignées gagnent !|Lot lekip-la dir si li korek. Trwa kare dan enn lalign gagne!"]
    ],
    ex: "Row \"Animals\", letter S: snake, serpent, singe or... sat! All good.|Ligne « Animaux », lettre S : serpent, singe, snake ou... sat ! Tout est bon.|Lalign \"Zanimo\", let S: sat, serpan, snake ouswa singe! Tou korek.",
    async run({ finish }) {
      const teams = await SN.makeTeams(2), ROWS = [["🦁", "Animals|Animaux|Zanimo"], ["🍛", "Food|À manger|Manze"], ["🏠", "In the house|À la maison|Dan lakaz"], ["🧒", "First names|Prénoms|Prenon"], ["🌍", "Places|Lieux|Plas"], ["👷", "Jobs|Métiers|Metie"], ["👕", "To wear|À porter|Pou mete"], ["🌴", "In nature|Dans la nature|Dan lanatir"], ["🏖️", "At the beach|À la plage|Laplaz"], ["🎉", "At a party|À une fête|Dan enn fet"], ["🏫", "At school|À l'école|Dan lekol"], ["🍳", "In the kitchen|Dans la cuisine|Dan lakwizinn"], ["🎨", "Things of any colour|N'importe quel objet|Ninport ki zafer"], ["🏅", "Sports and games|Sports et jeux|Spor ek zwe"], ["🚗", "In the street|Dans la rue|Dan lari"], ["🧒", "What children love|Ce que les enfants aiment|Seki zanfan kontan"], ["🍬", "Sweet things|Choses sucrées|Zafer dou"], ["🐟", "In the sea|Dans la mer|Dan lamer"], ["🎬", "Films and heroes|Films et héros|Fim ek ero"], ["🎵", "Songs and singers|Chansons et chanteurs|Sante ek santer"], ["🏃", "Things we do (verbs)|Actions (verbes)|Aksion"], ["🥕", "Fruit and vegetables|Fruits et légumes|Fri ek legim"], ["🛍️", "Things you can buy|Choses qu'on achète|Zafer ki nou aste"], ["😀", "Feelings or qualities|Émotions ou qualités|Santiman ouswa kalite"]];
      const rows = U.sample(ROWS, 3), cols = U.sample([..."ABCDFGLMPRST"], 3), own = Array(9).fill(-1), LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]; let x = U.rnd(2), win = -1;
      const cnt = v => own.filter(k => k === v).length;
      while (win < 0 && own.includes(-1)) {
        const c = await ui.view({ body: `<div class="stack">${kit.teamStrip(teams, [cnt(0), cnt(1)], x)}<p class="lead center-text">${t("{n}: choose a square|{n} : choisissez une case|{n}: swazir enn kare", { n: `<b>${teams[x].label}</b>` })}</p><div class="grid4"><div></div>${cols.map(k => `<div class="gl">${k}</div>`).join("")}${rows.map((r, i) => `<div class="gr"><i>${r[0]}</i>${t(r[1])}</div>${cols.map((_, j) => { const k = i * 3 + j; return `<button class="gc ${own[k] >= 0 ? "own" : ""}" data-k="${k}" ${own[k] >= 0 ? "disabled" : ""} style="--tc:${own[k] >= 0 ? teams[own[k]].color : "transparent"}">${own[k] >= 0 ? teams[own[k]].emoji : "?"}</button>`; }).join("")}`).join("")}</div></div>` }, (root, done) => root.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { SFX.tap(); done(+b.dataset.k); }));
        const r = rows[Math.floor(c / 3)], l = cols[c % 3];
        const res = await ui.countdown({ kicker: teams[x].label, title: `${r[0]} ${t(r[1])} + ${l}`, text: "Say it out loud! The other team decides.|Dites-le à voix haute ! L'autre équipe décide.|Dir li for! Lot lekip-la deside.", seconds: 40, btns: [{ id: "y", label: "✅ It's good!|✅ C'est bon !|✅ Li korek!", kind: "good" }, { id: "n", label: "❌ No|❌ Non|❌ Non", kind: "ghost" }] });
        if (res.result === "y") { own[c] = x; SFX.good(); if (LINES.some(q => q.every(k => own[k] === x))) win = x; } else SFX.bad();
        x = 1 - x;
      }
      return win >= 0 ? finish({ title: t("{n} wins!|{n} gagne !|{n} gagne!", { n: teams[win].label }), winners: teams[win].members, losers: teams[1 - win].members }) : finish({ teams, sc: [cnt(0), cnt(1)] });
    }
  });
})();
