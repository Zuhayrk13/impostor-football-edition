/* Secrets: hidden words, hidden roles, little lies */
(() => {
  "use strict";
  const G = window.LAKAZ_GAMES = window.LAKAZ_GAMES || [];
  const { U, t, SFX, ui, nm, wordCard, Packs, Board, L } = SN;
  const F = window.FAMILY, esc = U.esc;
  const all = n => U.range(n);
  const round = (r, o) => SN.setStatus(t("Round {r} of {n}|Manche {r} sur {n}|Tour {r} lor {n}", { r, n: o.rounds }));
  const role = (e, title, text, tag = "") => `<div class="wc">${tag ? `<div class="tag">${t(tag)}</div>` : ""}<div class="wc-e">${e}</div><div class="wc-w">${t(title)}</div><p class="wc-d">${t(text)}</p></div>`;
  const NEXT = "Next round|Manche suivante|Prosin tour", END = "See the winner|Voir le gagnant|Get gagnan";

  /* ================= IMPOSTOR ================= */
  G.push({
    id: "impostor", e: "🕵️", sec: "secret", min: 3, max: 20, mins: 10,
    name: "The Impostor|L'imposteur|Inposter", tag: "Everyone knows the word. Except one!|Tout le monde connaît le mot. Sauf un !|Tou dimounn konn mo-la. Exsepte enn!",
    how: [
      ["📱", "Pass the phone around. Each person looks at their secret word, alone.|Faites passer le téléphone. Chacun regarde son mot secret, tout seul.|Pas telefonn-la. Sakenn get so mo sekre, tousel."],
      ["🤫", "One person has no word: that's the <b>impostor</b>. They must pretend!|Une personne n'a pas de mot : c'est l'<b>imposteur</b>. Elle doit faire semblant !|Enn dimounn pena mo: li mem <b>inposter</b>. Li bizin fer sanblan!"],
      ["💬", "One after the other, say <b>one word</b> about the secret word.|Chacun son tour, dites <b>un seul mot</b> qui parle du mot secret.|Sakenn so tour, dir <b>enn sel mo</b> ki koz lor mo sekre-la."],
      ["👉", "Count to three and point at who you think is the impostor.|Comptez jusqu'à trois et montrez du doigt l'imposteur.|Konte ziska trwa ek montre ar ledwa kisannla inposter."],
      ["🏆", "Found? The impostor can still win by guessing the word!|Trouvé ? L'imposteur peut encore gagner en devinant le mot !|Zot finn trouv li? Inposter kapav ankor gagne si li devinn mo-la!"]
    ],
    ex: "The word is BANANA. You can say \"yellow\" or \"monkey\". Don't say \"fruit you peel\", it's too easy for the impostor.|Le mot est BANANE. Tu peux dire « jaune » ou « singe ». Ne dis pas « fruit qu'on épluche », c'est trop facile pour l'imposteur.|Mo-la li BANANN. To kapav dir \"zonn\" ouswa \"zako\". Pa dir \"fri ki to plise\", li tro fasil pou inposter.",
    opts: ["level", "rounds", { id: "imps", label: "Impostors|Imposteurs|Inposter", type: "step", min: 1, max: n => Math.max(1, Math.floor((n - 1) / 2)), def: 1 },
      { id: "mode", label: "The impostor gets...|L'imposteur reçoit...|Inposter gagn...", type: "choice", def: "none", choices: [["none", "🤐 No word|🤐 Aucun mot|🤐 Okenn mo"], ["near", "🎭 A similar word|🎭 Un mot proche|🎭 Enn mo ki resanble"]] },
      { id: "hint", label: "Help for the impostor|Aide pour l'imposteur|Led pou inposter", sub: "Shows what kind of word it is|Montre la catégorie du mot|Montre ki kalite mo sa ete", type: "toggle", def: true }],
    async run({ o, n, finish }) {
      const board = new Board();
      for (let r = 1; r <= o.rounds; r++) {
        round(r, o);
        const w = Packs.draw(Packs.pool({ level: o.level }), 1, "impostor")[0];
        const near = U.pick(Packs.pool({ level: o.level, cats: [w.cat.id] }).filter(x => x !== w));
        const imps = U.sample(all(n), o.imps), bad = i => imps.includes(i);
        for (const i of all(n)) await ui.secret(i, () => ui.reveal({
          kicker: nm(i),
          html: bad(i) && o.mode === "none"
            ? role("🕵️", "You are the impostor!|Tu es l'imposteur !|To mem inposter!", o.hint ? t("Pretend you know the word. Help: it is in \"{c}\".|Fais semblant de connaître le mot. Aide : c'est dans « {c} ».|Fer kouma dir to konn mo-la. Led: li dan \"{c}\".", { c: w.cat.e + " " + t(w.cat.name) }) : "Pretend you know the word. Listen to the others!|Fais semblant de connaître le mot. Écoute les autres !|Fer kouma dir to konn mo-la. Ekout lezot!")
            : wordCard(bad(i) ? near : w, { top: "Your secret word|Ton mot secret|To mo sekre" })
        }));
        const st = U.rnd(n);
        await ui.msg({ big: "💬", title: t("{n} starts|{n} commence|{n} koumanse", { n: nm(st) }), text: "Each person says <b>one word</b> about the secret word. Then talk together: who sounds strange?|Chacun dit <b>un seul mot</b> sur le mot secret. Puis discutez : qui est bizarre ?|Sakenn dir <b>enn sel mo</b> lor mo sekre-la. Apre koz ansam: kisannla bizar?", btn: "👉 Vote|👉 Voter|👉 Vote" });
        const v = await ui.pickPlayers({ title: "Who got the most fingers?|Qui a reçu le plus de doigts ?|Kisannla finn gagn plis ledwa?", text: imps.length > 1 ? t("Choose {n} people.|Choisissez {n} personnes.|Swazir {n} dimounn.", { n: imps.length }) : "", count: imps.length });
        const got = v.filter(bad), snap = board.snapshot(); let msg;
        if (!got.length) { imps.forEach(i => board.add(i, 2)); SFX.bad(); msg = "The impostor escaped!|L'imposteur s'est échappé !|Inposter finn sape!"; }
        else {
          let stole = false;
          if (o.mode === "none") {
            const a = await ui.choose({ kicker: got.map(nm).join(" "), title: "Caught! What was the word?|Attrapé ! C'était quel mot ?|Finn may twa! Ki mo ti ete?", text: "Say your guess out loud. Then everyone looks.|Dis ta réponse à voix haute. Ensuite tout le monde regarde.|Dir to repons for. Apre tou dimounn gete.", options: [{ id: "x", emoji: "👀", label: "Show the word|Montrer le mot|Montre mo-la", cls: "big" }] });
            stole = a && await ui.choose({ title: "Was the guess right?|La réponse était-elle bonne ?|Eski repons-la ti bon?", html: `<div class="show">${wordCard(w)}</div>`, options: [{ id: "y", label: "✅ Yes|✅ Oui|✅ Wi" }, { id: "n", label: "❌ No|❌ Non|❌ Non" }], cols: 2 }) === "y";
          }
          if (stole) { got.forEach(i => board.add(i, 1)); SFX.bad(); msg = "Good guess! The impostor steals the point.|Bien deviné ! L'imposteur vole le point.|Bien devine! Inposter pran pwin-la."; }
          else { all(n).filter(i => !bad(i)).forEach(i => board.add(i, 1)); SFX.good(); msg = "Well done, the family wins!|Bravo, la famille gagne !|Bravo, fami-la gagne!"; }
        }
        await ui.msg({ kicker: t("Impostor: {n}|Imposteur : {n}|Inposter: {n}", { n: imps.map(nm).join(" ") }), title: msg, center: false, html: `<div class="show">${wordCard(w)}</div>${o.mode === "near" ? `<p class="lead center-text">${t("The impostor had: {w}|L'imposteur avait : {w}|Inposter ti ena: {w}", { w: `<b>${near.e} ${esc(SN.wt(near))}</b>` })}</p>` : ""}${board.html(snap)}`, btn: r < o.rounds ? NEXT : END });
      }
      return finish({ board });
    }
  });

  /* ================= ODD QUESTION ================= */
  G.push({
    id: "odd", e: "❓", sec: "secret", min: 3, max: 12, mins: 10,
    name: "The Odd Question|La question bizarre|Kestion bizar", tag: "One person answered something else...|Quelqu'un a répondu à autre chose...|Enn dimounn finn reponn enn lot zafer...",
    how: [
      ["📱", "Each person reads a question alone and writes a short answer.|Chacun lit une question tout seul et écrit une petite réponse.|Sakenn lir enn kestion tousel ek ekrir enn ti repons."],
      ["🔀", "Surprise: one person had a <b>different question</b>! They don't know it.|Surprise : une personne avait une <b>question différente</b> ! Elle ne le sait pas.|Sirpriz: enn dimounn ti gagn enn <b>lot kestion</b>! Li pa kone."],
      ["👀", "Look at all the answers together. Which one is strange?|Regardez toutes les réponses ensemble. Laquelle est bizarre ?|Get tou bann repons ansam. Kisannla ki bizar?"],
      ["👉", "Explain your answer, then point at the odd one.|Explique ta réponse, puis montrez du doigt l'intrus.|Esplik to repons, apre montre ar ledwa kisannla ti gagn lot kestion."]
    ],
    ex: "Everyone has \"Name a fruit you love\". One person has \"Name a fruit that is hard to peel\". Someone says \"pineapple\"... hmm!|Tout le monde a « Cite un fruit que tu adores ». Une personne a « Cite un fruit difficile à éplucher ». Quelqu'un dit « ananas »... hmm !|Tou dimounn ena \"Dir enn fri ki to bien kontan\". Enn dimounn ena \"Dir enn fri ki difisil pou plise\". Kikenn dir \"zanana\"... hmm!",
    opts: ["rounds"],
    async run({ o, n, finish }) {
      const board = new Board();
      const qs = Packs.draw(F.ODD, o.rounds, "odd");
      for (let r = 1; r <= qs.length; r++) {
        round(r, o);
        const [q, q2] = qs[r - 1], odd = U.rnd(n), ans = [];
        for (const i of all(n)) ans[i] = await ui.secret(i, () => ui.ask({ kicker: nm(i), title: i === odd ? q2 : q, placeholder: "A short answer|Une réponse courte|Enn ti repons" }));
        await ui.msg({ kicker: "The question was|La question était|Kestion-la ti", title: q, center: false, html: `<div class="list">${all(n).map(i => `<div class="li"><span>${nm(i)}</span><b>${esc(ans[i])}</b></div>`).join("")}</div>`, btn: "👉 Vote|👉 Voter|👉 Vote" });
        const v = await ui.pickPlayer({ title: "Who had the other question?|Qui avait l'autre question ?|Kisannla ti gagn lot kestion?", extra: [{ id: "tie", label: "We don't agree|On n'est pas d'accord|Nou pa dakor" }] });
        const snap = board.snapshot();
        if (v === odd) { all(n).filter(i => i !== odd).forEach(i => board.add(i, 1)); SFX.good(); } else { board.add(odd, 2); SFX.bad(); }
        await ui.msg({ big: v === odd ? "🎉" : "😜", kicker: v === odd ? "You found it!|Vous avez trouvé !|Zot finn trouve!" : "Fooled you!|Vous êtes tombés dans le piège !|Zot finn may!", title: t("It was {n}|C'était {n}|Li ti {n}", { n: nm(odd) }), text: t("The other question was:|L'autre question était :|Lot kestion-la ti:") + ` <b>${t(q2)}</b>`, center: false, html: board.html(snap), btn: r < qs.length ? NEXT : END });
      }
      return finish({ board });
    }
  });

  /* ================= SECRET HELPER ================= */
  G.push({
    id: "helper", e: "🤝", sec: "secret", min: 4, max: 12, mins: 10,
    name: "The Secret Helper|Le complice secret|Konplis sekre", tag: "Find the word, then find the helper.|Trouvez le mot, puis le complice.|Trouv mo-la, apre trouv konplis-la.",
    how: [
      ["👑", "One person is the <b>Master</b>. They know the secret word and only say <b>yes</b> or <b>no</b>.|Une personne est le <b>Maître</b>. Elle connaît le mot secret et dit seulement <b>oui</b> ou <b>non</b>.|Enn dimounn li <b>Met</b>. Li konn mo sekre-la ek li dir zis <b>wi</b> ou <b>non</b>."],
      ["🙋", "Everyone asks the Master questions to find the word.|Tout le monde pose des questions au Maître pour trouver le mot.|Tou dimounn poz Met-la kestion pou trouv mo-la."],
      ["🤝", "One of you is the <b>secret helper</b>. They already know the word and help you quietly.|L'un de vous est le <b>complice</b>. Il connaît déjà le mot et vous aide en douce.|Enn parmi zot li <b>konplis</b>. Li deza konn mo-la ek li ed zot an sekre."],
      ["⏱️", "Find the word before the time runs out, or everyone loses!|Trouvez le mot avant la fin du temps, sinon tout le monde perd !|Trouv mo-la avan letan fini, sinon tou dimounn perdi!"],
      ["👉", "Word found? Now point at who was the helper.|Mot trouvé ? Maintenant, montrez du doigt le complice.|Finn trouv mo-la? Aster montre ar ledwa kisannla konplis-la."]
    ],
    ex: "Ask: \"Is it an animal?\" \"Can I eat it?\" \"Is it bigger than a car?\" Someone asks very clever questions... is it the helper?|Demande : « C'est un animal ? » « Ça se mange ? » « C'est plus gros qu'une voiture ? » Quelqu'un pose de très bonnes questions... c'est lui le complice ?|Demande: \"Eski li enn zanimo?\" \"Eski mo kapav manz li?\" \"Eski li pli gro ki enn loto?\" Kikenn pe poz bien bon kestion... eski li mem konplis-la?",
    opts: ["level", "rounds", { id: "mins", label: "Time to find the word|Temps pour trouver le mot|Letan pou trouv mo-la", type: "step", min: 2, max: 8, def: 4, unit: " min" }],
    async run({ o, n, finish }) {
      const board = new Board(); let master = U.rnd(n);
      for (let r = 1; r <= o.rounds; r++, master = (master + 1) % n) {
        round(r, o);
        const w = Packs.draw(Packs.pool({ level: o.level }), 1, "helper")[0], help = U.pick(all(n).filter(i => i !== master));
        await ui.msg({ big: "👑", title: t("{n} is the Master|{n} est le Maître|{n} li Met", { n: nm(master) }), text: "Everyone will look at the phone, one by one.|Chacun va regarder le téléphone, un par un.|Sakenn pou get telefonn-la, enn par enn." });
        for (const i of all(n)) await ui.secret(i, () => ui.reveal({ kicker: nm(i), html:
          i === master ? wordCard(w, { top: "👑 You are the Master. Say only yes or no|👑 Tu es le Maître. Dis seulement oui ou non|👑 To mem Met. Dir zis wi ou non" })
            : i === help ? wordCard(w, { top: "🤝 You are the secret helper!|🤝 Tu es le complice !|🤝 To mem konplis!" })
              : role("🙋", "You are looking for the word|Tu cherches le mot|To pe rod mo-la", "Ask the Master questions. Watch out for the helper!|Pose des questions au Maître. Cherche le complice !|Poz Met-la kestion. Vey konplis-la!") }));
        const res = await ui.countdown({ kicker: t("Master: {n}|Maître : {n}|Met: {n}", { n: nm(master) }), title: "Ask your questions!|Posez vos questions !|Poz zot kestion!", seconds: o.mins * 60, btns: [{ id: "ok", label: "✅ We found the word!|✅ On a trouvé le mot !|✅ Nou finn trouv mo-la!" }] });
        const snap = board.snapshot();
        if (res.result === "timeout") { await ui.msg({ kicker: "Too late! Nobody wins.|Trop tard ! Personne ne gagne.|Tro tar! Personn pa gagne.", title: t("The helper was {n}|Le complice était {n}|Konplis-la ti {n}", { n: nm(help) }), center: false, html: `<div class="show">${wordCard(w)}</div>`, btn: r < o.rounds ? NEXT : END }); continue; }
        const v = await ui.pickPlayer({ title: "Who was the helper?|Qui était le complice ?|Kisannla ti konplis?", text: "Talk together, then point on three.|Discutez, puis montrez du doigt à trois.|Koz ansam, apre montre ar ledwa lor trwa.", exclude: [master], extra: [{ id: "tie", label: "We don't agree|On n'est pas d'accord|Nou pa dakor" }] });
        if (v === help) { all(n).filter(i => i !== help).forEach(i => board.add(i, 1)); SFX.good(); } else { board.add(help, 2); SFX.bad(); }
        await ui.msg({ big: v === help ? "🎉" : "😎", kicker: v === help ? "Caught!|Démasqué !|Finn may li!" : "The helper wins!|Le complice gagne !|Konplis-la gagne!", title: t("The helper was {n}|Le complice était {n}|Konplis-la ti {n}", { n: nm(help) }), center: false, html: board.html(snap), btn: r < o.rounds ? NEXT : END });
      }
      return finish({ board });
    }
  });

  /* ================= SECRET MISSIONS ================= */
  G.push({
    id: "missions", e: "📜", sec: "secret", min: 3, max: 20, mins: 60,
    name: "Secret Missions|Missions secrètes|Mision sekre", tag: "Play it all day, during lunch or a picnic.|À jouer toute la journée, au repas ou au pique-nique.|Zwe li tou lazourne, pandan manze ou piknik.",
    how: [
      ["📜", "Each person gets a <b>secret mission</b>, for example \"make someone sing\".|Chacun reçoit une <b>mission secrète</b>, par exemple « fais chanter quelqu'un ».|Sakenn gagn enn <b>mision sekre</b>, par exanp \"fer kikenn sante\"."],
      ["🍽️", "Put the phone down and do normal things: eat, talk, play.|Posez le téléphone et faites comme d'habitude : mangez, parlez, jouez.|Poz telefonn-la ek fer kouma labitid: manze, koze, zwe."],
      ["✅", "Mission done? Take the phone and tap \"I did it!\" You get <b>2 points</b> and a new mission.|Mission réussie ? Prends le téléphone et touche « J'ai réussi ! » Tu gagnes <b>2 points</b> et une nouvelle mission.|Mision fini? Pran telefonn-la ek tape \"Mo finn resi!\" To gagn <b>2 pwin</b> ek enn nouvo mision."],
      ["👀", "Did you guess someone's mission? Say it! If you're right, <b>1 point</b> for you.|Tu devines la mission de quelqu'un ? Dis-la ! Si c'est juste, <b>1 point</b> pour toi.|To finn devinn mision kikenn? Dir li! Si to ena rezon, <b>1 pwin</b> pou twa."]
    ],
    ex: "Your mission: \"Get someone to bring you a glass of water\". Just cough a little and wait...|Ta mission : « Fais-toi apporter un verre d'eau ». Tousse un peu et attends...|To mision: \"Fer kikenn amenn enn ver dilo pou twa\". Touse enn tigit ek atann...",
    async run({ n, finish }) {
      const board = new Board(), mis = [];
      const deal = i => { mis[i] = Packs.draw(F.MISSIONS, 1, "missions")[0]; };
      const show = i => ui.reveal({ kicker: nm(i), html: `<div class="wc"><div class="tag">${t("Your secret mission|Ta mission secrète|To mision sekre")}</div><div class="wc-e">📜</div><div class="wc-w sm">${t(mis[i])}</div></div>` });
      for (const i of all(n)) { deal(i); await ui.secret(i, () => show(i)); }
      for (;;) {
        const a = await ui.choose({ title: "Missions are running...|Les missions sont en cours...|Bann mision pe marse...", text: "Put the phone on the table and enjoy your day!|Posez le téléphone sur la table et profitez !|Poz telefonn-la lor latab ek amize!", html: board.html(), options: [
          { id: "done", emoji: "✅", label: "I did it!|J'ai réussi !|Mo finn resi!" }, { id: "spy", emoji: "👀", label: "I know someone's mission!|Je connais la mission de quelqu'un !|Mo konn mision kikenn!" }, { id: "see", emoji: "📜", label: "See my mission again|Revoir ma mission|Get mo mision ankor" }],
          btns: [{ id: "end", label: "🏁 Finish the game|🏁 Finir la partie|🏁 Fini zwe-la" }] });
        if (a === "end") {
          await ui.msg({ title: "The last missions were...|Les dernières missions étaient...|Bann dernie mision ti...", center: false, html: `<div class="list">${all(n).map(i => `<div class="li col">${nm(i)}<span>${t(mis[i])}</span></div>`).join("")}</div>`, btn: END });
          return finish({ board });
        }
        const back = { extra: [{ id: "x", label: "Go back|Retour|Retourne" }] };
        const p = await ui.pickPlayer({ title: "Who are you?|Qui es-tu ?|To kisannla?", ...back }); if (p === "x") continue;
        if (a === "see") await ui.secret(p, () => show(p));
        else if (a === "done") {
          const ok = await ui.choose({ kicker: nm(p), title: mis[p], text: "Tell everyone how you did it. Does the family agree?|Raconte comment tu as fait. La famille est d'accord ?|Rakonte kouma to finn fer. Eski fami-la dakor?", cols: 2, options: [{ id: "y", label: "✅ Yes!|✅ Oui !|✅ Wi!" }, { id: "n", label: "❌ No|❌ Non|❌ Non" }] });
          if (ok === "y") { board.add(p, 2); SFX.good(); } else SFX.bad();
          deal(p); await ui.secret(p, () => show(p));
        } else {
          const q = await ui.pickPlayer({ title: "Whose mission do you know?|Tu connais la mission de qui ?|To konn mision kisannla?", exclude: [p], ...back }); if (q === "x") continue;
          const ok = await ui.choose({ title: t("{p}, say the mission out loud|{p}, dis la mission à voix haute|{p}, dir mision-la for", { p: nm(p) }), text: t("{q}, tell the truth: is it right?|{q}, dis la vérité : c'est juste ?|{q}, dir laverite: eski li korek?", { q: nm(q) }), cols: 2, options: [{ id: "y", label: "✅ Yes|✅ Oui|✅ Wi" }, { id: "n", label: "❌ No|❌ Non|❌ Non" }] });
          if (ok === "y") { board.add(p, 1); SFX.good(); deal(q); await ui.secret(q, () => show(q)); } else { SFX.bad(); await ui.msg({ big: "🙃", title: "Wrong guess!|Raté !|Pa bon!" }); }
        }
      }
    }
  });

  /* ================= TRUE OR FIB ================= */
  G.push({
    id: "fib", e: "🤥", sec: "secret", min: 3, max: 10, mins: 8, kid: true,
    name: "Truth or Fib?|Vérité ou mensonge ?|Laverite ou manti?", tag: "Look me in the eyes and say it again!|Regarde-moi dans les yeux et répète !|Get mwa dan lizie ek repet li!",
    how: [
      ["🐢", "Look at your secret animal. Don't show it.|Regarde ton animal secret. Ne le montre pas.|Get to zanimo sekre. Pa montre li."],
      ["🗣️", "Tell the next player which animal it is. You can say the <b>truth</b> or a <b>fib</b>!|Dis au joueur suivant quel animal c'est. Tu peux dire la <b>vérité</b> ou <b>mentir</b> !|Dir prosin zwer-la ki zanimo sa ete. To kapav dir <b>laverite</b> ouswa <b>manti</b>!"],
      ["🤔", "They say \"I believe you\" or \"That's a fib!\"|Il répond « Je te crois » ou « C'est un mensonge ! »|Li reponn \"Mo krwar twa\" ouswa \"To pe manti!\""],
      ["⭐", "If they are right, they get a star. If they are wrong, <b>you</b> get the star.|S'il a raison, il gagne une étoile. S'il se trompe, c'est <b>toi</b> qui la gagnes.|Si li ena rezon, li gagn enn zetwal. Si li tronpe, <b>twa</b> ki gagn li."]
    ],
    ex: "You see 🐸. You say \"It's a cat\". If they believe you, the star is for you!|Tu vois 🐸. Tu dis « C'est un chat ». S'il te croit, l'étoile est pour toi !|To trouv 🐸. To dir \"Enn sat sa\". Si li krwar twa, zetwal-la pou twa!",
    opts: [{ id: "goal", label: "Stars to win|Étoiles pour gagner|Zetwal pou gagne", type: "step", min: 2, max: 8, def: 3 }],
    async run({ o, n, finish }) {
      const board = new Board(), pool = Packs.pool({ level: 1, cats: ["animals"] }); let p = U.rnd(n);
      while (Math.max(...board.pts) < o.goal) {
        const q = (p + 1) % n, set = SN.uniq(U.shuffle(pool)).slice(0, 6), w = set[0], opts = U.shuffle(set);
        SN.setStatus("");
        const claim = await ui.secret(p, async () => {
          await ui.reveal({ kicker: nm(p), html: wordCard(w, { desc: false, top: "Your animal|Ton animal|To zanimo" }) });
          return +await ui.choose({ kicker: "Shh!|Chut !|Shhh!", title: "Which animal will you say?|Quel animal vas-tu dire ?|Ki zanimo to pou dir?", text: "The truth, or a fib?|La vérité ou un mensonge ?|Laverite ouswa enn manti?", cols: 2, options: opts.map((x, k) => ({ id: String(k), emoji: x.e, label: esc(SN.wt(x)) })) });
        });
        const c = opts[claim], real = c === w;
        const a = await ui.choose({ kicker: nm(q), title: t("{p} says: \"It is this!\"|{p} dit : « C'est ça ! »|{p} dir: \"Samem sa!\"", { p: nm(p) }), text: t("{q}, take the phone. Do you believe it?|{q}, prends le téléphone. Tu y crois ?|{q}, pran telefonn-la. Eski to krwar li?", { q: nm(q) }), html: `<div class="show">${wordCard(c, { desc: false })}</div>`, cols: 2, options: [{ id: "t", emoji: "😇", label: "I believe you|Je te crois|Mo krwar twa", cls: "tall" }, { id: "f", emoji: "🤥", label: "That's a fib!|C'est un mensonge !|To pe manti!", cls: "tall" }] });
        const right = (a === "t") === real, win = right ? q : p, snap = board.snapshot();
        board.add(win); right ? SFX.good() : SFX.bad();
        await ui.msg({ big: w.e, kicker: real ? "It was the truth!|C'était la vérité !|Li ti laverite!" : "It was a fib!|C'était un mensonge !|Li ti enn manti!", title: t("⭐ Star for {n}|⭐ Étoile pour {n}|⭐ Zetwal pou {n}", { n: nm(win) }), center: false, html: board.html(snap), btn: "Next|Suivant|Swivan" });
        p = q;
      }
      return finish({ board });
    }
  });

  /* ================= WHO SPOILED THE CAKE ================= */
  const SIZE = { 5: [2, 3, 2, 3, 3], 6: [2, 3, 4, 3, 4], 7: [2, 3, 3, 4, 4], 8: [3, 4, 4, 5, 5], 9: [3, 4, 4, 5, 5], 10: [3, 4, 4, 5, 5] };
  G.push({
    id: "cake", e: "🎂", sec: "secret", min: 5, max: 10, mins: 20,
    name: "Who Spoiled the Cake?|Qui a gâché le gâteau ?|Kisannla finn gat gato-la?", tag: "Someone is putting salt in the cakes!|Quelqu'un met du sel dans les gâteaux !|Kikenn pe met disel dan bann gato!",
    how: [
      ["👩‍🍳", "Most of you are <b>good cooks</b>. A few are <b>naughty cooks</b>, and they know each other.|La plupart sont de <b>bons cuisiniers</b>. Quelques-uns sont des <b>coquins</b>, et ils se connaissent.|Laplipar zot <b>bon kwizinnie</b>. Detrwa zot <b>kokin</b>, ek zot konn zot kamarad."],
      ["👉", "Each round, the chef chooses who bakes the cake. Discuss first!|À chaque tour, le chef choisit qui prépare le gâteau. Discutez d'abord !|Sak tour, chef-la swazir kisannla fer gato-la. Koz ansam avan!"],
      ["🤫", "The bakers secretly add something: good cooks add <b>sugar</b>. Naughty cooks can add <b>salt</b>!|Les cuisiniers ajoutent en secret un ingrédient : les bons mettent du <b>sucre</b>. Les coquins peuvent mettre du <b>sel</b> !|Bann kwizinnie-la azout enn zafer an sekre: bann bon met <b>disik</b>. Bann kokin kapav met <b>disel</b>!"],
      ["🎂", "One pinch of salt and the cake is spoiled. Then talk: who did it?|Une pincée de sel et le gâteau est raté. Discutez : qui a fait ça ?|Enn tigit disel ek gato-la gate. Koz ansam: kisannla finn fer sa?"],
      ["🏆", "3 good cakes: the good cooks win. 3 spoiled cakes: the naughty cooks win!|3 gâteaux réussis : les bons gagnent. 3 gâteaux ratés : les coquins gagnent !|3 bon gato: bann bon gagne. 3 gato gate: bann kokin gagne!"]
    ],
    ex: "Ali, Mum and Leo baked. There was one salt. So one of them is naughty... Who will you choose next time?|Ali, Maman et Léo ont cuisiné. Il y avait un sel. Donc l'un d'eux est un coquin... Qui choisir la prochaine fois ?|Ali, Mama ek Leo finn kwi. Ti ena enn disel. Alor enn parmi zot li kokin... Kisannla pou swazir prosin fwa?",
    async run({ n, finish }) {
      const nb = n <= 6 ? 2 : n <= 9 ? 3 : 4, bad = U.sample(all(n), nb), isB = i => bad.includes(i), hist = [];
      let chef = U.rnd(n);
      for (const i of all(n)) await ui.secret(i, () => ui.reveal({ kicker: nm(i), html: isB(i) ? role("😈", "You are a naughty cook!|Tu es un coquin !|To enn kokin!", t("Spoil 3 cakes without being caught. Your friends: {f}|Gâche 3 gâteaux sans te faire prendre. Tes amis : {f}|Gat 3 gato san ki zot trap twa. To kamarad: {f}", { f: bad.filter(x => x !== i).map(nm).join(" ") })) : role("👩‍🍳", "You are a good cook|Tu es un bon cuisinier|To enn bon kwizinnie", "Help to bake 3 good cakes. Find the naughty cooks!|Aide à réussir 3 gâteaux. Trouve les coquins !|Ed pou resi 3 gato. Trouv bann kokin-la!") }));
      const strip = () => `<div class="cakes">${all(5).map(k => `<span class="${hist[k] == null ? "" : hist[k] ? "ok" : "no"}">${hist[k] == null ? k + 1 : hist[k] ? "🎂" : "🤢"}</span>`).join("")}</div>`;
      const count = v => hist.filter(x => x === v).length;
      while (count(true) < 3 && count(false) < 3) {
        const k = hist.length, size = SIZE[n][k];
        SN.setStatus(t("Cake {k} of 5|Gâteau {k} sur 5|Gato {k} lor 5", { k: k + 1 }));
        const team = await ui.pickPlayers({ kicker: t("Chef: {n}|Chef : {n}|Chef: {n}", { n: nm(chef) }), title: t("Choose {n} bakers|Choisis {n} cuisiniers|Swazir {n} kwizinnie", { n: size }), text: "Discuss together. You can choose yourself too.|Discutez ensemble. Tu peux aussi te choisir.|Koz ansam. To kapav swazir twa osi.", count: size });
        let salt = 0;
        for (const i of U.shuffle(team)) {
          const a = await ui.secret(i, () => ui.choose({ kicker: nm(i), title: "What do you add to the cake?|Qu'ajoutes-tu au gâteau ?|Ki to azoute dan gato-la?", text: isB(i) ? "You are naughty: you choose!|Tu es un coquin : à toi de choisir !|To enn kokin: twa ki swazir!" : "You are a good cook: sugar only!|Tu es un bon cuisinier : sucre seulement !|To enn bon kwizinnie: zis disik!", cols: 2, options: U.shuffle([{ id: "s", emoji: "🍚", label: "Sugar|Sucre|Disik", cls: "tall" }, { id: "x", emoji: "🧂", label: "Salt|Sel|Disel", cls: "tall", disabled: !isB(i) }]) }));
          if (a === "x") salt++;
        }
        await ui.msg({ big: "🥁", title: "Who wants to taste the cake?|Qui veut goûter le gâteau ?|Kisannla anvi gout gato-la?", btn: "Taste!|Goûter !|Goute!" });
        hist.push(!salt); salt ? SFX.bad() : SFX.good();
        await ui.msg({ big: salt ? "🤢" : "😋", title: salt ? t("Yuck! {n} pinch(es) of salt|Beurk ! {n} pincée(s) de sel|Bek! {n} pense disel", { n: salt }) : "Delicious!|Délicieux !|Bien bon!", html: strip() + `<p class="lead">${t("Baked by:|Préparé par :|Seki finn kwi:")} ${team.map(nm).join(" ")}</p>` });
        chef = (chef + 1) % n;
      }
      const good = count(true) === 3;
      return finish({ title: good ? "The good cooks win!|Les bons cuisiniers gagnent !|Bann bon kwizinnie gagne!" : "The naughty cooks win!|Les coquins gagnent !|Bann kokin gagne!", winners: all(n).filter(i => isB(i) !== good), losers: all(n).filter(i => isB(i) === good), html: strip() + `<p class="lead center-text">😈 ${bad.map(nm).join(" ")}</p>` });
    }
  });

  /* ================= FOX IN THE HENHOUSE =================
     Nobody is ever told who a fox is. At night every role goes through the same three screens
     (hold-to-look card, "tap one person", hold-to-look card), so neither the screen nor the time taken gives a role away. */
  G.push({
    id: "fox", e: "🦊", sec: "secret", min: 5, max: 16, mins: 20,
    name: "The Fox in the Henhouse|Le renard dans le poulailler|Renar dan poulaye", tag: "Night falls. A chicken disappears...|La nuit tombe. Une poule disparaît...|Lanwit tonbe. Enn poul disparet...",
    how: [
      ["🐔", "Everyone gets a secret role. Most are <b>chickens</b>. One or more is a <b>fox</b>!|Chacun reçoit un rôle secret. La plupart sont des <b>poules</b>. Il y a un ou plusieurs <b>renards</b> !|Sakenn gagn enn rol sekre. Laplipar zot <b>poul</b>. Ena enn ou plizir <b>renar</b>!"],
      ["🌙", "<b>Night:</b> pass the phone. Everyone taps one person. Only the fox's tap catches a chicken!|<b>La nuit :</b> faites passer le téléphone. Chacun touche une personne. Seul le renard attrape une poule !|<b>Lanwit:</b> pas telefonn-la. Sakenn tap lor enn dimounn. Zis renar-la trap enn poul!"],
      ["🐶", "The <b>dog</b> protects someone each night, but is never told if it worked.|Le <b>chien</b> protège quelqu'un chaque nuit, mais on ne lui dit jamais si ça a marché.|<b>Lisien-la</b> protez enn dimounn sak aswar, me zame li kone si li finn marse."],
      ["🦉", "The <b>owl</b> gets one small clue: is there a fox <b>among two people</b>? It never knows which one.|Le <b>hibou</b> reçoit un petit indice : y a-t-il un renard <b>parmi deux personnes</b> ? Il ne sait jamais lequel.|<b>Ibou-la</b> gagn enn ti indis: eski ena enn renar <b>parmi de dimounn</b>? Zame li kone kisannla."],
      ["☀️", "<b>Day:</b> the phone says who is gone. Talk, then vote to chase someone away. The chickens win when all the foxes are gone!|<b>Le jour :</b> le téléphone dit qui a disparu. Discutez, puis votez pour chasser quelqu'un. Les poules gagnent quand tous les renards sont partis !|<b>Lizour:</b> telefonn-la dir kisannla finn disparet. Koz ansam, apre vote pou pouse enn dimounn. Bann poul gagne kan tou renar finn ale!"]
    ],
    ex: "The owl says: \"There is a fox: it's Dad or Mum!\" But is it really the owl... or a fox pretending?|Le hibou dit : « Il y a un renard : c'est Papa ou Maman ! » Mais est-ce vraiment le hibou... ou un renard qui ment ?|Ibou-la dir: \"Ena enn renar: li Papa ouswa Mama!\" Me eski vremem ibou sa... ouswa enn renar ki pe koz manti?",
    opts: [{ id: "mins", label: "Time to talk|Temps de discussion|Letan pou koze", type: "step", min: 1, max: 6, def: 2, unit: " min" },
      { id: "owl", label: "Play with the owl|Jouer avec le hibou|Zwe ar ibou", sub: "Without the owl, nobody gets a clue|Sans le hibou, personne n'a d'indice|San ibou, personn pa gagn indis", type: "toggle", def: true },
      { id: "voice", label: "The phone speaks|Le téléphone parle|Telefonn-la koze", type: "toggle", def: true }],
    async run({ o, n, finish }) {
      const nf = n <= 6 ? 1 : n <= 11 ? 2 : 3, ord = U.shuffle(all(n)), foxes = ord.slice(0, nf), dog = ord[nf], owl = o.owl ? ord[nf + 1] : -1;
      const isF = i => foxes.includes(i), alive = new Set(all(n)), seen = new Set(); let looks = n > 8 ? 2 : 1;
      const NAME = { f: ["🦊", "Fox|Renard|Renar"], d: ["🐶", "Dog|Chien|Lisien"], o: ["🦉", "Owl|Hibou|Ibou"], c: ["🐔", "Chicken|Poule|Poul"] };
      const R = i => isF(i) ? "f" : i === dog ? "d" : i === owl ? "o" : "c";
      const DESC = { f: "Each night, choose a chicken. In the day, pretend to be a chicken!|Chaque nuit, choisis une poule. Le jour, fais semblant d'être une poule !|Sak aswar, swazir enn poul. Lizour, fer kouma dir to enn poul!", d: "Each night, you protect someone from the fox. You are not told if it worked.|Chaque nuit, tu protèges quelqu'un du renard. Tu ne sauras pas si ça a marché.|Sak aswar, to protez enn dimounn kont renar. To pa pou kone si li finn marse.", o: "Watch someone at night. You learn if there is a fox among two people, never which one.|Surveille quelqu'un la nuit. Tu sauras s'il y a un renard parmi deux personnes, jamais lequel.|Vey enn dimounn aswar. To pou kone si ena enn renar parmi de dimounn, zame kisannla.", c: "Find the foxes and vote to chase them away!|Trouve les renards et vote pour les chasser !|Trouv bann renar-la ek vote pou pouse zot!" };
      const friends = i => isF(i) && nf > 1 ? "<br>" + t("Other foxes:|Autres renards :|Lezot renar:") + " " + foxes.filter(x => x !== i).map(nm).join(" ") : "";
      const say = x => { if (o.voice) SN.speak(t(x)); };
      for (const i of all(n)) await ui.secret(i, () => ui.reveal({ kicker: nm(i), html: role(...NAME[R(i)], t(DESC[R(i)]) + friends(i), "You are|Tu es|To enn") }));
      const over = () => { const f = foxes.filter(i => alive.has(i)).length; return !f ? "c" : f >= alive.size - f ? "f" : ""; };
      const roles = () => `<div class="list">${all(n).map(i => `<div class="li ${alive.has(i) ? "" : "gone"}">${nm(i)}<b>${NAME[R(i)][0]} ${t(NAME[R(i)][1])}</b></div>`).join("")}</div>`;
      const WAKE = {
        f: "On the next screen, tap who you want to catch.|À l'écran suivant, touche celui que tu veux attraper.|Lor prosin lekran, tap lor sanla ki to anvi trape.",
        d: "On the next screen, tap who you want to protect tonight.|À l'écran suivant, touche celui que tu veux protéger cette nuit.|Lor prosin lekran, tap lor sanla ki to anvi protez aswar.",
        o: "On the next screen, tap someone to watch. The phone adds a second person.|À l'écran suivant, touche quelqu'un à surveiller. Le téléphone ajoute une deuxième personne.|Lor prosin lekran, tap lor enn dimounn pou veye. Telefonn-la azout enn deziem dimounn.",
        tired: "Your eyes are tired: no more clues. Tap anyone on the next screen, so nobody guesses your role.|Tes yeux sont fatigués : plus d'indices. Touche n'importe qui à l'écran suivant, pour cacher ton rôle.|To lizie fatige: pena indis ankor. Tap ninport kisannla lor prosin lekran, pou kasiet to rol.",
        c: "On the next screen, tap who looks like a fox to you. It's only to hide who does what.|À l'écran suivant, touche celui qui te semble être un renard. C'est juste pour cacher les rôles.|Lor prosin lekran, tap lor sanla ki kouma enn renar pou twa. Se zis pou kasiet bann rol."
      };
      for (let night = 1; ; night++) {
        SN.setStatus(t("Night {n}|Nuit {n}|Lanwit {n}", { n: night }));
        say("Night falls on the henhouse. Pass the phone quietly.|La nuit tombe sur le poulailler. Faites passer le téléphone en silence.|Lanwit tonbe lor poulaye. Pas telefonn-la trankil.");
        await ui.msg({ cls: "night", big: "🌙", title: "Night falls...|La nuit tombe...|Lanwit pe tonbe...", text: "Everyone gets the phone, one by one. The screens look the same for everybody, so nobody can guess.|Chacun prend le téléphone, un par un. Les écrans sont pareils pour tout le monde : impossible de deviner.|Sakenn pran telefonn-la, enn par enn. Bann lekran parey pou tou dimounn, alor personn pa kapav devine." });
        const bites = {}; let saved = -1;
        for (const i of U.shuffle([...alive])) await ui.secret(i, async () => {
          const r = R(i), tired = r === "o" && !looks;
          await ui.reveal({ kicker: nm(i), html: role(...NAME[r], t(WAKE[tired ? "tired" : r]) + friends(i), "🌙 You are|🌙 Tu es|🌙 To enn"), btn: "Next|Suivant|Swivan" });
          const p = await ui.pickPlayer({ kicker: "🌙", title: "Tap one person|Touche une personne|Tap lor enn dimounn", only: [...alive].filter(x => x !== i), extra: [{ id: "no", label: "😴 Nobody tonight|😴 Personne cette nuit|😴 Personn aswar" }] });
          let e = "💤", a = "Good night|Bonne nuit|Bonn nwit", b = "You chose to do nothing tonight.|Tu as choisi de ne rien faire cette nuit.|To finn swazir pa fer nanye aswar.";
          const who = p === "no" ? "" : nm(p);
          if (p !== "no") {
            b = t("You tapped {n}. Sleep well!|Tu as touché {n}. Dors bien !|To finn tap lor {n}. Dormi bien!", { n: who });
            if (r === "f") { if (isF(p)) b = t("{n} is a fox like you: nobody is caught by you tonight.|{n} est un renard comme toi : tu n'attrapes personne cette nuit.|{n} enn renar kouma twa: to pa trap personn aswar.", { n: who }); else { bites[p] = (bites[p] || 0) + 1; e = "🐾"; b = t("You go after {n}. Look innocent tomorrow!|Tu pars attraper {n}. Fais l'innocent demain !|To pe al trap {n}. Fer linosan demin!", { n: who }); } }
            else if (r === "d") { saved = p; e = "🦴"; b = t("You sleep in front of {n}'s door.|Tu dors devant la porte de {n}.|To dormi devan laport {n}.", { n: who }); }
            else if (r === "o" && !tired) {
              const left = [...alive].filter(x => x !== i && x !== p && !seen.has(x));
              if (seen.has(p) || !left.length) b = t("It is too dark around {n}. No clue tonight.|Il fait trop noir autour de {n}. Pas d'indice cette nuit.|Li tro nwar otour {n}. Pena indis aswar.", { n: who });
              else {
                const q = U.pick(left), pair = U.shuffle([p, q]).map(nm); looks--; seen.add(p); seen.add(q); e = "👀";
                a = pair.join(" + "); b = isF(p) || isF(q) ? "There is a fox here... but which one? You can't be sure!|Il y a un renard ici... mais lequel ? Impossible d'être sûr !|Ena enn renar isi... me kisannla? To pa kapav sir!" : "No fox among these two.|Pas de renard parmi ces deux-là.|Pena renar parmi sa de-la.";
              }
            }
          }
          await ui.reveal({ kicker: nm(i), html: role(e, a, b, "🌙") });
        }, "Take the phone and stay quiet.|Prends le téléphone en silence.|Pran telefonn-la, res trankil.");
        const m = Math.max(0, ...Object.values(bites)), prey = m ? +U.pick(Object.keys(bites).filter(k => bites[k] === m)) : -1;
        const lost = prey === saved ? -1 : prey; if (lost >= 0) alive.delete(lost);
        SFX.fanfare();
        // a quiet morning is never explained: the fox may have stayed home, or the dog may have helped
        say(lost < 0 ? "Good morning! Nobody disappeared last night.|Bonjour ! Personne n'a disparu cette nuit.|Bonzour! Personn pa finn disparet yer swar." : t("Good morning! {n} disappeared last night.|Bonjour ! {n} a disparu cette nuit.|Bonzour! {n} finn disparet yer swar.", { n: SN.players()[lost].n }));
        await ui.msg({ big: "☀️", kicker: "Good morning!|Bonjour !|Bonzour!", title: lost < 0 ? "Nobody disappeared!|Personne n'a disparu !|Personn pa finn disparet!" : t("{n} disappeared!|{n} a disparu !|{n} finn disparet!", { n: nm(lost) }), text: lost < 0 ? "Was the fox asleep? Did the dog help? Nobody knows...|Le renard dormait-il ? Le chien a-t-il aidé ? Mystère...|Eski renar-la ti pe dormi? Eski lisien-la finn ede? Personn pa kone..." : "You are out. Don't say your role!|Tu es éliminé. Ne dis pas ton rôle !|To finn sorti. Pa dir to rol!" });
        let w = over(); if (!w) {
          await ui.countdown({ title: "Who is the fox?|Qui est le renard ?|Kisannla renar-la?", text: "Talk, accuse, defend yourself!|Discutez, accusez, défendez-vous !|Koze, akize, defann twa!", seconds: o.mins * 60, btns: [{ id: "v", label: "👉 Vote now|👉 Voter|👉 Vote aster" }] });
          const v = await ui.pickPlayer({ title: "Who do you chase away?|Qui chassez-vous ?|Kisannla zot pouse?", text: "Point on three. Tap who got the most fingers.|Montrez du doigt à trois. Touchez celui qui a le plus de doigts.|Montre ar ledwa lor trwa. Tap lor sanla ki gagn plis ledwa.", only: [...alive], extra: [{ id: "no", label: "Nobody today|Personne aujourd'hui|Personn zordi" }] });
          if (v !== "no") { alive.delete(v); isF(v) ? SFX.good() : SFX.bad(); await ui.msg({ big: NAME[R(v)][0], title: t("{n} was: {r}|{n} était : {r}|{n} ti: {r}", { n: nm(v), r: t(NAME[R(v)][1]) }), text: isF(v) ? "Well done!|Bien joué !|Bien zwe!" : "Oh no, wrong one!|Oh non, ce n'était pas lui !|Ayo, pa ti li!" }); }
          w = over();
        }
        if (w) return finish({ title: w === "c" ? "The chickens win!|Les poules gagnent !|Bann poul gagne!" : "The foxes win!|Les renards gagnent !|Bann renar gagne!", winners: all(n).filter(i => isF(i) === (w === "f")), losers: all(n).filter(i => isF(i) !== (w === "f")), html: roles() });
      }
    }
  });

  /* ================= FAKE PAINTER ================= */
  const INK = ["#e8344e", "#1f6fd6", "#1fa866", "#e08a00", "#8b3fd1", "#0f9fa8", "#d9468f", "#7a4a21", "#17323a", "#6b8e00"];
  G.push({
    id: "painter", e: "🎨", sec: "secret", min: 4, max: 10, mins: 10,
    name: "The Fake Painter|Le faux peintre|Fos artis", tag: "One line each. One of you has no idea!|Un trait chacun. L'un de vous ne sait rien !|Enn tre sakenn. Enn parmi zot pa konn nanye!",
    how: [
      ["🤫", "Everyone sees what to draw, except the <b>fake painter</b>.|Tout le monde voit quoi dessiner, sauf le <b>faux peintre</b>.|Tou dimounn trouve ki pou desine, exsepte <b>fos artis-la</b>."],
      ["✏️", "Pass the phone. Draw <b>one line only</b> on the same picture.|Faites passer le téléphone. Dessinez <b>un seul trait</b> sur le même dessin.|Pas telefonn-la. Desinn <b>enn sel tre</b> lor mem desin."],
      ["🔁", "Go around twice.|Faites deux tours.|Fer de tour."],
      ["👉", "Point at the fake painter. If caught, they can still win by guessing the word.|Montrez du doigt le faux peintre. S'il est pris, il peut encore gagner en devinant le mot.|Montre fos artis-la ar ledwa. Si zot may li, li kapav ankor gagne si li devinn mo-la."]
    ],
    ex: "The word is HOUSE. Don't draw the whole roof! One small line is enough to show you know.|Le mot est MAISON. Ne dessine pas tout le toit ! Un petit trait suffit pour montrer que tu sais.|Mo-la li LAKAZ. Pa desinn tou twa-la! Enn ti tre ase pou montre ki to kone.",
    opts: ["rounds"],
    async run({ o, n, finish }) {
      const board = new Board();
      for (let r = 1; r <= o.rounds; r++) {
        round(r, o);
        const w = Packs.draw(Packs.pool({ level: 1, cats: ["animals", "food", "home", "transport", "nature", "clothes", "fun", "jobs", "places", "school"] }), 1, "painter")[0], fake = U.rnd(n);
        for (const i of all(n)) await ui.secret(i, () => ui.reveal({ kicker: nm(i), html: i === fake ? role("🎭", "You are the fake painter!|Tu es le faux peintre !|To mem fos artis!", t("Pretend you know. Help: it is in \"{c}\".|Fais semblant de savoir. Aide : c'est dans « {c} ».|Fer kouma dir to kone. Led: li dan \"{c}\".", { c: w.cat.e + " " + t(w.cat.name) })) : wordCard(w, { desc: false, top: "Draw this|Dessine ça|Desinn sa" }) }));
        const st = U.rnd(n), order = all(2 * n).map(k => (st + k) % n);
        const strokes = await ui.view({ cls: "drawing", body: `<p class="kicker" id="who"></p><canvas class="canvas" id="cv"></canvas><p class="lead center-text">${t("One line, without lifting your finger.|Un seul trait, sans lever le doigt.|Enn sel tre, pa lev to ledwa.")}</p>`, foot: `<button class="btn" id="next" disabled>${t("Next painter|Peintre suivant|Prosin artis")}</button>` }, (root, done) => {
          let cv = root.querySelector("#cv"), k = 0, pad; const base = [], who = root.querySelector("#who"), nx = root.querySelector("#next");
          const turn = () => {
            const p = order[k]; who.innerHTML = `<span style="color:${INK[p]}">●</span> ${nm(p)} · ${k + 1}/${order.length}`; nx.disabled = true;
            const c = cv.cloneNode(false); cv.replaceWith(c); cv = c;
            pad = SN.kit.pad(c, { color: INK[p], maxStrokes: 1, base, onStroke: m => { nx.disabled = m < 1; } });
          };
          nx.onclick = () => { base.splice(0, base.length, ...pad.strokes); SFX.tap(); ++k >= order.length ? done(base.slice()) : turn(); };
          turn();
        });
        await ui.view({ body: `<div class="stack"><p class="kicker">${t("The picture|Le dessin|Desin-la")}</p><canvas class="canvas" id="cv"></canvas><p class="lead center-text">${t("Who didn't know the word?|Qui ne connaissait pas le mot ?|Kisannla pa ti konn mo-la?")}</p></div>`, foot: `<button class="btn" data-go="ok">👉 ${t("Vote|Voter|Vote")}</button>` }, root => SN.kit.paint(root.querySelector("#cv"), strokes));
        const v = await ui.pickPlayer({ title: "Who is the fake painter?|Qui est le faux peintre ?|Kisannla fos artis-la?", extra: [{ id: "tie", label: "We don't agree|On n'est pas d'accord|Nou pa dakor" }] });
        const snap = board.snapshot(); let msg = "The fake painter fooled you!|Le faux peintre vous a eus !|Fos artis-la finn may zot!", win = v !== fake;
        if (!win) {
          win = await ui.choose({ kicker: nm(fake), title: "Caught! What was the word?|Attrapé ! C'était quel mot ?|Finn may twa! Ki mo ti ete?", text: "Say it out loud first, then open the card.|Dis-le d'abord à voix haute, puis ouvre la carte.|Dir li for avan, apre ouver kart-la.", options: [{ id: "x", emoji: "👀", label: "Show the word|Montrer le mot|Montre mo-la", cls: "big" }] }) && await ui.choose({ title: "Was the guess right?|La réponse était-elle bonne ?|Eski repons-la ti bon?", html: `<div class="show">${wordCard(w)}</div>`, cols: 2, options: [{ id: "y", label: "✅ Yes|✅ Oui|✅ Wi" }, { id: "n", label: "❌ No|❌ Non|❌ Non" }] }) === "y";
          msg = win ? "Good guess! The fake painter wins.|Bien deviné ! Le faux peintre gagne.|Bien devine! Fos artis-la gagne." : "Well done, the painters win!|Bravo, les peintres gagnent !|Bravo, bann artis gagne!";
        }
        if (win) { board.add(fake, 2); SFX.bad(); } else { all(n).filter(i => i !== fake).forEach(i => board.add(i, 1)); SFX.good(); }
        await ui.msg({ kicker: t("It was {n}|C'était {n}|Li ti {n}", { n: nm(fake) }), title: msg, center: false, html: `<div class="show">${wordCard(w, { desc: false })}</div>${board.html(snap)}`, btn: r < o.rounds ? NEXT : END });
      }
      return finish({ board });
    }
  });
})();
