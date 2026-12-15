/* Opinions & Debates games */
(() => {
  "use strict";
  const G = window.SN_GAMES = window.SN_GAMES || [];
  const { U, SFX, kit } = SN;
  const esc = U.esc;

  /* ======================= PITCH DIAL ======================= */
  const SPECTRA = {
    football: [
      ["Overrated", "Underrated"], ["Dirty player", "Clean player"], ["Flop signing", "Legendary signing"], ["Boring team", "Entertaining team"],
      ["Sunday league", "World class"], ["Bad haircut", "Iconic haircut"], ["Forgettable goal", "Iconic goal"], ["Clueless manager", "Genius manager"],
      ["Tiny club", "Massive club"], ["Ugly kit", "Beautiful kit"], ["Bargain", "Daylight robbery"], ["Ice cold", "Hot-headed"],
      ["Bottle job", "Big-game player"], ["Hated by fans", "Loved by fans"], ["Awful pundit", "Brilliant pundit"], ["Slow", "Rapid"],
      ["Penalty disaster", "Penalty king"], ["Quiet celebration", "Unhinged celebration"], ["Ugly stadium", "Stunning stadium"], ["Easy away day", "Terrifying away day"],
      ["Friendly rivalry", "Pure hatred"], ["Forgotten already", "Remembered forever"], ["Glass bones", "Never injured"], ["Tactical genius", "Just vibes"],
      ["Would walk into any team", "Wouldn't get in my five-a-side"], ["Shy", "Loves the camera"], ["Bad role model", "Perfect role model"], ["Boring final", "Classic final"]
    ],
    general: [
      ["Cold", "Hot"], ["Terrible film", "Masterpiece"], ["Breakfast food", "Dinner food"], ["Useless superpower", "Incredible superpower"],
      ["Smells awful", "Smells amazing"], ["Cheap", "Expensive"], ["Normal pet", "Weird pet"], ["Not scary", "Terrifying"], ["Easy job", "Hard job"],
      ["Unhealthy", "Healthy"], ["Boring hobby", "Exciting hobby"], ["Kids' film", "Grown-up film"], ["Tune", "Banger"], ["Tastes bad", "Tastes amazing"],
      ["Weak animal", "Strong animal"], ["Useless invention", "Essential invention"], ["Mild", "Spicy"], ["Quiet", "Loud"], ["Old-fashioned", "Modern"],
      ["Guilty pleasure", "Proud of it"], ["Awful first date", "Perfect first date"], ["Nightmare holiday", "Dream holiday"], ["Messy", "Tidy"],
      ["Worst chore", "Best chore"], ["Snack", "Meal"], ["Normal", "Weird"], ["Villain", "Hero"], ["Underrated celebrity", "Overrated celebrity"],
      ["Bad gift", "Perfect gift"], ["Easy to draw", "Impossible to draw"], ["Worst smell", "Best smell"], ["Rubbish talent", "Amazing talent"]
    ]
  };
  function dialHTML({ target, needle, show, interactive }) {
    const band = (w, cls) => `<i class="band ${cls}" style="left:${target - w}%;width:${w * 2}%"></i>`;
    return `<div class="dial ${interactive ? "live" : ""}" id="dial">
      ${show ? band(18, "b2") + band(11, "b3") + band(4, "b4") : ""}
      ${needle != null ? `<b class="needle" id="needle" style="left:${needle}%"></b>` : ""}
    </div>`;
  }
  const dialScore = (t, v) => { const d = Math.abs(t - v); return d <= 4 ? 4 : d <= 11 ? 3 : d <= 18 ? 2 : 0; };
  G.push({
    id: "pitchdial", name: "Pitch Dial", emoji: "🎚️", color: "#c084fc", section: "opinion", min: 4, max: 20,
    tagline: "Find the hidden spot on the scale.",
    pitch: "One clue, one slider, one massive argument about where things sit on a scale.",
    rules: [
      "Two teams. Each turn, one player (the clue-giver) secretly sees where a target sits on a scale like <b>Overrated ↔ Underrated</b>.",
      "They say one example that fits that spot, like “Jack Grealish”.",
      "Their team argues and drags the needle to where they think the target is.",
      "The other team then bets: is the target to the <b>left</b> or <b>right</b> of the needle?",
      "Bullseye 4 · close 3 · near 2. A correct bet steals 1. First to the target score wins."
    ],
    options: ["theme", { id: "goal", label: "Play to", type: "step", min: 6, max: 20, step: 2, def: 10, unit: " pts" }],
    async run(ctx) {
      const { ui, names: N, opts: o } = ctx;
      const teams = await ctx.teams(2);
      const sc = [0, 0], ptr = teams.map(() => 0);
      const list = o.theme === "mixed" ? [...SPECTRA.football, ...SPECTRA.general] : SPECTRA[o.theme];
      let t = U.rnd(2), turn = 0;
      while (sc[0] < o.goal && sc[1] < o.goal && turn < 40) {
        turn++; ctx.status(`${sc[0]} – ${sc[1]}`);
        const psychic = teams[t].members[ptr[t]++ % teams[t].members.length];
        const [L, R] = ctx.Packs.draw(list, 1, "pitchdial", x => x[0])[0];
        const target = 6 + U.rnd(89);
        const scale = `<div class="scale-labels"><span>⬅️ ${esc(L)}</span><span>${esc(R)} ➡️</span></div>`;
        await ui.msg({ kicker: `${teams[t].emoji} ${teams[t].name}`, title: `${esc(N[psychic])} gives the clue`, html: kit.teamStrip(teams, sc, t) + `<div class="big-card alt">${esc(L)} ↔ ${esc(R)}</div>`, btn: `${esc(N[psychic])}: peek at the target` });
        await ui.pass(N[psychic]);
        await ui.reveal({ kicker: "Secret target", html: `<div style="width:100%">${scale}${dialHTML({ target, show: true })}</div><div class="sub">Think of something that sits right in the bullseye.</div>` });
        const needle = await ui.view({
          body: `<div class="stack"><p class="kicker">${teams[t].emoji} ${teams[t].name} · ${esc(N[psychic])}'s clue</p><h2 class="title">Where's the target?</h2>
            <p class="lead">${esc(N[psychic])}, say your clue! Team: drag the needle.</p>${scale}${dialHTML({ target, needle: 50, interactive: true })}</div>`,
          foot: `<button class="btn" id="lock">Lock it in 🔒</button>`
        }, (root, done) => {
          const d = root.querySelector("#dial"), nd = root.querySelector("#needle");
          let v = 50;
          const set = e => { const b = d.getBoundingClientRect(); v = U.clamp(Math.round((e.clientX - b.left) / b.width * 100), 0, 100); nd.style.left = v + "%"; };
          d.addEventListener("pointerdown", e => { try { d.setPointerCapture(e.pointerId); } catch {} set(e); });
          d.addEventListener("pointermove", e => { if (e.buttons || e.pressure) set(e); });
          root.querySelector("#lock").onclick = () => { SFX.tap(); done(v); };
        });
        const bet = await ui.choose({ kicker: `${teams[1 - t].emoji} ${teams[1 - t].name} bet`, title: "Is the target left or right of the needle?", html: "", options: [{ id: "L", label: `⬅️ Left (more ${esc(L)})`, cls: "big" }, { id: "R", label: `More ${esc(R)} ➡️ Right`, cls: "big" }] });
        const pts = dialScore(target, needle);
        const side = target < needle ? "L" : "R";
        const stole = pts < 4 && bet === side;
        sc[t] += pts; if (stole) sc[1 - t] += 1;
        pts >= 3 ? SFX.good() : pts ? SFX.tap() : SFX.bad();
        await ui.msg({
          kicker: "Reveal", title: pts === 4 ? "🎯 BULLSEYE! +4" : pts ? `+${pts} for ${teams[t].name}` : "Miles off! +0", center: false,
          html: `${scale}${dialHTML({ target, needle, show: true })}<p class="lead">${stole ? `${teams[1 - t].name} called it: +1 steal!` : `${teams[1 - t].name}'s bet missed.`}</p>${kit.teamStrip(teams, sc)}`,
          btn: "Next turn"
        });
        t = 1 - t;
      }
      const w = sc[0] === sc[1] ? -1 : sc[0] > sc[1] ? 0 : 1;
      return ctx.finish({ title: w < 0 ? "It's a draw!" : `${teams[w].emoji} ${teams[w].name} win!`, winners: w < 0 ? [] : teams[w].members.map(i => N[i]), losers: w < 0 ? [] : teams[1 - w].members, html: kit.teamStrip(teams, sc) });
    }
  });

  /* ======================= TEAM SHEET ======================= */
  const ROLES = {
    football: ["Captain", "Bottles a World Cup final penalty", "Sent off in a friendly", "Benched all season", "Club legend", "Late to training every day",
      "Best goal celebration", "Fakes every injury", "Spends all their wages on cars", "Leaves for the money", "Future pundit", "First to be sold",
      "Always arguing with the ref", "Social media disaster", "Secretly the best player", "Worst dressed on matchday", "Dressing room DJ",
      "Cries after every match", "Future manager", "Takes every free kick (and misses)", "Own goal merchant", "Plays through any injury",
      "Loudest in the dressing room", "Gets the dodgiest tattoo", "First into the referee's notebook", "Gets nutmegged in training", "Holds the team together",
      "Retires at 30 to open a restaurant", "Fan favourite", "Would score in a cup final", "Never passes the ball", "Agent's favourite client"],
    heist: ["The mastermind", "The getaway driver", "The hacker", "Gets caught first", "Snitches to the police", "The muscle", "Spends the money first",
      "Forgets the plan halfway", "The distraction", "Sets off the alarm", "Stays calm under pressure", "Leaves fingerprints everywhere", "Disguise expert", "Takes the blame"],
    zombie: ["The leader", "Bitten first", "Hoards all the snacks", "Builds the base", "Best fighter", "Abandons the group", "The medic",
      "Makes the stupid decision", "Survives alone in the woods", "Hides the bite from everyone", "Keeps morale up", "Finds the cure", "Opens the door they shouldn't"],
    reality: ["Starts all the drama", "Fan favourite", "Gets the villain edit", "Cries in episode one", "Coupled up first", "Wins the whole thing", "Dumped first",
      "Talks to the camera way too much", "Breaks the rules", "Gets a brand deal straight after", "Secretly running the house", "Falls out with everyone", "Says the iconic quote"]
  };
  const POS = [["GK", 50, 90], ["LB", 14, 70], ["CB", 37, 74], ["CB", 63, 74], ["RB", 86, 70], ["CM", 25, 48], ["CM", 50, 52], ["CM", 75, 48], ["LW", 16, 24], ["ST", 50, 16], ["RW", 84, 24]];
  G.push({
    id: "teamsheet", name: "Team Sheet", emoji: "📋", color: "#34d399", section: "opinion", min: 3, max: 20,
    tagline: "Point at the friend who fits.",
    pitch: "The phone names a role. Everyone points at the friend who fits it. Build the squad.",
    rules: [
      "The phone reads out a role, like “Sent off in a friendly”.",
      "On three, everyone points at a friend.",
      "Tap who got the most fingers. Tie? Let the phone decide.",
      "At the end, see your squad as a full team sheet. Screenshot it for the group chat!"
    ],
    options: [{ id: "theme", label: "Squad type", type: "choice", def: "football", choices: [["football", "⚽ Football XI"], ["heist", "💰 Heist crew"], ["zombie", "🧟 Zombie squad"], ["reality", "🌴 Reality show"]] }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const roles = o.theme === "football" ? U.sample(ROLES.football, 11) : U.sample(ROLES[o.theme], Math.min(10, ROLES[o.theme].length));
      const picks = [];
      for (let k = 0; k < roles.length; k++) {
        ctx.status(`${k + 1}/${roles.length}`);
        await ui.msg({ kicker: `${o.theme === "football" ? POS[k][0] + " · " : ""}Role ${k + 1} of ${roles.length}`, title: esc(roles[k]), text: "On three, everyone point! 👉 1… 2… 3…", btn: "Count the fingers" });
        let p = await ui.pickPlayer({ kicker: esc(roles[k]), title: "Who got the most votes?", names: N, extra: [{ id: "tie", label: "🎲 It's a tie, so the phone decides" }] });
        if (p === "tie") {
          const tied = (await ui.multiPick({ kicker: "Tie-break", title: "Who's tied?", options: N.map((nm, i) => ({ id: String(i), label: esc(nm) })), min: 2, max: n })).map(Number);
          p = U.pick(tied); SFX.reveal();
          await ui.msg({ kicker: "The phone has decided", title: esc(N[p]), text: esc(roles[k]), btn: "Next" });
        } else SFX.good();
        picks.push(p);
      }
      const counts = N.map((_, i) => picks.filter(x => x === i).length);
      const most = Math.max(...counts);
      const html = o.theme === "football"
        ? `<div class="pitch">${POS.map(([pos, x, y], k) => `<div class="pp" style="left:${x}%;top:${y}%"><b>${esc(N[picks[k]])}</b><small>${esc(roles[k])}</small></div>`).join("")}</div>`
        : `<div class="list">${roles.map((r, k) => `<div class="li"><span>${esc(r)}</span><b>${esc(N[picks[k]])}</b></div>`).join("")}</div>`;
      return ctx.finish({
        title: o.theme === "football" ? "Your Starting XI" : "Your squad", winners: [],
        text: `Picked most: <b>${N.filter((_, i) => counts[i] === most).map(esc).join(", ")}</b> (${most}×). Screenshot it! 📸`, html
      });
    }
  });

  /* ======================= SAME PAGE ======================= */
  const SAME = {
    football: ["Name a Chelsea striker", "The best footballer of all time", "A Premier League club in London", "A famous number 10", "A famous goalkeeper",
      "A football manager with no hair", "A club that plays in red", "The best stadium in the world", "A Brazilian footballer", "A player who has played for Real Madrid",
      "The most annoying fanbase", "A famous football celebration", "A football boot brand", "A player you'd want in your five-a-side", "A Liverpool legend",
      "A Manchester United legend", "An Arsenal legend", "A French footballer", "A footballer with a famous haircut", "The best league in the world",
      "A famous football pundit", "A club from Spain", "A club from Italy", "A club from Germany", "A famous left-footer", "A player known for being fast",
      "A trophy in football", "A footballer who became a manager", "A famous derby", "A country that's won the World Cup", "A famous transfer",
      "Something a referee carries", "A footballer known for dribbling", "A club with a bird on its badge", "A famous Ballon d'Or winner", "A football video game"],
    general: ["A pizza topping", "A colour", "A famous wizard", "A breakfast food", "Something in a fridge", "A superhero", "A Disney film", "A fast-food chain",
      "A pet's name", "A holiday destination", "A famous rapper", "Something you take to the beach", "A sport other than football", "A social media app",
      "A fruit", "A famous Taylor", "An animal at the zoo", "A board game", "A crisp flavour", "Something that's yellow", "A famous painting",
      "A reason to be late", "A dance move", "A chocolate bar", "A word that rhymes with 'cat'", "A smell everyone loves", "A school subject",
      "A Christmas film", "A cartoon character", "A famous scientist", "Something with wheels", "A famous YouTuber", "A drink at a party",
      "Something you'd find in a kitchen", "A planet", "A famous duo", "A job kids dream of", "A scary animal", "A city in Europe", "A sandwich filling"]
  };
  G.push({
    id: "samepage", name: "Same Page", emoji: "🐑", color: "#fde047", section: "opinion", min: 4, max: 15,
    tagline: "Think like the group.",
    pitch: "Score by giving the same answer as most of the group. Don't be the odd one out.",
    rules: [
      "Everyone sees the same prompt, like “Name a Chelsea striker”.",
      "Pass the phone. Each player secretly types an answer.",
      "Answers are grouped automatically (tap two groups to merge them if the phone missed a match).",
      "Everyone in the <b>biggest group</b> scores 1. If two groups tie for biggest, nobody scores.",
      "If exactly one person is alone, they get the 🥄 <b>Wooden Spoon</b> and can't win while holding it."
    ],
    options: ["theme", { id: "rounds", label: "Rounds", type: "step", min: 3, max: 15, def: 8 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const board = new ctx.Board(N);
      const list = o.theme === "mixed" ? [...SAME.football, ...SAME.general] : SAME[o.theme];
      let spoon = -1;
      for (let r = 1; r <= o.rounds; r++) {
        ctx.status(`Round ${r}/${o.rounds}`);
        const q = ctx.Packs.draw(list, 1, "samepage")[0];
        await ui.msg({ kicker: `Round ${r} of ${o.rounds}`, title: esc(q), text: "Everyone, think of the answer most people will say. Pass the phone and type it in secret.", btn: "Start answering" });
        const ans = [];
        for (let i = 0; i < n; i++) { await ui.pass(N[i]); ans[i] = await ui.ask({ kicker: esc(N[i]), title: esc(q), placeholder: "Your answer", maxlength: 30 }); }
        let groups = [];
        ans.forEach((a, i) => { const g = groups.find(g => g.some(j => U.same(ans[j], a))); g ? g.push(i) : groups.push([i]); });
        groups = await ui.view({
          body: `<div class="stack"><p class="kicker">Round ${r} · answers</p><h2 class="title">${esc(q)}</h2><p class="lead">Tap two groups to merge them if they mean the same thing.</p><div class="list" id="gl"></div></div>`,
          foot: `<button class="btn" id="ok">Score it</button>`
        }, (root, done) => {
          let sel = -1;
          const draw = () => {
            groups.sort((a, b) => b.length - a.length);
            root.querySelector("#gl").innerHTML = groups.map((g, k) => `<button class="li ${sel === k ? "hl" : ""}" data-k="${k}"><span>${esc(ans[g[0]])} <small>×${g.length}</small></span><small>${g.map(i => esc(N[i])).join(", ")}</small></button>`).join("");
            root.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
              const k = +b.dataset.k;
              if (sel < 0) sel = k; else if (sel === k) sel = -1; else { groups[sel].push(...groups[k]); groups.splice(k, 1); sel = -1; SFX.good(); }
              draw();
            });
          };
          draw();
          root.querySelector("#ok").onclick = () => done(groups);
        });
        groups.sort((a, b) => b.length - a.length);
        const snap = board.snapshot();
        let note;
        if (groups[0].length >= 2 && (!groups[1] || groups[1].length < groups[0].length)) { groups[0].forEach(i => board.add(i, 1)); note = `“${esc(ans[groups[0][0]])}” wins it!`; SFX.good(); }
        else { note = "Tie for the biggest group, so nobody scores!"; SFX.bad(); }
        const loners = groups.filter(g => g.length === 1);
        if (loners.length === 1 && n > 2) { spoon = loners[0][0]; note += `<br>🥄 ${esc(N[spoon])} gets the Wooden Spoon!`; }
        await ui.msg({ kicker: "Results", title: note, center: false, html: board.html(board.diff(snap)) + (spoon >= 0 ? `<p class="lead">🥄 Spoon holder: <b>${esc(N[spoon])}</b></p>` : ""), btn: r < o.rounds ? "Next round" : "Finish" });
      }
      const cands = U.range(n).filter(i => i !== spoon);
      const best = Math.max(...cands.map(i => board.pts[i]));
      const winners = cands.filter(i => board.pts[i] === best).map(i => N[i]);
      return ctx.finish({ board, winners, losers: spoon >= 0 ? [spoon] : undefined, text: spoon >= 0 ? `🥄 ${esc(N[spoon])} holds the Wooden Spoon and can't win.` : "" });
    }
  });

  /* ======================= BLIND DRAFT ======================= */
  const DRAFTS = {
    football: [
      ["Best striker", "Erling Haaland", "Kylian Mbappé", "Harry Kane", "Robert Lewandowski", "Thierry Henry", "Ronaldo Nazário", "Alan Shearer", "Didier Drogba"],
      ["Best goalkeeper", "Gianluigi Buffon", "Manuel Neuer", "Iker Casillas", "Alisson", "Peter Schmeichel", "Thibaut Courtois", "Petr Čech", "Edwin van der Sar"],
      ["Best manager", "Sir Alex Ferguson", "Pep Guardiola", "José Mourinho", "Carlo Ancelotti", "Jürgen Klopp", "Arsène Wenger", "Johan Cruyff", "Zinedine Zidane"],
      ["Best stadium to visit", "Anfield", "Camp Nou", "Santiago Bernabéu", "Old Trafford", "San Siro", "Signal Iduna Park", "Wembley", "La Bombonera"],
      ["Best Premier League midfielder ever", "Steven Gerrard", "Frank Lampard", "Paul Scholes", "Kevin De Bruyne", "Patrick Vieira", "Roy Keane", "Yaya Touré", "N'Golo Kanté"],
      ["Best defender ever", "Paolo Maldini", "Virgil van Dijk", "Sergio Ramos", "Franz Beckenbauer", "John Terry", "Rio Ferdinand", "Carles Puyol", "Fabio Cannavaro"],
      ["Best club kit colours", "Red", "Sky blue", "White", "Blue", "Black and white stripes", "Yellow", "Claret and blue", "Green"],
      ["Best trophy to win", "World Cup", "Champions League", "Premier League", "Euros", "FA Cup", "Ballon d'Or", "Copa América", "Golden Boot"],
      ["Best Brazilian", "Pelé", "Ronaldo Nazário", "Ronaldinho", "Neymar", "Kaká", "Roberto Carlos", "Vinícius Júnior", "Cafu"],
      ["Best England player ever", "Bobby Charlton", "Wayne Rooney", "Harry Kane", "David Beckham", "Steven Gerrard", "Alan Shearer", "Bobby Moore", "Gary Lineker"],
      ["Best derby", "El Clásico", "North London Derby", "Merseyside Derby", "Manchester Derby", "Old Firm", "Derby della Madonnina", "Superclásico", "Der Klassiker"],
      ["Best celebration", "Siuuu", "Robot dance", "Cold Palmer", "Haaland meditation", "Shirt off", "Knee slide", "Backflip", "Corner flag dance"],
      ["Most iconic moment", "Hand of God", "Agüero 93:20", "Zidane headbutt", "Istanbul 2005", "Leicester win the league", "Germany 7-1 Brazil", "Messi lifts the World Cup", "Rooney bicycle kick"],
      ["Best Premier League club badge", "Arsenal", "Chelsea", "Liverpool", "Tottenham", "Man United", "Man City", "Newcastle", "Everton"],
      ["Best winger ever", "Cristiano Ronaldo", "Arjen Robben", "Ryan Giggs", "Garrincha", "Mohamed Salah", "Franck Ribéry", "Luís Figo", "George Best"],
      ["Best French player", "Zinedine Zidane", "Thierry Henry", "Kylian Mbappé", "Michel Platini", "Karim Benzema", "Antoine Griezmann", "N'Golo Kanté", "Patrick Vieira"]
    ],
    general: [
      ["Best pizza topping", "Pepperoni", "Pineapple", "Mushrooms", "Extra cheese", "Chicken", "Jalapeños", "Olives", "Onions"],
      ["Best fast food", "McDonald's", "KFC", "Burger King", "Subway", "Nando's", "Domino's", "Five Guys", "Taco Bell"],
      ["Best superpower", "Flying", "Invisibility", "Teleporting", "Super strength", "Reading minds", "Time travel", "Never sleeping", "Talking to animals"],
      ["Best pet", "Dog", "Cat", "Rabbit", "Hamster", "Parrot", "Snake", "Goldfish", "Tortoise"],
      ["Best season", "Summer", "Winter", "Spring", "Autumn", "Christmas week", "Summer holidays", "Bank holiday weekend", "New Year"],
      ["Best social app", "TikTok", "Instagram", "Snapchat", "YouTube", "WhatsApp", "X (Twitter)", "Reddit", "Pinterest"],
      ["Best Disney/Pixar film", "The Lion King", "Toy Story", "Frozen", "Finding Nemo", "Aladdin", "Up", "Moana", "Inside Out"],
      ["Best chocolate bar", "KitKat", "Twix", "Snickers", "Mars", "Galaxy", "Dairy Milk", "Bounty", "Kinder Bueno"],
      ["Best holiday", "Beach", "City break", "Skiing", "Theme park", "Road trip", "Camping", "Cruise", "Safari"],
      ["Best breakfast", "Full English", "Pancakes", "Cereal", "Toast", "Croissant", "Eggs Benedict", "Smoothie bowl", "Nothing, just coffee"],
      ["Worst chore", "Washing up", "Ironing", "Cleaning the toilet", "Hoovering", "Taking the bins out", "Making the bed", "Laundry", "Cooking"],
      ["Best video game", "Minecraft", "Fortnite", "GTA", "EA FC", "Call of Duty", "Mario Kart", "Pokémon", "Roblox"],
      ["Best crisp flavour", "Salt & vinegar", "Cheese & onion", "Ready salted", "Prawn cocktail", "Sour cream", "BBQ", "Salt & pepper", "Chilli"],
      ["Best sweet treat", "Ice cream", "Doughnut", "Cheesecake", "Brownie", "Cookies", "Churros", "Waffles", "Cake"]
    ]
  };
  G.push({
    id: "blinddraft", name: "Blind Draft", emoji: "🙈", color: "#f97316", section: "opinion", min: 2, max: 12,
    tagline: "Rank it blind. No take-backs.",
    pitch: "Items appear one at a time. Lock each into a slot from 1 to 5 before you see the next.",
    rules: [
      "A category appears, like “Best striker”.",
      "Items appear <b>one at a time</b>. You must lock each into a slot, 1 (best) to 5, before seeing the next.",
      "No take-backs, so plan for what might come next!",
      "Everyone takes a turn with the same items. Then compare, argue, and see the group's average ranking."
    ],
    options: ["theme", { id: "rounds", label: "Categories", type: "step", min: 1, max: 6, def: 2 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const list = o.theme === "mixed" ? [...DRAFTS.football, ...DRAFTS.general] : DRAFTS[o.theme];
      for (let r = 1; r <= o.rounds; r++) {
        ctx.status(`Category ${r}/${o.rounds}`);
        const [crit, ...pool] = ctx.Packs.draw(list, 1, "blinddraft", x => x[0])[0];
        const items = U.sample(pool, 5);
        const all = [];
        for (let p = 0; p < n; p++) {
          await ui.msg({ kicker: `${esc(N[p])}'s turn`, title: esc(crit), text: "Rank 5 mystery picks blind. Everyone else can heckle!", btn: "Start ranking" });
          all.push(await ui.view({
            body: `<div class="stack"><p class="kicker">${esc(N[p])} · ${esc(crit)}</p><div class="big-card pop" id="item"></div><div class="slots" id="slots"></div></div>`
          }, (root, done) => {
            const slots = Array(5).fill(null); let k = 0;
            const draw = () => {
              const it = root.querySelector("#item");
              it.classList.remove("pop"); void it.offsetWidth; it.classList.add("pop");
              it.innerHTML = k < 5 ? `<small>Item ${k + 1} of 5</small>${esc(items[k])}` : "Done!";
              root.querySelector("#slots").innerHTML = slots.map((s, i) => `<button class="slot ${s != null ? "taken" : ""}" data-s="${i}" ${s != null ? "disabled" : ""}><b>${i + 1}</b><span>${s != null ? esc(items[s]) : "Tap to place here"}</span></button>`).join("");
              root.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
                slots[+b.dataset.s] = k; k++; SFX.tap();
                if (k >= 5) { draw(); setTimeout(() => done(slots.slice()), 700); } else draw();
              });
            };
            draw();
          }));
        }
        // consensus: average slot per item
        const avg = items.map((_, it) => all.reduce((s, sl) => s + sl.indexOf(it), 0) / n);
        const cons = items.map((_, i) => i).sort((a, b) => avg[a] - avg[b]);
        const spread = items.map((_, it) => { const ps = all.map(sl => sl.indexOf(it)); return Math.max(...ps) - Math.min(...ps); });
        const hot = spread.indexOf(Math.max(...spread));
        await ui.msg({
          kicker: "The verdict", title: esc(crit), center: false,
          html: `<div class="list">${cons.map((it, i) => `<div class="li ${i === 0 ? "hl" : ""}"><span><b>${i + 1}.</b> ${esc(items[it])}</span><small>avg ${(avg[it] + 1).toFixed(1)}</small></div>`).join("")}</div>
            ${n > 1 ? `<p class="lead">🔥 Most controversial: <b>${esc(items[hot])}</b></p>` : ""}
            <div class="draft-table">${all.map((sl, p) => `<div><b>${esc(N[p])}</b>${sl.map((it, i) => `<span>${i + 1}. ${esc(items[it])}</span>`).join("")}</div>`).join("")}</div>`,
          btn: r < o.rounds ? "Next category" : "Finish"
        });
      }
      return ctx.finish({ title: "Draft complete!", text: "Settle the arguments elsewhere. 😤", winners: [] });
    }
  });

  /* ======================= BANTER BATTLE ======================= */
  const BANTER = {
    football: ["The worst thing to hear from your new manager", "A terrible name for a football club", "What footballers secretly do at half-time",
      "The worst chant to sing at a funeral", "A rejected Premier League rule", "What VAR is really checking", "The worst thing to find in your football boots",
      "A terrible goal celebration", "What the referee is thinking right now", "The real reason your team lost", "A bad idea for a new football trophy",
      "Worst thing to shout during a penalty", "What Messi says to himself in the mirror", "The worst pre-match meal", "A terrible new position on the pitch",
      "What the mascot does when nobody's watching", "The worst sponsor for a football shirt", "What the manager writes on the whiteboard", "A bad name for a stadium",
      "The worst way to celebrate winning the league", "What footballers argue about in the group chat", "The real reason he got sent off",
      "A terrible slogan for a Sunday league team", "What the ball would say if it could talk", "The worst transfer announcement video idea"],
    general: ["The worst thing to say on a first date", "A terrible name for a pet", "What your phone would say about you", "The worst superpower",
      "Something you shouldn't say at a wedding", "The worst flavour of crisps", "A rejected name for a theme park ride", "What aliens think of humans",
      "The worst thing to find in your sandwich", "A terrible excuse for being late", "The worst job interview answer", "A bad name for a boy band",
      "What cats are really thinking", "The worst thing to hear from your pilot", "A terrible theme for a birthday party", "A new law that would make everyone angry",
      "The worst thing to bring to a picnic", "What the dentist is really thinking", "The worst text to get from your mum", "A terrible title for a horror film",
      "The worst thing to say in a lift", "A rejected flavour of ice cream", "The worst thing to shout in a library", "What your fridge does at night", "A bad name for a perfume"]
  };
  G.push({
    id: "banter", name: "Banter Battle", emoji: "🎤", color: "#f43f5e", section: "opinion", min: 3, max: 12,
    tagline: "Funniest answer wins.",
    pitch: "Everyone secretly writes funny answers. Answers battle head-to-head and the group votes.",
    rules: [
      "Pass the phone. Everyone secretly answers <b>two prompts</b>.",
      "Each prompt was answered by two players. Their answers battle head-to-head, with no names shown.",
      "Everyone else votes for the funniest. Each vote = 100 points.",
      "A clean sweep of all votes earns a <b>BANTER bonus</b>: +200."
    ],
    options: ["theme", { id: "rounds", label: "Rounds", type: "step", min: 1, max: 3, def: 1 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const board = new ctx.Board(N);
      const list = o.theme === "mixed" ? [...BANTER.football, ...BANTER.general] : BANTER[o.theme];
      for (let r = 1; r <= o.rounds; r++) {
        ctx.status(`Round ${r}/${o.rounds}`);
        const prompts = ctx.Packs.draw(list, n, "banter");
        // prompt k is answered by players k and k+1
        const ans = prompts.map(() => ({}));
        await ui.msg({ kicker: `Round ${r}`, title: "Write your answers", text: "Pass the phone. Two prompts each. Funny beats clever!", btn: "Start writing" });
        for (let i = 0; i < n; i++) {
          await ui.pass(N[i]);
          for (const k of [i, (i - 1 + n) % n]) ans[k][i] = await ui.ask({ kicker: `${esc(N[i])} · ${k === i ? "1" : "2"} of 2`, title: esc(prompts[k]), placeholder: "Your answer", maxlength: 60 });
        }
        for (let k = 0; k < n; k++) {
          const a = k, b = (k + 1) % n;
          const [x, y] = U.rnd(2) ? [a, b] : [b, a];
          const voters = n - 2;
          const res = await ui.view({
            body: `<div class="stack"><p class="kicker">Battle ${k + 1} of ${n}</p><h2 class="title">${esc(prompts[k])}</h2>
              <div class="vs"><div class="vs-card"><span>A</span>${esc(ans[k][x])}</div><div class="vs-mid">VS</div><div class="vs-card"><span>B</span>${esc(ans[k][y])}</div></div>
              <p class="lead">${voters ? `Everyone except the two writers: point at <b>A</b> or <b>B</b> on three. Tap in the votes.` : "Only the two writers are left, so it's a draw."}</p>
              ${voters ? `<div class="vote-row"><div><b>A</b><div class="stepper"><button data-v="0" data-d="-1">−</button><span id="v0">0</span><button data-v="0" data-d="1">+</button></div></div>
                <div><b>B</b><div class="stepper"><button data-v="1" data-d="-1">−</button><span id="v1">0</span><button data-v="1" data-d="1">+</button></div></div></div>` : ""}</div>`,
            foot: `<button class="btn" id="ok">Reveal the writers</button>`
          }, (root, done) => {
            const v = [0, 0];
            root.querySelectorAll("[data-v]").forEach(bt => bt.onclick = () => {
              const s = +bt.dataset.v; v[s] = U.clamp(v[s] + +bt.dataset.d, 0, voters - v[1 - s]);
              root.querySelector("#v" + s).textContent = v[s]; SFX.tap();
            });
            root.querySelector("#ok").onclick = () => done(v);
          });
          const snap = board.snapshot();
          board.add(x, res[0] * 100); board.add(y, res[1] * 100);
          let bonus = "";
          if (voters >= 2 && res[0] === voters) { board.add(x, 200); bonus = `🔥 BANTER! ${esc(N[x])} swept every vote.`; }
          if (voters >= 2 && res[1] === voters) { board.add(y, 200); bonus = `🔥 BANTER! ${esc(N[y])} swept every vote.`; }
          SFX.reveal();
          await ui.msg({
            kicker: "Written by", title: bonus || (res[0] === res[1] ? "Dead heat!" : `${esc(N[res[0] > res[1] ? x : y])} takes it`), center: false,
            html: `<div class="list"><div class="li ${res[0] > res[1] ? "hl" : ""}"><span>A: ${esc(ans[k][x])}</span><small>${esc(N[x])} · ${res[0]} 🗳️</small></div>
              <div class="li ${res[1] > res[0] ? "hl" : ""}"><span>B: ${esc(ans[k][y])}</span><small>${esc(N[y])} · ${res[1]} 🗳️</small></div></div>${board.html(board.diff(snap))}`,
            btn: "Next battle"
          });
        }
      }
      return ctx.finish({ board });
    }
  });

  /* ======================= DEADLINE DAY ======================= */
  G.push({
    id: "deadlineday", name: "Deadline Day", emoji: "💰", color: "#22c55e", section: "opinion", min: 3, max: 8,
    tagline: "Secret bids. Dream team.",
    pitch: "Build a dream team on a budget with secret sealed bids, then vote on the best squad.",
    rules: [
      "Everyone has the same transfer budget.",
      "A player goes up for auction. Everyone with space in their squad <b>secretly bids</b> (0 = pass).",
      "Highest bid signs him. Tied bids go to a coin toss.",
      "Once every squad is full, each manager pitches their team.",
      "Everyone secretly votes for the best squad (not their own). Most votes wins."
    ],
    options: [{ id: "budget", label: "Budget", type: "step", min: 50, max: 300, step: 50, def: 150, fmt: v => `£${v}m` }, { id: "size", label: "Squad size", type: "step", min: 3, max: 5, def: 3, unit: " players" }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const pool = ctx.Packs.pool({ pack: "football", diff: [1, 2], cats: ["current-stars", "legends", "goalkeepers", "premier-league-icons", "wonderkids"] });
      const lots = ctx.Packs.draw(pool, n * o.size * 3, "deadlineday").map(x => x.w);
      const money = N.map(() => o.budget), squad = N.map(() => []);
      const full = i => squad[i].length >= o.size;
      const table = () => `<div class="list">${N.map((nm, i) => `<div class="li"><span>${esc(nm)} <small>£${money[i]}m</small></span><small>${squad[i].map(s => esc(s.p)).join(", ") || "—"}</small></div>`).join("")}</div>`;
      let li = 0;
      while (!U.range(n).every(full) && li < lots.length) {
        const bidders = U.range(n).filter(i => !full(i) && money[i] >= 1);
        if (!bidders.length) break; // everyone left is out of money
        const lot = lots[li++];
        ctx.status(`Lot ${li}`);
        await ui.msg({ kicker: `Lot ${li} · up for auction`, title: esc(lot), center: false, html: table(), btn: "Take sealed bids" });
        const bids = {};
        for (const i of bidders) {
          await ui.pass(N[i], "Sealed bid. Nobody else looks!");
          bids[i] = await ui.ask({ kicker: `${esc(N[i])} · £${money[i]}m left`, title: `Bid for ${esc(lot)}`, text: "Enter £m. 0 = pass.", type: "number", min: 0, max: money[i], value: "", placeholder: "0", btn: "Seal bid" });
          bids[i] = Math.round(bids[i]);
        }
        const top = Math.max(...Object.values(bids));
        if (top <= 0) { SFX.bad(); await ui.msg({ kicker: "Unsold", title: `Nobody wanted ${esc(lot)}`, text: "Straight back to his club.", btn: "Next lot" }); continue; }
        const tied = Object.keys(bids).map(Number).filter(i => bids[i] === top);
        const win = U.pick(tied);
        money[win] -= top; squad[win].push({ p: lot, fee: top });
        SFX.fanfare();
        await ui.msg({
          kicker: tied.length > 1 ? "Coin toss! 🪙" : "Here we go! ✍️", title: `${esc(lot)} joins ${esc(N[win])}`, text: `£${top}m`, center: false,
          html: `<div class="list">${Object.keys(bids).map(Number).sort((a, b) => bids[b] - bids[a]).map(i => `<div class="li ${i === win ? "hl" : ""}"><span>${esc(N[i])}</span><small>${bids[i] ? "£" + bids[i] + "m" : "pass"}</small></div>`).join("")}</div>`, btn: "Next lot"
        });
      }
      U.range(n).forEach(i => { while (!full(i)) squad[i].push({ p: "Academy kid 👶", fee: 0 }); });
      await ui.msg({ kicker: "Window closed", title: "Final squads", center: false, html: table(), text: "Each manager: pitch your squad in 20 seconds!", btn: "Vote for the best squad" });
      const { tally } = await ui.secretVote({ names: N, voters: U.range(n), candidates: U.range(n), title: "Best squad?" });
      const board = new ctx.Board(N); tally.forEach((v, i) => board.add(i, v));
      return ctx.finish({ board, title: "Window closed!", html: table() });
    }
  });
})();
