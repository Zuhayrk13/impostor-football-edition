/* Move and play: reflexes, memory, hiding, photos */
(() => {
  "use strict";
  const G = window.LAKAZ_GAMES = window.LAKAZ_GAMES || [];
  const { U, t, SFX, ui, nm, wt, Packs, Board, kit } = SN;
  const F = window.FAMILY, esc = U.esc, all = n => U.range(n);
  const NEXT = "Next|Suivant|Swivan";
  const later = (f, ms) => { const h = setTimeout(f, ms); SN.onCleanup(() => clearTimeout(h)); return h; };

  /* ================= MEMORY PAIRS ================= */
  G.push({
    id: "memory", e: "🃏", sec: "action", min: 1, max: 8, mins: 5, kid: true, fresh: true,
    name: "Memory Pairs|Le Memory|Zwe memwar", tag: "Where was the other turtle?|Où était l'autre tortue ?|Kot ti ete lot torti-la?",
    how: [
      ["👆", "On your turn, tap <b>two cards</b> to turn them over.|À ton tour, touche <b>deux cartes</b> pour les retourner.|Kan to tour, tap lor <b>de kart</b> pou retourn zot."],
      ["🎉", "Are they the same? You win the pair and <b>play again</b>.|Elles sont pareilles ? Tu gagnes la paire et tu <b>rejoues</b>.|Zot parey? To gagn per-la ek to <b>zwe ankor</b>."],
      ["🧠", "Not the same? Remember where they are, then pass the phone.|Pas pareilles ? Retiens où elles sont, puis passe le téléphone.|Pa parey? Rapel kot zot ete, apre pas telefonn-la."],
      ["🌍", "Want to learn? Choose \"Picture and word\" to match 🐢 with its name.|Envie d'apprendre ? Choisis « Image et mot » pour associer 🐢 et son nom.|Anvi aprann? Swazir \"Zimaz ek mo\" pou met 🐢 ansam ar so nom."]
    ],
    ex: "You turn over 🐢 and 🍌. Too bad! But later you see another 🐢... and you remember!|Tu retournes 🐢 et 🍌. Dommage ! Mais plus tard tu vois un autre 🐢... et tu t'en souviens !|To retourn 🐢 ek 🍌. Domaz! Me plitar to trouv enn lot 🐢... ek to rapel!",
    opts: [{ id: "pairs", label: "Pairs|Paires|Per", type: "choice", def: 8, choices: [[6, "6 🧸"], [8, "8"], [10, "10"], [12, "12 🧠"]] },
      { id: "mode", label: "Cards|Cartes|Kart", type: "choice", def: "p", choices: [["p", "🐢 + 🐢"], ["k", "🐢 + Kreol"], ["f", "🐢 + Français"], ["e", "🐢 + English"]] }],
    async run({ o, n, finish }) {
      const li = { k: 2, f: 1, e: 0 }[o.mode], ws = SN.uniq(Packs.draw(SN.uniq(U.shuffle(Packs.pool({ level: 1, cats: ["animals", "food", "home", "transport", "clothes", "nature", "fun"] }).filter(w => w.w.every(x => x.length <= 10)))), o.pairs, "memory"));
      const cards = U.shuffle(ws.flatMap((w, i) => [{ i, h: `<i>${w.e}</i>` }, { i, h: li == null ? `<i>${w.e}</i>` : `<span>${esc(w.w[li])}</span>` }])), board = new Board(), done = new Set(); let p = U.rnd(n);
      await ui.view({ cls: "mem", body: `<div class="turn" id="who"></div><div class="mem-grid c${o.pairs > 8 ? 5 - (o.pairs === 12) : 4}">${cards.map((c, k) => `<button class="mc" data-k="${k}" aria-label="${k + 1}"><span class="mc-in"><span class="mc-b"></span><span class="mc-f">${c.h}</span></span></button>`).join("")}</div><div class="mini-sc" id="sc"></div>` }, (root, end) => {
        const el = [...root.querySelectorAll(".mc")]; let up = [], busy = false;
        const head = () => { root.querySelector("#who").innerHTML = t("{n}, your turn!|{n}, à toi !|{n}, to tour!", { n: nm(p) }); root.querySelector("#sc").innerHTML = all(n).map(i => `<span class="${i === p ? "on" : ""}">${nm(i)} <b>${board.pts[i]}</b></span>`).join(""); };
        head();
        el.forEach((b, k) => b.onclick = () => {
          if (busy || up.includes(k) || done.has(k)) return;
          up.push(k); b.classList.add("up"); SFX.tap();
          if (up.length < 2) return;
          busy = true; const [a, c] = up;
          if (cards[a].i === cards[c].i) later(() => { [a, c].forEach(x => { done.add(x); el[x].classList.add("won"); }); board.add(p); SFX.good(); SN.speak(ws[cards[a].i].w[li ?? SN.L.cur], li ?? SN.L.cur); up = []; busy = false; head(); if (done.size === cards.length) later(end, 1200); }, 450);
          else later(() => { [a, c].forEach(x => el[x].classList.remove("up")); SFX.tock(); up = []; busy = false; p = (p + 1) % n; head(); }, 1300);
        });
      });
      return finish(n === 1 ? { title: "All found! Well done!|Tout trouvé ! Bravo !|Tou finn trouve! Bravo!" } : { board });
    }
  });

  /* ================= FOLLOW THE LIGHTS ================= */
  G.push({
    id: "lights", e: "🚦", sec: "action", min: 1, max: 12, mins: 5, kid: true, fresh: true,
    name: "Follow the Lights|Suis les lumières|Swiv lalimier", tag: "Red, blue, blue, yellow... then what?|Rouge, bleu, bleu, jaune... et après ?|Rouz, ble, ble, zonn... apre ki?",
    how: [
      ["👀", "Watch the colours light up and listen.|Regarde les couleurs s'allumer et écoute.|Get bann kouler-la alime ek ekoute."],
      ["👆", "Tap the colours in the <b>same order</b>.|Touche les couleurs dans le <b>même ordre</b>.|Tap bann kouler dan <b>mem lord</b>."],
      ["➕", "Each time there is <b>one more</b> colour. Pass the phone to the next player.|À chaque fois, il y a <b>une couleur de plus</b>. Passe le téléphone au suivant.|Sak fwa ena <b>enn kouler anplis</b>. Pas telefonn-la ar prosin zwer."],
      ["💔", "A mistake? You're out. The last one wins!|Une erreur ? Tu es éliminé. Le dernier gagne !|Enn erer? To sorti. Dernie-la gagne!"]
    ],
    ex: "The phone shows 🔴 🔵. You tap 🔴 🔵. Now it shows 🔴 🔵 🟢 to your brother.|Le téléphone montre 🔴 🔵. Tu touches 🔴 🔵. Puis il montre 🔴 🔵 🟢 à ton frère.|Telefonn-la montre 🔴 🔵. To tap 🔴 🔵. Aster li montre 🔴 🔵 🟢 to frer.",
    async run({ n, finish }) {
      const seq = [U.rnd(4), U.rnd(4)], alive = all(n); let k = U.rnd(n), best = 0;
      while (alive.length > (n === 1 ? 0 : 1)) {
        k %= alive.length; const p = alive[k]; seq.push(U.rnd(4));
        SN.setStatus(t("{n} colours|{n} couleurs|{n} kouler", { n: seq.length }));
        if (n > 1) await ui.msg({ big: `<div class="avatar xl">${SN.players()[p].a}</div>`, title: t("{n}, your turn!|{n}, à toi !|{n}, to tour!", { n: nm(p) }), text: t("{n} colours to remember|{n} couleurs à retenir|{n} kouler pou rapel", { n: seq.length }), btn: "Ready|Prêt|Pare" });
        const ok = await ui.view({ body: `<div class="center"><p class="kicker" id="m">${t("Watch...|Regarde...|Gete...")}</p><div class="lights">${[0, 1, 2, 3].map(i => `<button class="lt l${i}" data-l="${i}" aria-label="${i + 1}"></button>`).join("")}</div></div>` }, (root, done) => {
          const L = [...root.querySelectorAll(".lt")], m = root.querySelector("#m"), F0 = [262, 330, 392, 523]; let i = 0, open = false;
          const flash = (x, ms) => { L[x].classList.add("lit"); SFX.note(F0[x]); later(() => L[x].classList.remove("lit"), ms); };
          const step = Math.max(380, 720 - seq.length * 25);
          seq.forEach((x, j) => later(() => flash(x, step * .7), 500 + j * step));
          later(() => { open = true; m.textContent = t("Your turn!|À toi !|To tour!"); }, 500 + seq.length * step);
          L.forEach((b, x) => b.onpointerdown = e => { e.preventDefault(); if (!open) return; flash(x, 180); if (x !== seq[i]) { open = false; SFX.bad(); L[seq[i]].classList.add("hintl"); m.textContent = t("Oh no!|Oh non !|Ayo!"); later(() => done(false), 1100); } else if (++i === seq.length) { open = false; m.textContent = t("Perfect!|Parfait !|Parfe!"); SFX.good(); later(() => done(true), 700); } });
        });
        if (ok) { best = seq.length; k++; } else if (n > 1) { alive.splice(k, 1); await ui.msg({ big: "👋", title: t("{n} is out|{n} est éliminé|{n} finn sorti", { n: nm(p) }), text: t("Still playing: {x}|Encore en jeu : {x}|Ankor dan zwe: {x}", { x: alive.map(nm).join(" ") }), btn: NEXT }); } else alive.pop();
      }
      return finish(n === 1 ? { title: t("You remembered {n} colours!|Tu as retenu {n} couleurs !|To finn rapel {n} kouler!", { n: best }) } : { winners: alive, losers: all(n).filter(i => i !== alive[0]), text: t("Longest: {n} colours|Record : {n} couleurs|Rekor: {n} kouler", { n: best }) });
    }
  });

  /* ================= HIDE AND SEEK ================= */
  const MAPS = [[["🛏️", "Under the bed|Sous le lit|Anba lili"], ["🚪", "Behind the door|Derrière la porte|Deryer laport"], ["🛁", "In the bath|Dans la baignoire|Dan bin"], ["🛋️", "Behind the sofa|Derrière le canapé|Deryer kanape"], ["🧺", "In the laundry basket|Dans le panier à linge|Dan panie linz"], ["🌳", "Behind the tree|Derrière l'arbre|Deryer pie"], ["🚗", "In the car|Dans la voiture|Dan loto"], ["🧥", "In the wardrobe|Dans l'armoire|Dan larmwar"], ["🍽️", "Under the table|Sous la table|Anba latab"]],
    [["🌴", "Behind the coconut tree|Derrière le cocotier|Deryer kokotie"], ["⛵", "In the boat|Dans le bateau|Dan bato"], ["☂️", "Under the umbrella|Sous le parasol|Anba parasol"], ["🏰", "Behind the sand castle|Derrière le château de sable|Deryer sato disab"], ["🪨", "Behind the rock|Derrière le rocher|Deryer ros"], ["🌊", "In the waves|Dans les vagues|Dan bann vag"], ["🧺", "Behind the picnic|Derrière le pique-nique|Deryer piknik"], ["🍦", "Behind the ice cream seller|Derrière le marchand de glaces|Deryer marsan sorbe"], ["🚗", "In the car|Dans la voiture|Dan loto"]],
    [["🚪", "Behind the door|Derrière la porte|Deryer laport"], ["📚", "Behind the books|Derrière les livres|Deryer bann liv"], ["🪑", "Under the desk|Sous le bureau|Anba biro"], ["🌳", "Behind the big tree|Derrière le grand arbre|Deryer gran pie"], ["🚌", "In the school bus|Dans le bus scolaire|Dan bis lekol"], ["🚽", "In the toilets|Dans les toilettes|Dan twalet"], ["🧥", "Behind the coats|Derrière les manteaux|Deryer bann manto"], ["⚽", "Behind the goal|Derrière le but|Deryer gol"], ["🍱", "In the canteen|À la cantine|Dan lakantinn"]],
    [["🛒", "In a trolley|Dans un caddie|Dan enn saryo"], ["🍉", "Behind the watermelons|Derrière les pastèques|Deryer bann melondo"], ["🐟", "Behind the fish|Derrière le poisson|Deryer pwason"], ["🧅", "Under the onions|Sous les oignons|Anba zwayon"], ["👗", "Behind the dresses|Derrière les robes|Deryer bann rob"], ["🚚", "In the lorry|Dans le camion|Dan kamion"], ["🧺", "In a basket|Dans un panier|Dan enn panie"], ["🌶️", "Behind the chillies|Derrière les piments|Deryer bann piman"], ["🥖", "Behind the bread|Derrière le pain|Deryer dipin"]]];
  const WHERE = [["🏠", "in the house|dans la maison|dan lakaz"], ["🏖️", "at the beach|à la plage|lor laplaz"], ["🏫", "at school|à l'école|dan lekol"], ["🛒", "at the market|au bazar|dan bazar"]];
  G.push({
    id: "hide", e: "🙈", sec: "action", min: 2, max: 12, mins: 5, kid: true, fresh: true,
    name: "Hide and Seek|Cache-cache|Kasiet", tag: "Hide in the phone's house!|Cache-toi dans la maison du téléphone !|Kasiet dan lakaz telefonn-la!",
    how: [
      ["🙈", "One person chooses a <b>hiding place</b> in the house, in secret.|Une personne choisit une <b>cachette</b> dans la maison, en secret.|Enn dimounn swazir enn <b>plas pou kasiet</b> dan lakaz-la, an sekre."],
      ["🔍", "The others look for them. One after the other, tap <b>one place</b>.|Les autres cherchent. Chacun son tour, touchez <b>un endroit</b>.|Lezot rod li. Sakenn so tour, tap lor <b>enn plas</b>."],
      ["⭐", "Found! The seeker gets 2 points. Each empty place gives 1 point to the hider.|Trouvé ! Celui qui trouve gagne 2 points. Chaque endroit vide donne 1 point à celui qui se cache.|Finn trouve! Sanla ki trouve gagn 2 pwin. Sak plas vid donn 1 pwin sanla ki pe kasiet."],
      ["🔁", "Then someone else hides.|Ensuite, quelqu'un d'autre se cache.|Apre, enn lot dimounn kasiet."]
    ],
    ex: "Ali hides under the bed. Mum opens the wardrobe: empty! Leo looks under the bed: found!|Ali se cache sous le lit. Maman ouvre l'armoire : vide ! Léo regarde sous le lit : trouvé !|Ali kasiet anba lili. Mama ouver larmwar: vid! Leo get anba lili: finn trouve!",
    opts: [{ like: "rounds", def: 1, max: 4, label: "Turns to hide for each person|Tours de cachette par personne|Tour pou kasiet pou sakenn" }],
    async run({ o, n, finish }) {
      const board = new Board(), st = U.rnd(n);
      for (let r = 0; r < o.rounds * n; r++) {
        const mp = r % MAPS.length, SPOT = MAPS[mp], h = (st + r) % n, seek = all(n - 1).map(k => (h + 1 + k) % n);
        SN.setStatus(t("Turn {a} of {b}|Tour {a} sur {b}|Tour {a} lor {b}", { a: r + 1, b: o.rounds * n }));
        const at = +await ui.secret(h, () => ui.choose({ kicker: nm(h), title: t("You hide {w}. Where?|Tu te caches {w}. Où ?|To kasiet {w}. Kot sa?", { w: t(WHERE[mp][1]) }), cols: 3, options: SPOT.map((s, i) => ({ id: String(i), emoji: s[0], label: s[1], cls: "spot" })) }));
        const gone = new Set(); let found = -1; const looks = Math.min(6, Math.max(4, seek.length));
        await ui.msg({ big: WHERE[mp][0], title: "8, 9, 10... here we come!|8, 9, 10... on arrive !|8, 9, 10... nou vini!", text: t("{n} is hiding. You can look in {k} places.|{n} se cache. Vous pouvez regarder {k} endroits.|{n} pe kasiet. Zot kapav get {k} plas.", { n: nm(h), k: looks }) });
        for (let k = 0; k < looks && found < 0; k++) {
          const p = seek[k % seek.length];
          const x = +await ui.choose({ kicker: `🔍 ${k + 1} / ${looks}`, title: t("{n}, where do you look?|{n}, où regardes-tu ?|{n}, kot to gete?", { n: nm(p) }), cols: 3, options: SPOT.map((s, i) => ({ id: String(i), emoji: gone.has(i) ? "💨" : s[0], label: s[1], cls: "spot", disabled: gone.has(i) })) });
          if (x === at) { found = p; board.add(p, 2); SFX.fanfare(); } else { gone.add(x); board.add(h); SFX.bad(); await ui.msg({ big: SPOT[x][0], title: "Empty!|Vide !|Vid!", text: SPOT[x][1], btn: NEXT }); }
        }
        await ui.msg({ big: found >= 0 ? "🎉" : "😎", title: found >= 0 ? t("{a} found {b}!|{a} a trouvé {b} !|{a} finn trouv {b}!", { a: nm(found), b: nm(h) }) : t("Nobody found {b}!|Personne n'a trouvé {b} !|Personn pa finn trouv {b}!", { b: nm(h) }), text: `${SPOT[at][0]} ${t(SPOT[at][1])}`, center: false, html: board.html(), btn: r < o.rounds * n - 1 ? NEXT : "See the winner|Voir le gagnant|Get gagnan" });
      }
      return finish({ board });
    }
  });

  /* ================= DON'T WAKE THE BABY ================= */
  G.push({
    id: "baby", e: "👶", sec: "action", min: 2, max: 20, mins: 5, kid: true,
    name: "Don't Wake the Baby!|Ne réveille pas bébé !|Pa lev tibaba-la!", tag: "The phone is asleep. Shhh...|Le téléphone dort. Chut...|Telefonn-la pe dormi. Shhh...",
    how: [
      ["👶", "The phone is a <b>sleeping baby</b>. Hold it very gently, flat on your hand.|Le téléphone est un <b>bébé qui dort</b>. Tiens-le très doucement, à plat dans ta main.|Telefonn-la li enn <b>tibaba ki pe dormi</b>. Tini li bien dousman, plat lor to lame."],
      ["🤸", "Do the little task on the screen, then <b>pass the baby</b>.|Fais la petite action à l'écran, puis <b>passe le bébé</b>.|Fer ti zafer ki lor lekran, apre <b>pas tibaba-la</b>."],
      ["😭", "Move too fast and the baby cries! You lose a point.|Si tu bouges trop vite, le bébé pleure ! Tu perds un point.|Si to bouz tro vit, tibaba-la plore! To perdi enn pwin."],
      ["😴", "The baby sleeps more and more lightly. Be careful!|Le bébé dort de plus en plus légèrement. Attention !|Tibaba-la dormi pli an pli lezer. Fer atansion!"]
    ],
    ex: "\"Stand on one leg\"... easy... easy... and you pass the baby to Grandpa. Phew!|« Tiens sur une jambe »... doucement... et tu passes le bébé à Papi. Ouf !|\"Dibout lor enn sel lipie\"... dousman... ek to pas tibaba-la ar Granpapa. Ouf!",
    opts: [{ id: "k", label: "Number of passes|Nombre de passages|Kantite pasaz", type: "step", min: 8, max: 30, step: 2, def: 12 }],
    async run({ o, n, finish }) {
      ui.view({ body: `<div class="center"><div class="big-e">😴</div></div>` }).catch(() => {});
      await kit.motionPermission(); let works = false;
      const sense = e => { const a = e.acceleration || e.accelerationIncludingGravity; if (a && a.x != null) works = true; };
      window.addEventListener("devicemotion", sense); try { await ui.sleep(1200); } finally { window.removeEventListener("devicemotion", sense); }
      if (!works) { await ui.msg({ big: "📱", title: "This device can't feel movement|Cet appareil ne sent pas les mouvements|Sa laparey-la pa santi mouvman", text: "This game needs a phone with a motion sensor.|Ce jeu a besoin d'un téléphone avec capteur de mouvement.|Sa zwe-la bizin enn telefonn ki santi mouvman.", btn: "Back|Retour|Retourne" }); return "lobby"; }
      const cry = all(n).map(() => 0); let p = U.rnd(n);
      for (let k = 0; k < o.k; k++, p = (p + 1) % n) {
        SN.setStatus(`${k + 1} / ${o.k}`);
        const lim = 8 - 4.4 * k / o.k, task = U.pick(F.TASKS);
        const woke = await ui.view({ cls: "night", body: `<div class="center"><p class="kicker">${t("Gently...|Doucement...|Dousman...")}</p><h2 class="title">${nm(p)}</h2><div class="baby" id="b">😴</div><div class="meter"><i id="m"></i></div><div class="big-card">${t(task)}</div></div>`, foot: `<button class="btn" data-go="ok">${t("Done, I pass the baby|C'est fait, je passe le bébé|Fini, mo pas tibaba-la")}</button>` }, (root, done) => {
          const bar = root.querySelector("#m"), t0 = Date.now(); let lv = 0, stop = false;
          const h = e => {
            if (stop) return; const a = e.acceleration && e.acceleration.x != null ? e.acceleration : null, g = e.accelerationIncludingGravity;
            const f = a ? Math.hypot(a.x, a.y, a.z) : g ? Math.abs(Math.hypot(g.x, g.y, g.z) - 9.81) : 0;
            lv = Math.max(f, lv * .9); bar.style.width = Math.min(100, lv / lim * 100) + "%";
            if (f > lim && Date.now() - t0 > 700) { stop = true; SFX.siren(); SN.vibrate([300, 100, 300]); root.querySelector("#b").textContent = "😭"; later(() => done("woke"), 1200); }
          };
          window.addEventListener("devicemotion", h); SN.onCleanup(() => window.removeEventListener("devicemotion", h));
        }) === "woke";
        if (woke) { cry[p]++; await ui.msg({ big: "😭", title: t("{n} woke the baby!|{n} a réveillé le bébé !|{n} finn lev tibaba-la!", { n: nm(p) }), text: "Everyone, sing a little lullaby... Shhh.|Tout le monde chante une petite berceuse... Chut.|Tou dimounn sant enn ti sante pou li dormi... Shhh.", btn: "He's asleep again|Il dort encore|Linn redormi" }); }
      }
      const m = Math.min(...cry), M = Math.max(...cry), any = m !== M;
      return finish({ title: M === 0 ? "The baby is still sleeping! 😴|Le bébé dort toujours ! 😴|Tibaba-la ankor pe dormi! 😴" : "", winners: any ? all(n).filter(i => cry[i] === m) : [], losers: any ? all(n).filter(i => cry[i] === M) : [], html: `<div class="list">${all(n).map(i => `<div class="li">${nm(i)}<b>${"😭".repeat(cry[i]) || "😇"}</b></div>`).join("")}</div>` });
    }
  });

  /* ================= PHOTO HUNT ================= */
  G.push({
    id: "photo", e: "📸", sec: "action", min: 2, max: 10, mins: 8, kid: true,
    name: "Photo Hunt|Chasse aux photos|Lasas foto", tag: "Run, find it, take the picture!|Cours, trouve, prends la photo !|Galoupe, trouve, tir foto-la!",
    how: [
      ["🔍", "The phone asks for a photo, like \"Something red\".|Le téléphone demande une photo, par exemple « Quelque chose de rouge ».|Telefonn-la demann enn foto, par exanp \"Enn zafer rouz\"."],
      ["🏃", "One after the other, take the phone and make your photo before the time runs out.|Chacun son tour, prends le téléphone et fais ta photo avant la fin du temps.|Sakenn so tour, pran telefonn-la ek tir to foto avan letan fini."],
      ["🖼️", "Look at all the photos together.|Regardez toutes les photos ensemble.|Get tou bann foto ansam."],
      ["🗳️", "Vote in secret for the best one. Photos are not saved.|Votez en secret pour la meilleure. Les photos ne sont pas gardées.|Vot an sekre pou pli zoli-la. Bann foto-la pa garde."]
    ],
    ex: "\"Something round\": Mum takes a plate, Leo takes... Dad's belly!|« Quelque chose de rond » : Maman photographie une assiette, Léo... le ventre de Papa !|\"Enn zafer ron\": Mama tir foto enn lasiet, Leo tir foto... vant Papa!",
    opts: [{ like: "rounds", def: 2, max: 6 }, { id: "secs", label: "Time to find it|Temps pour trouver|Letan pou trouve", type: "step", min: 20, max: 90, step: 10, def: 40, unit: " s" }],
    async run({ o, n, finish }) {
      const board = new Board(), qs = Packs.draw(F.PHOTO, o.rounds, "photo"); let cam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
      for (let r = 0; r < qs.length; r++) {
        SN.setStatus(`${r + 1} / ${qs.length}`); const pics = [];
        await ui.msg({ big: "📸", title: qs[r], text: "Everyone has to photograph this!|Chacun doit photographier ça !|Sakenn bizin tir foto sa!" });
        for (const i of all(n)) await ui.secret(i, async () => {
          if (!cam) { await ui.msg({ big: "🔍", title: qs[r], text: "No camera? Show it to everyone instead!|Pas d'appareil photo ? Montre-le à tout le monde !|Pena kamera? Montre li tou dimounn!", btn: "Done|Fait|Fini" }); return; }
          pics[i] = await ui.view({ body: `<div class="stack"><p class="kicker">${t(qs[r])} · <span id="cl">${o.secs}</span> s</p><div class="cam"><video id="v" playsinline autoplay muted></video></div><p class="err" id="err"></p></div>`, foot: `<div class="btn-row"><button class="btn ghost" id="flip">🔄 ${t("Turn|Tourner|Vire")}</button><button class="btn" id="snap" disabled>📸 ${t("Take it!|Photo !|Tir li!")}</button></div>` }, (root, done) => {
            const v = root.querySelector("#v"), err = root.querySelector("#err"), snap = root.querySelector("#snap"); let s = null, face = "environment", closed = false;
            const stop = () => { if (s) s.getTracks().forEach(x => x.stop()); s = null; }; SN.onCleanup(() => { closed = true; stop(); });
            const start = async () => {
              stop(); snap.disabled = true;
              try { const x = await navigator.mediaDevices.getUserMedia({ video: { facingMode: face }, audio: false }); if (closed) return x.getTracks().forEach(y => y.stop()); s = x; v.srcObject = x; v.style.transform = face === "user" ? "scaleX(-1)" : "none"; snap.disabled = false; }
              catch { if (closed) return; if (face !== "user") { face = "user"; return start(); } cam = false; err.textContent = t("The camera doesn't open.|L'appareil photo ne s'ouvre pas.|Kamera-la pa ouver."); later(() => done(null), 1800); }
            };
            const grab = () => { if (!s || !v.videoWidth) return null; const k = 480 / Math.max(v.videoWidth, v.videoHeight), c = document.createElement("canvas"); c.width = v.videoWidth * k; c.height = v.videoHeight * k; const x = c.getContext("2d"); if (face === "user") { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(v, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .75); };
            root.querySelector("#flip").onclick = () => { face = face === "user" ? "environment" : "user"; start(); };
            snap.onclick = () => { SFX.reveal(); SN.vibrate(40); done(grab()); };
            ui.timer(o.secs, { onTick: l => { root.querySelector("#cl").textContent = Math.ceil(l); }, onEnd: () => done(grab()) }); start();
          });
        }, "Get ready to run!|Prépare-toi à courir !|Prepar twa pou galoupe!");
        const gal = `<div class="gallery">${all(n).map(i => `<figure>${pics[i] ? `<img src="${pics[i]}" alt="">` : `<div class="nopic">🙈</div>`}<figcaption>${nm(i)}</figcaption></figure>`).join("")}</div>`;
        await ui.msg({ title: qs[r], center: false, html: gal, btn: "🗳️ Vote|🗳️ Voter|🗳️ Vote" });
        const v = await ui.secretVote({ voters: all(n), title: "Which photo is the best?|Quelle est la meilleure photo ?|Ki foto pli zoli?" }), snap = board.snapshot(); v.forEach((x, i) => board.add(i, x)); SFX.fanfare();
        await ui.msg({ title: qs[r], center: false, html: gal + board.html(snap), btn: r < qs.length - 1 ? NEXT : "See the winner|Voir le gagnant|Get gagnan" });
      }
      return finish({ board });
    }
  });

  /* ================= MAGIC FINGER ================= */
  const FC = ["#e8344e", "#1f6fd6", "#ffc21a", "#1fa866", "#8b3fd1", "#e85d1c", "#0f9fa8", "#d9468f", "#7a4a21", "#17323a"];
  G.push({
    id: "finger", e: "☝️", sec: "action", min: 1, max: 20, mins: 1, kid: true, tool: true,
    name: "Magic Finger|Le doigt magique|Ledwa mazik", tag: "Who starts? Who does the dishes?|Qui commence ? Qui fait la vaisselle ?|Kisannla koumanse? Kisannla lav lavesel?",
    how: [
      ["☝️", "Everyone puts <b>one finger</b> on the screen and leaves it there.|Chacun pose <b>un doigt</b> sur l'écran et ne bouge plus.|Sakenn poz <b>enn ledwa</b> lor lekran-la ek pa bouze."],
      ["⏳", "Wait 3 seconds...|Attendez 3 secondes...|Atann 3 segonn..."],
      ["👑", "The phone chooses <b>one person</b>, or makes <b>two teams</b>.|Le téléphone choisit <b>une personne</b>, ou fait <b>deux équipes</b>.|Telefonn-la swazir <b>enn dimounn</b>, ouswa li fer <b>de lekip</b>."]
    ],
    ex: "Nobody wants to wash the dishes? Put your fingers down. The phone decides, no arguing!|Personne ne veut faire la vaisselle ? Posez vos doigts. Le téléphone décide, on ne discute pas !|Personn pa le lav lavesel? Poz zot ledwa. Telefonn-la deside, pa dispite!",
    opts: [{ id: "mode", label: "The phone chooses|Le téléphone choisit|Telefonn-la swazir", type: "choice", def: "one", choices: [["one", "👑 One person|👑 Une personne|👑 Enn dimounn"], ["two", "🔴🔵 Two teams|🔴🔵 Deux équipes|🔴🔵 De lekip"]] }],
    async run({ o }) {
      for (;;) {
        await ui.view({ cls: "touch", noHeader: true, body: `<div class="ft" id="ft"><button class="round" id="q" aria-label="${t("Quit|Quitter|Kite")}">✕</button><p id="m">${t("Put your fingers here!|Posez vos doigts ici !|Poz zot ledwa isi!")}</p></div>` }, (root, done) => {
          const A = root.querySelector("#ft"), m = root.querySelector("#m"), T = new Map(); let wait = null, fin = false, c = 0;
          root.querySelector("#q").onclick = () => SN.getHeader().onQuit();
          SN.onCleanup(() => clearTimeout(wait));
          const arm = () => { clearTimeout(wait); if (fin) return; if (T.size >= 2) { m.textContent = t("Don't move...|Ne bougez plus...|Pa bouze..."); wait = setTimeout(pick, 3000); } else m.textContent = T.size ? t("One more finger...|Encore un doigt...|Ankor enn ledwa...") : t("Put your fingers here!|Posez vos doigts ici !|Poz zot ledwa isi!"); };
          const pick = () => {
            fin = true; const ids = U.shuffle([...T.keys()]); SFX.fanfare(); SN.vibrate([80, 40, 160]);
            if (o.mode === "one") { ids.forEach((id, k) => T.get(id).classList.add(k ? "out" : "hot")); T.get(ids[0]).textContent = "👑"; m.textContent = t("You!|Toi !|Twa!"); }
            else { ids.forEach((id, k) => { const e = T.get(id); e.style.setProperty("--fc", k % 2 ? "#1f6fd6" : "#e8344e"); e.classList.add("hot"); }); m.textContent = "🔴 🔵"; }
            later(() => done(), 2600);
          };
          A.addEventListener("pointerdown", e => { if (e.target.closest("#q") || fin || T.size >= 10) return; e.preventDefault(); const d = document.createElement("div"); d.className = "ft-dot"; d.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--fc:${FC[c++ % 10]}`; A.appendChild(d); T.set(e.pointerId, d); try { A.setPointerCapture(e.pointerId); } catch {} SFX.tap(); arm(); });
          A.addEventListener("pointermove", e => { const d = T.get(e.pointerId); if (d) { d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px"; } });
          ["pointerup", "pointercancel"].forEach(x => A.addEventListener(x, e => { const d = T.get(e.pointerId); if (!d || fin) return; d.remove(); T.delete(e.pointerId); arm(); }));
          A.addEventListener("contextmenu", e => e.preventDefault());
        });
        const r = await ui.msg({ big: "☝️", title: "Again?|Encore ?|Ankor?", btns: [{ id: "a", label: "🔁 Yes!|🔁 Oui !|🔁 Wi!" }, { id: "hub", label: "🏠 Other games|🏠 Autres jeux|🏠 Lot zwe" }] });
        if (r !== "a") return r;
      }
    }
  });
})();
