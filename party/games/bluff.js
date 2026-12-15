/* Bluff & Deduction games */
(() => {
  "use strict";
  const G = window.SN_GAMES = window.SN_GAMES || [];
  const { U, SFX } = SN;
  const esc = U.esc;
  const tagged = (tag, big, sub = "") => `<div class="tag">${tag}</div><div class="big-word">${big}</div>${sub ? `<div class="sub">${sub}</div>` : ""}`;

  /* ======================= IMPOSTOR ======================= */
  const FOOT_PAIRS = [
    ["Lionel Messi", "Cristiano Ronaldo"], ["Harry Kane", "Robert Lewandowski"], ["Erling Haaland", "Kylian Mbappé"], ["Mohamed Salah", "Sadio Mané"],
    ["Anfield", "Goodison Park"], ["Old Trafford", "Etihad Stadium"], ["Wembley", "Santiago Bernabéu"], ["Camp Nou", "San Siro"],
    ["Pep Guardiola", "Mikel Arteta"], ["Jürgen Klopp", "Arne Slot"], ["Sir Alex Ferguson", "Arsène Wenger"], ["José Mourinho", "Carlo Ancelotti"],
    ["Arsenal", "Tottenham"], ["Real Madrid", "Barcelona"], ["Inter Milan", "AC Milan"], ["Celtic", "Rangers"], ["Man City", "Man United"],
    ["Liverpool", "Everton"], ["Bayern Munich", "Borussia Dortmund"], ["PSG", "Marseille"], ["Boca Juniors", "River Plate"],
    ["Champions League", "Europa League"], ["World Cup", "Euros"], ["FA Cup", "Carabao Cup"], ["Ballon d'Or", "Golden Boot"],
    ["Penalty", "Free kick"], ["Red card", "Yellow card"], ["VAR", "Linesman"], ["Offside", "Handball"], ["Corner", "Throw-in"],
    ["Hat-trick", "Brace"], ["Nutmeg", "Rabona"], ["Bicycle kick", "Volley"], ["Goalkeeper", "Centre-back"], ["Neymar", "Vinícius Júnior"],
    ["Pelé", "Maradona"], ["Zinedine Zidane", "Thierry Henry"], ["David Beckham", "Steven Gerrard"], ["Frank Lampard", "Paul Scholes"],
    ["Wayne Rooney", "Alan Shearer"], ["Didier Drogba", "Samuel Eto'o"], ["Ronaldinho", "Kaká"], ["Gianluigi Buffon", "Iker Casillas"],
    ["Kevin De Bruyne", "Martin Ødegaard"], ["Bukayo Saka", "Phil Foden"], ["Jude Bellingham", "Declan Rice"], ["Lamine Yamal", "Pedri"],
    ["Luka Modrić", "Toni Kroos"], ["Virgil van Dijk", "Rúben Dias"], ["Carles Puyol", "Sergio Ramos"], ["Paolo Maldini", "Alessandro Nesta"],
    ["Xavi", "Andrés Iniesta"], ["Roy Keane", "Patrick Vieira"], ["Gary Neville", "Jamie Carragher"], ["Brazil", "Argentina"], ["England", "Germany"],
    ["Spain", "Portugal"], ["Nike", "Adidas"], ["Half-time", "Extra time"], ["Penalty shootout", "Golden goal"], ["Match of the Day", "Monday Night Football"],
    ["Captain's armband", "Shin pads"], ["Transfer deadline day", "Pre-season tour"], ["Sunday league", "Five-a-side"], ["Panenka", "Chip"]
  ];
  const GEN_PAIRS = [
    ["Pizza", "Burger"], ["Coffee", "Tea"], ["Cat", "Dog"], ["Lion", "Tiger"], ["Beach", "Swimming pool"], ["Netflix", "YouTube"],
    ["Harry Potter", "Lord of the Rings"], ["Batman", "Spider-Man"], ["Instagram", "TikTok"], ["iPhone", "Samsung"], ["Doctor", "Nurse"],
    ["Pilot", "Astronaut"], ["Train", "Bus"], ["Paris", "London"], ["Snow", "Rain"], ["Birthday party", "Wedding"], ["Cinema", "Theatre"],
    ["Guitar", "Piano"], ["Shark", "Dolphin"], ["Penguin", "Polar bear"], ["McDonald's", "KFC"], ["Minecraft", "Roblox"], ["Fortnite", "Call of Duty"],
    ["PlayStation", "Xbox"], ["Taylor Swift", "Ariana Grande"], ["Drake", "Kanye West"], ["Sushi", "Ramen"], ["Pancakes", "Waffles"],
    ["Ice cream", "Milkshake"], ["Gym", "Yoga"], ["Hospital", "Dentist"], ["Shower", "Bath"], ["Moon", "Sun"], ["Vampire", "Zombie"],
    ["Pirate", "Ninja"], ["Tennis", "Badminton"], ["Boxing", "Wrestling"], ["Superman", "Iron Man"], ["Friends", "The Office"],
    ["Chocolate", "Sweets"], ["Camping", "Hiking"], ["Snapchat", "WhatsApp"], ["Rollercoaster", "Waterslide"], ["Mountain", "Volcano"],
    ["Teacher", "Headteacher"], ["Christmas", "Halloween"], ["Uber", "Taxi"], ["Lemon", "Lime"], ["Crocodile", "Alligator"], ["Mars", "Moon"]
  ];

  G.push({
    id: "impostor", name: "Impostor", emoji: "🕵️", color: "#ff5a6e", section: "bluff", min: 3, max: 20,
    tagline: "Everyone gets the word… almost.",
    pitch: "Everyone gets the same secret word except the impostor. Give clues, find the faker.",
    rules: [
      "Pass the phone. Each player holds the card to see their secret word.",
      "<b>Classic:</b> the impostor gets no word (maybe just the category). <b>Close Call:</b> the impostor gets a <i>similar</i> word and may not even know they're the impostor!",
      "Go round giving one-word clues. Not too obvious, or the impostor catches on.",
      "Vote on three: point at who you think it is. Ties save the impostor.",
      "A caught impostor (or Mr. White) gets one guess at the word. Get it right and they steal the round."
    ],
    options: ["pack", "diff",
      { id: "mode", label: "Mode", type: "choice", def: "classic", choices: [["classic", "🕵️ Classic"], ["close", "🎭 Close Call"]] },
      { id: "imps", label: "Impostors", type: "step", min: 1, max: 4, def: 1 },
      { id: "white", label: "Add Mr. White", sub: "Close Call, 5+ players: one player gets no word at all", type: "toggle", def: true, show: o => o.mode === "close" },
      { id: "hint", label: "Impostor sees category", type: "toggle", def: true, show: o => o.mode === "classic" },
      { id: "rounds", label: "Rounds", type: "step", min: 1, max: 10, def: 3 },
      { id: "timer", label: "Discussion timer", type: "step", min: 0, max: 10, def: 0, fmt: v => v ? v + " min" : "Off" }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const board = new ctx.Board(N);
      const imps = U.clamp(o.imps, 1, Math.max(1, Math.floor((n - 1) / 2)));
      for (let r = 1; r <= o.rounds; r++) {
        ctx.status(`Round ${r}/${o.rounds}`);
        let word, other, cat;
        if (o.mode === "close") {
          const pairs = o.pack === "general" ? GEN_PAIRS : o.pack === "football" ? FOOT_PAIRS : [...FOOT_PAIRS, ...GEN_PAIRS];
          const p = ctx.Packs.draw(pairs, 1, "imp-pairs", x => x[0])[0];
          [word, other] = U.rnd(2) ? p : [p[1], p[0]];
        } else {
          const pick = ctx.Packs.draw(ctx.Packs.pool({ pack: o.pack, diff: o.diff }), 1, "impostor")[0];
          word = pick.w; cat = pick.cat;
        }
        const order = U.shuffle(U.range(n));
        const impSet = new Set(order.slice(0, imps));
        const white = o.mode === "close" && o.white && n >= 5 ? order[imps] : -1;
        await ui.msg({ kicker: `Round ${r}`, title: "Deal the words", text: `Pass the phone round. Everyone hold to peek, then hand it on.${impSet.size > 1 ? ` There are <b>${impSet.size}</b> impostors.` : ""}`, btn: "Start dealing" });
        for (let i = 0; i < n; i++) {
          let html, danger = false;
          if (i === white) { html = `<div class="emoji">👻</div>` + tagged("Mr. White", "You get no word", "Listen to the clues, blend in, and guess the word if you're caught."); danger = true; }
          else if (impSet.has(i) && o.mode === "close") html = tagged("Your word", esc(other), "Don't say it out loud!");
          else if (impSet.has(i)) { danger = true; html = `<div class="emoji">🕵️</div>` + tagged("You are", "the IMPOSTOR", o.hint ? `Category: <b>${cat.emoji} ${esc(cat.name)}</b>` : "No hint. Bluff it!"); }
          else html = tagged(o.mode === "close" ? "Your word" : `${cat.emoji} ${esc(cat.name)}`, esc(word), "Don't say it out loud!");
          await ui.passReveal(N[i], html, { danger });
        }
        const starters = U.range(n).filter(i => i !== white);
        const st = U.pick(starters);
        const talk = { kicker: "Everyone's ready", title: `${esc(N[st])} starts`, html: `<p class="lead">Go clockwise. One word each, two laps. Then vote.</p>` };
        if (o.timer) await ui.countdown({ ...talk, seconds: o.timer * 60, btns: [{ id: "vote", label: "Vote now" }] });
        else await ui.msg({ ...talk, btn: "Time to vote 🗳️" });
        const acc = await ui.pickPlayer({ kicker: "Vote", title: "Who's the impostor?", text: "On three, everyone points. Tap who got the most votes.", names: N, extra: [{ id: "tie", label: "🤝 It's a tie (impostor escapes)" }] });
        const snap = board.snapshot();
        const badGuys = U.range(n).filter(i => impSet.has(i) || i === white);
        const civs = U.range(n).filter(i => !badGuys.includes(i));
        let headline;
        if (acc === "tie" || !badGuys.includes(acc)) {
          SFX.bad();
          headline = acc === "tie" ? "Tied vote. The impostors escape!" : `${esc(N[acc])} was innocent!`;
          badGuys.forEach(i => board.add(i, 2));
        } else if (o.mode === "close" && acc !== white) {
          SFX.good();
          headline = `Caught! ${esc(N[acc])} had a different word.`;
          civs.forEach(i => board.add(i, 1));
          badGuys.filter(i => i !== acc).forEach(i => board.add(i, 1));
        } else {
          await ui.pass(N[acc], "You've been caught… but you get one guess at the word.");
          const guess = await ui.ask({ kicker: esc(N[acc]), title: "What's the secret word?", placeholder: "Your guess", btn: "Lock in guess" });
          const auto = U.same(guess, word);
          const ok = await ui.choose({
            kicker: "Last chance", title: `Guess: “${esc(guess)}”`, text: `The word was <b>${esc(word)}</b>. ${auto ? "Looks like a match!" : "Doesn't look like a match."} Group decides:`,
            options: [{ id: "yes", label: "✅ Correct, they steal it", cls: "big" }, { id: "no", label: "❌ Wrong, we win", cls: "big" }]
          });
          if (ok === "yes") { SFX.bad(); headline = `${esc(N[acc])} guessed it and steals the round!`; badGuys.forEach(i => board.add(i, 2)); }
          else { SFX.good(); headline = `Caught! ${esc(N[acc])} couldn't guess it.`; civs.forEach(i => board.add(i, 1)); badGuys.filter(i => i !== acc).forEach(i => board.add(i, 1)); }
        }
        const roles = U.range(n).map(i => `<div class="li ${badGuys.includes(i) ? "bad" : ""}"><span>${esc(N[i])}</span>${i === white ? '<span class="tag-pill red">Mr. White</span>' : impSet.has(i) ? `<span class="tag-pill red">${o.mode === "close" ? esc(other) : "Impostor"}</span>` : ""}</div>`).join("");
        await ui.msg({ kicker: `Round ${r} result`, title: headline, center: false, html: `<div class="big-card"><small>The word</small>${esc(word)}</div><div class="list">${roles}</div>`, btn: "Scores" });
        await ui.msg({ kicker: "Scores", title: r < o.rounds ? `After round ${r}` : "Final scores", html: board.html(board.diff(snap)), center: false, btn: r < o.rounds ? "Next round" : "Finish" });
      }
      return ctx.finish({ board });
    }
  });

  /* ======================= DIFFERENT QUESTION ======================= */
  const DQ = [
    ["How many goals would you score in a full Premier League season?", "How many hours of sleep do you get on a normal night?"],
    ["Out of 10, how good is Messi?", "Out of 10, how good is your own cooking?"],
    ["How much would you pay for a Champions League final ticket? (£)", "How much would you pay for a new pair of trainers? (£)"],
    ["How many push-ups could you do right now?", "How many slices of pizza could you eat in one sitting?"],
    ["Out of 10, how much do you enjoy watching VAR checks?", "Out of 10, how much do you enjoy going to the dentist?"],
    ["How many Premier League stadiums have you been to?", "How many countries have you visited?"],
    ["At what age would you retire as a pro footballer?", "At what age do you think people should get married?"],
    ["How many football shirts do you own?", "How many pairs of shoes do you own?"],
    ["Out of 10, how good were you at football at school?", "Out of 10, how good are you at singing?"],
    ["How many minutes would you last in a Premier League match?", "How many minutes can you go without checking your phone?"],
    ["How many hours a week do you watch football?", "How many hours a week do you spend on TikTok?"],
    ["Out of 10, how much would you hate being a referee?", "Out of 10, how scary are spiders?"],
    ["Who's the best footballer of all time?", "Who's the most famous person you'd love to meet?"],
    ["Which club has the most annoying fans?", "Which city would you never want to live in?"],
    ["Which player would you want at your wedding?", "Which celebrity would you want at your wedding?"],
    ["Name a player you'd sign for your club tomorrow.", "Name a famous person you'd want as your neighbour."],
    ["What's the best stadium in the world?", "What's the best holiday destination in the world?"],
    ["How much should a top striker earn per week? (£)", "How much should a teacher earn per year? (£)"],
    ["How many goals would Haaland score against your five-a-side team?", "How many hot dogs could you eat in 10 minutes?"],
    ["Out of 10, how confident would you be taking a World Cup final penalty?", "Out of 10, how confident would you be doing stand-up comedy?"],
    ["How many keepie-uppies can you do?", "How many times a day do you check your phone?"],
    ["What age were you when you first played football?", "What age were you when you got your first phone?"],
    ["Out of 10, how good is the Premier League?", "Out of 10, how good is school food?"],
    ["How many trophies will your club win in the next 10 years?", "How many kids do you want?"],
    ["How many FIFA/EA FC games have you owned?", "How many times have you moved house?"],
    ["Out of 10, how much would you love to be a manager?", "Out of 10, how much would you love to be famous?"],
    ["Which footballer has the best hair?", "Which celebrity has the best style?"],
    ["Which footballer would make the best actor?", "Which celebrity would make the best footballer?"],
    ["How many days would you last as Man United manager?", "How many days could you survive alone on a desert island?"],
    ["How old is the oldest player you could still beat in a race?", "How old do you want to live to?"],
    ["Name the worst signing in football history.", "Name the worst film you've ever seen."],
    ["What's the best football chant?", "What's the best song to sing at karaoke?"],
    ["How many goals is a 'good season' for a striker?", "How many friends do you have on Snapchat?"],
    ["Out of 10, how annoying are Arsenal fans?", "Out of 10, how annoying are your neighbours?"],
    ["Which country plays the best football?", "Which country has the best food?"],
    ["What's the best number to wear on a shirt?", "What's your lucky number?"],
    ["How many hours before kick-off should fans arrive?", "How many hours before a flight should you get to the airport?"],
    ["Which manager would you hate to play for?", "Which teacher or boss would you hate to work for?"],
    ["How much would you pay to have dinner with Ronaldo? (£)", "How much would you pay for a fancy restaurant meal? (£)"],
    ["Out of 10, how good would you be in goal?", "Out of 10, how good are you at dancing?"],
    ["Name a footballer who'd be terrible at a pub quiz.", "Name a celebrity who'd be terrible at cooking."],
    ["What's the best goal celebration?", "What's the best dance move?"],
    ["How many yellow cards would you get in a season?", "How many times a year do you get a cold?"],
    ["Which club would you support if not your own?", "Which country would you live in if not your own?"],
    ["What's the most overrated club?", "What's the most overrated food?"]
  ];
  G.push({
    id: "diffq", name: "Different Question", emoji: "❓", color: "#ffb03d", section: "bluff", min: 4, max: 12,
    tagline: "One of you answered something else.",
    pitch: "Everyone answers the same question, except one player who secretly got a different one.",
    rules: [
      "Pass the phone. Each player privately reads their question.",
      "One player got a <b>different question</b>, and they don't know it!",
      "Go round and say your answers out loud.",
      "The phone reveals the real question. Argue, then point at the odd one out.",
      "Catch them: everyone else +1. They slip through: +2 for them."
    ],
    options: [{ id: "rounds", label: "Rounds", type: "step", min: 1, max: 10, def: 4 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const board = new ctx.Board(N);
      for (let r = 1; r <= o.rounds; r++) {
        ctx.status(`Round ${r}/${o.rounds}`);
        const [q, odd] = ctx.Packs.draw(DQ, 1, "diffq", x => x[0])[0];
        const oddOne = U.rnd(n);
        await ui.msg({ kicker: `Round ${r}`, title: "Read your question", text: "Pass the phone round. Memorise your question, then hide it.", btn: "Start" });
        for (let i = 0; i < n; i++) await ui.passReveal(N[i], `<div class="tag">Your question</div><div class="sub" style="font-size:22px;font-weight:800;color:#fff">${esc(i === oddOne ? odd : q)}</div>`);
        const st = U.rnd(n);
        await ui.msg({ kicker: "Answers", title: `${esc(N[st])} goes first`, text: "Go round and say your answer out loud. No explaining yet!", btn: "Reveal the real question" });
        SFX.reveal();
        await ui.msg({ kicker: "The real question was", html: `<div class="big-card">${esc(q)}</div><p class="lead">Who sounded off? Argue it out.</p>`, btn: "Vote" });
        const acc = await ui.pickPlayer({ kicker: "Vote", title: "Who had a different question?", text: "Point on three. Tap who got the most votes.", names: N, extra: [{ id: "tie", label: "🤝 Tie (they escape)" }] });
        const snap = board.snapshot();
        const caught = acc === oddOne;
        if (caught) { SFX.good(); U.range(n).filter(i => i !== oddOne).forEach(i => board.add(i, 1)); } else { SFX.bad(); board.add(oddOne, 2); }
        await ui.msg({
          kicker: caught ? "Caught!" : "They got away!", title: `${esc(N[oddOne])} had:`, center: false,
          html: `<div class="big-card red"><small>Their question</small>${esc(odd)}</div>${board.html(board.diff(snap))}`, btn: r < o.rounds ? "Next round" : "Finish"
        });
      }
      return ctx.finish({ board });
    }
  });

  /* ======================= INSIDE MAN ======================= */
  G.push({
    id: "insideman", name: "The Inside Man", emoji: "🐀", color: "#9b7bff", section: "bluff", min: 4, max: 10,
    tagline: "Find the word. Then find the rat.",
    pitch: "Crack the secret word with yes/no questions, then unmask who already knew it.",
    rules: [
      "One player is the <b>Master</b> (everyone knows who). They know the secret word and answer only yes, no or don't know.",
      "Secretly, one other player is the <b>Inside Man</b>. They know the word too, and steer you towards it without getting caught.",
      "Everyone asks yes/no questions to find the word before time runs out. If time runs out, <b>everyone loses</b>.",
      "Found it? Discuss, then vote on who the Inside Man was.",
      "Catch them: everyone else wins. Miss: the Inside Man wins."
    ],
    options: ["pack", "diff", { id: "mins", label: "Time to find the word", type: "step", min: 2, max: 8, def: 4, unit: " min" }, { id: "rounds", label: "Rounds", type: "step", min: 1, max: 8, def: 3 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const board = new ctx.Board(N);
      for (let r = 1; r <= o.rounds; r++) {
        ctx.status(`Round ${r}/${o.rounds}`);
        const w = ctx.Packs.draw(ctx.Packs.pool({ pack: o.pack, diff: o.diff }), 1, "insideman")[0];
        const master = (r - 1 + U.rnd(n)) % n;
        const inside = U.pick(U.range(n).filter(i => i !== master));
        await ui.msg({ kicker: `Round ${r}`, title: `${esc(N[master])} is the Master 🎩`, text: "Everyone gets a secret role card. Pass the phone round.", btn: "Deal roles" });
        for (let i = 0; i < n; i++) {
          let html, danger = false;
          if (i === master) html = `<div class="emoji">🎩</div>` + tagged("You're the Master. The word is", esc(w.w), `${w.cat.emoji} ${esc(w.cat.name)} · answer only yes / no / don't know`);
          else if (i === inside) { danger = true; html = `<div class="emoji">🐀</div>` + tagged("You're the INSIDE MAN. The word is", esc(w.w), "Steer them to it… subtly."); }
          else html = `<div class="emoji">🔍</div>` + tagged("You are", "a Detective", `Category: ${w.cat.emoji} ${esc(w.cat.name)}. Find the word, then find the rat.`);
          await ui.passReveal(N[i], html, { danger });
        }
        const res = await ui.countdown({ kicker: `Ask ${esc(N[master])} yes/no questions`, title: "Find the word!", seconds: o.mins * 60, html: `<p class="lead">Category: ${w.cat.emoji} ${esc(w.cat.name)}</p>`, btns: [{ id: "found", label: "✅ We found it!", kind: "good" }] });
        const snap = board.snapshot();
        if (res.result === "timeout") {
          SFX.bad();
          await ui.msg({ kicker: "Time's up", title: "Everyone loses!", html: `<div class="big-card"><small>The word was</small>${esc(w.w)}</div><p class="lead">The Inside Man was <b>${esc(N[inside])}</b>.</p>`, btn: r < o.rounds ? "Next round" : "Finish" });
          continue;
        }
        SFX.good();
        await ui.countdown({ kicker: "Who's the rat?", title: "Discuss", seconds: 90, html: `<p class="lead">Who knew too much? Who asked the perfect question?</p>`, btns: [{ id: "vote", label: "Vote now" }] });
        const acc = await ui.pickPlayer({ kicker: "Vote", title: "Who's the Inside Man?", text: "Point on three. Tap who got the most votes.", names: N, exclude: [master], extra: [{ id: "tie", label: "🤝 Tie (Inside Man escapes)" }] });
        const caught = acc === inside;
        if (caught) { SFX.good(); U.range(n).filter(i => i !== inside).forEach(i => board.add(i, 1)); } else { SFX.bad(); board.add(inside, 3); }
        await ui.msg({ kicker: caught ? "Rat caught! 🪤" : "The rat escapes! 🐀", title: `${esc(N[inside])} was the Inside Man`, html: board.html(board.diff(snap)), center: false, btn: r < o.rounds ? "Next round" : "Finish" });
      }
      return ctx.finish({ board });
    }
  });

  /* ======================= SECRET BRIEF ======================= */
  const MISSIONS = {
    football: [
      "Get someone to say “Ballon d'Or”", "Get someone to say “VAR”", "Get someone to say “Siuuu”", "Get someone to name their dream five-a-side team",
      "Get someone to tell you their favourite goal ever", "Get someone to do a goal celebration", "Get two people arguing about Messi vs Ronaldo",
      "Use the phrase “top bins” in a sentence (and get away with it)", "Get someone to say “bottled it”", "Get someone to say “world class”",
      "Get someone to hum or sing a football chant", "Get someone to name a manager they'd sack", "Get someone to say which club they'd never support",
      "Mention a manager's name three times without anyone noticing", "Get someone to say “offside”", "Get someone to admit a player is overrated",
      "Get someone to tell you their EA FC / FIFA rating for themselves", "Get someone to do a keepie-uppie (with anything)", "Get someone to say “penalty”",
      "Get someone to predict a score", "Get someone to say “clean sheet”", "Get someone to name the best stadium they've been to",
      "Get someone to impersonate a footballer or manager", "Get someone to say “Premier League”", "Get someone to say “hat-trick”"
    ],
    general: [
      "Get someone to give you a compliment", "Get someone to say “literally”", "Get someone to say your name three times", "Get two people to high-five",
      "Swap seats with someone", "Get someone to check the time", "Get someone to offer you food or a drink", "Get someone to say “no way”",
      "Get someone to show you a photo on their phone", "Get someone to sing a line from a song", "Get someone to yawn", "Get someone to say “bro”",
      "Get someone to stand up", "Get someone to tell you what they'd do with a million pounds", "Get someone to repeat a word you just said",
      "Get someone to say “remember when…”", "Get someone to laugh at a joke you tell", "Get someone to touch their face", "Make someone say “what?”",
      "Get someone to tell you their star sign", "Get someone to say “I'm hungry”", "Get someone to take a selfie with you", "Get someone to whisper something",
      "Get someone to agree with you three times in a row", "Get someone to say the name of a fast-food place", "Get someone to say “honestly”",
      "Get someone to tell you their middle name", "Get someone to do a dance move", "Get someone to give you a fist bump", "Use the word “banana” in a serious sentence"
    ]
  };
  G.push({
    id: "secretbrief", name: "Secret Brief", emoji: "📁", color: "#2ee59d", section: "bluff", min: 4, max: 15,
    tagline: "Secret missions that run all night.",
    pitch: "Everyone gets secret missions to pull off during the night. Don't get caught.",
    rules: [
      "Each player secretly gets missions like “Get someone to say Ballon d'Or”.",
      "Carry on with your night: watch the match, play other games. Sneak your missions in.",
      "Done one? Open the phone, tap <b>Mission complete</b> and claim it: <b>+3</b>.",
      "Suspect someone? Tap <b>Call out</b> and say their mission out loud. Right: <b>+2</b> to you, and they get a new mission. Wrong: <b>−1</b>.",
      "Tap <b>Final whistle</b> to reveal all missions and the winner."
    ],
    options: ["theme", { id: "per", label: "Missions per player", type: "step", min: 1, max: 3, def: 2 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const deck = U.shuffle(o.theme === "football" ? MISSIONS.football.concat(MISSIONS.general.slice(0, 8)) : o.theme === "general" ? MISSIONS.general.slice() : MISSIONS.football.concat(MISSIONS.general));
      let di = 0;
      const draw = () => { if (di >= deck.length) { deck.push(...U.shuffle(deck.slice())); } return deck[di++]; };
      const M = N.map(() => U.range(o.per).map(() => ({ t: draw(), s: "open" })));
      const board = new ctx.Board(N);
      await ui.msg({ kicker: "Briefing", title: "Collect your missions", text: "Pass the phone round. Remember your missions!", btn: "Start briefing" });
      for (let i = 0; i < n; i++) await ui.passReveal(N[i], `<div class="tag">Top secret · ${esc(N[i])}</div>${M[i].map(m => `<div class="sub" style="font-size:19px;font-weight:800;color:#fff">🎯 ${esc(m.t)}</div>`).join("")}`);
      for (;;) {
        const done = M.flat().filter(m => m.s === "done").length;
        ctx.status(`${done} done`);
        const a = await ui.msg({
          kicker: "Mission control", title: "Missions are live 🕶️", center: false,
          html: `<p class="lead">Play on. Open this screen whenever someone completes a mission or calls someone out.</p>${board.html()}`,
          btns: [{ id: "done", label: "✅ Mission complete" }, { id: "call", label: "📣 Call someone out", kind: "ghost" }, { id: "end", label: "🏁 Final whistle", kind: "ghost" }]
        });
        if (a === "end") {
          const ok = await ui.modal({ title: "End the game?", text: "This reveals everyone's missions.", btns: [{ id: "y", label: "Final whistle", kind: "danger" }, { id: "n", label: "Keep going", kind: "ghost" }] });
          if (ok === "y") break; else continue;
        }
        if (a === "done") {
          const p = await ui.pickPlayer({ kicker: "Mission complete", title: "Who completed a mission?", names: N, extra: [{ id: "back", label: "Cancel" }] });
          if (p === "back") continue;
          await ui.pass(N[p]);
          const open = M[p].map((m, k) => ({ m, k })).filter(x => x.m.s === "open");
          if (!open.length) { await ui.msg({ title: "No open missions", text: "You've done them all, legend.", btn: "Back" }); continue; }
          const pick = await ui.choose({ kicker: esc(N[p]), title: "Which mission did you complete?", options: open.map(x => ({ id: "m" + x.k, label: esc(x.m.t) })), btns: [{ id: "back", label: "Cancel" }] });
          if (pick === "back") continue;
          M[p][+pick.slice(1)].s = "done"; board.add(p, 3); SFX.good(); ctx.vibrate([50, 50, 50]);
          await ui.msg({ kicker: "+3", title: "Mission complete! 🎉", text: "Brag about it or keep it quiet. Your call.", btn: "Back to the night" });
        }
        if (a === "call") {
          const acc = await ui.pickPlayer({ kicker: "Call out", title: "Who's calling someone out?", names: N, extra: [{ id: "back", label: "Cancel" }] });
          if (acc === "back") continue;
          const sus = await ui.pickPlayer({ kicker: esc(N[acc]), title: "Who are you calling out?", names: N, exclude: [acc] });
          await ui.msg({ kicker: "📣 Call out", title: `${esc(N[acc])}: say their mission out loud!`, text: `Then hand the phone to ${esc(N[sus])} to confirm.`, btn: "Said it" });
          await ui.pass(N[sus], "Answer honestly. Nobody else should see.");
          const open = M[sus].map((m, k) => ({ m, k })).filter(x => x.m.s === "open");
          const ans = await ui.choose({ kicker: esc(N[sus]), title: `Did ${esc(N[acc])} name one of your missions?`, options: [...open.map(x => ({ id: "m" + x.k, label: "Yes: " + esc(x.m.t) })), { id: "no", label: "❌ No, they got it wrong" }] });
          if (ans === "no") { board.add(acc, -1); SFX.bad(); await ui.msg({ kicker: "−1", title: "Wrong call!", text: `${esc(N[acc])} loses a point.`, btn: "Back to the night" }); }
          else {
            const k = +ans.slice(1); M[sus][k].s = "busted"; board.add(acc, 2); SFX.buzz();
            const nm = { t: draw(), s: "open" }; M[sus].push(nm);
            await ui.reveal({ kicker: esc(N[sus]), html: `<div class="tag">Busted, so here's a new mission</div><div class="sub" style="font-size:20px;font-weight:800;color:#fff">🎯 ${esc(nm.t)}</div>` });
            await ui.msg({ kicker: "+2", title: `Busted! ${esc(N[acc])} got it.`, text: `${esc(N[sus])} has a new mission.`, btn: "Back to the night" });
          }
        }
      }
      const html = `<div class="list">${N.map((nm, i) => `<div class="li" style="flex-direction:column;align-items:stretch"><b>${esc(nm)}</b>${M[i].map(m => `<small>${m.s === "done" ? "✅" : m.s === "busted" ? "🚨" : "⬜"} ${esc(m.t)}</small>`).join("")}</div>`).join("")}</div>`;
      return ctx.finish({ board, html: `<h3 class="sec">All missions</h3>${html}<h3 class="sec">Scores</h3>` });
    }
  });

  /* ======================= SHIRT SWAP ======================= */
  const SUITS = {
    football: [["managers", "📋", "Manager"], ["stadiums", "🏟️", "Stadium"], ["clubs", "🛡️", "Club"], ["goalkeepers", "🧤", "Goalkeeper"]],
    general: [["g-animals", "🦁", "Animal"], ["g-food", "🍔", "Food"], ["g-jobs", "👷", "Job"], ["g-films", "🎬", "Film/TV"]]
  };
  G.push({
    id: "shirtswap", name: "Shirt Swap", emoji: "👕", color: "#3dc8ff", section: "bluff", min: 3, max: 8,
    tagline: "The phone is the card. Lie about it.",
    pitch: "Hand the phone over with a claim. True or false? Or peek and pass it on.",
    rules: [
      "The phone deals you a secret card from one of four types (e.g. Manager, Stadium, Club, Goalkeeper).",
      "Pick who to hand it to and <b>claim</b> what type it is. You can lie!",
      "They either call <b>True</b> or <b>False</b>, or <b>peek and pass it on</b> with their own claim.",
      "Wrong call? You take the card. Right call? The person who handed it over takes it.",
      "Collect the loser's limit of one type and you lose."
    ],
    options: [{ id: "theme", label: "Card types", type: "choice", def: "football", choices: [["football", "⚽ Football"], ["general", "🌍 General"]] },
      { id: "lose", label: "Lose at", type: "step", min: 3, max: 5, def: 4, fmt: v => `${v} of a kind` }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const suits = SUITS[o.theme];
      const pack = ctx.Packs.get(o.theme === "football" ? "football" : "general");
      const items = s => (pack.find(c => c.id === s[0]) || { words: [] }).words.filter(w => w[1] <= 2).map(w => w[0]);
      const piles = N.map(() => suits.map(() => 0));
      const pileHTML = () => `<div class="list">${N.map((nm, i) => `<div class="li"><span>${esc(nm)}</span><span>${suits.map((s, k) => `${s[1]}×${piles[i][k]}`).join("&nbsp; ")}</span></div>`).join("")}</div>`;
      let cur = U.rnd(n), loser = -1;
      while (loser < 0) {
        ctx.status(`${N[cur]}'s turn`);
        await ui.msg({ kicker: "Piles", title: `${esc(N[cur])} deals next`, center: false, html: pileHTML(), btn: "Deal a card" });
        const sk = U.rnd(suits.length), item = U.pick(items(suits[sk]));
        const seen = new Set([cur]);
        let from = cur;
        await ui.pass(N[from]);
        await ui.reveal({ kicker: "Your card", html: `<div class="emoji">${suits[sk][1]}</div>` + tagged(suits[sk][2], esc(item)) });
        for (;;) {
          const to = await ui.pickPlayer({ kicker: esc(N[from]), title: "Who are you handing it to?", names: N, exclude: [...seen] });
          const claim = +(await ui.choose({ kicker: esc(N[from]), title: `What do you tell ${esc(N[to])} it is?`, cols: 2, options: suits.map((s, k) => ({ id: String(k), label: s[2], emoji: s[1], cls: "big" })) }));
          seen.add(to);
          const canPeek = seen.size < n;
          const act = await ui.choose({
            kicker: `Hand the phone to ${esc(N[to])}`, title: `${esc(N[from])} says: “This is a ${suits[claim][2]} ${suits[claim][1]}”`,
            text: `${esc(N[to])}, is it true?`,
            options: [{ id: "true", label: "✅ True", cls: "big" }, { id: "false", label: "❌ False", cls: "big" }, ...(canPeek ? [{ id: "peek", label: "👀 Peek and pass it on" }] : [])]
          });
          if (act === "peek") {
            await ui.reveal({ kicker: esc(N[to]), html: `<div class="emoji">${suits[sk][1]}</div>` + tagged(suits[sk][2], esc(item), `${esc(N[from])} claimed: ${suits[claim][2]}`) });
            from = to; continue;
          }
          const truth = claim === sk, right = (act === "true") === truth;
          const taker = right ? from : to;
          piles[taker][sk]++;
          right ? SFX.good() : SFX.bad();
          await ui.msg({
            kicker: right ? "Good call!" : "Wrong call!", title: `It was a ${suits[sk][2]} ${suits[sk][1]}`,
            html: `<div class="big-card">${esc(item)}</div><p class="lead"><b>${esc(N[taker])}</b> takes the card.</p>`, btn: "Continue"
          });
          if (piles[taker][sk] >= o.lose) loser = taker;
          cur = taker;
          break;
        }
      }
      SFX.boom();
      return ctx.finish({ title: `${esc(N[loser])} loses!`, text: "Too many of one kind.", winners: N.filter((_, i) => i !== loser), losers: [loser], html: pileHTML() });
    }
  });

  /* ======================= MATCHDAYS ======================= */
  const SIZES = { 5: [2, 3, 2, 3, 3], 6: [2, 3, 4, 3, 4], 7: [2, 3, 3, 4, 4], 8: [3, 4, 4, 5, 5], 9: [3, 4, 4, 5, 5], 10: [3, 4, 4, 5, 5] };
  G.push({
    id: "matchdays", name: "Matchdays", emoji: "🐍", color: "#a3e635", section: "bluff", min: 5, max: 10,
    tagline: "Moles are throwing games.",
    pitch: "Pick lineups for five matchdays. Hidden moles secretly throw the games.",
    rules: [
      "Secret roles: most of you are the <b>Squad</b>, a few are <b>Moles</b> who know each other.",
      "Each matchday the captain picks a lineup. Everyone votes on it with a thumbs up or down. Five rejected lineups in a row and the Moles win.",
      "Players in the lineup secretly choose <b>Play</b> or <b>Throw</b>. Squad players can only Play.",
      "One Throw loses the match (two on matchday 4 with 7+ players).",
      "Squad wins 3 matches: Squad wins. Lose 3: Moles win. Nobody gets knocked out."
    ],
    async run(ctx) {
      const { ui, names: N, n } = ctx;
      const moleN = n <= 6 ? 2 : n <= 9 ? 3 : 4;
      const moles = new Set(U.sample(U.range(n), moleN));
      await ui.msg({ kicker: "Kit room", title: "Secret roles", text: `There are <b>${moleN} Moles</b> in this squad. Pass the phone round.`, btn: "Deal roles" });
      for (let i = 0; i < n; i++) {
        const m = moles.has(i);
        await ui.passReveal(N[i], m
          ? `<div class="emoji">🐍</div>` + tagged("You're a", "MOLE", `Fellow moles: <b>${[...moles].filter(x => x !== i).map(x => esc(N[x])).join(", ")}</b>. Throw 3 matches.`)
          : `<div class="emoji">💪</div>` + tagged("You're in the", "SQUAD", "Win 3 matches. Watch out for the moles."), { danger: m });
      }
      const res = []; let cap = U.rnd(n), rejects = 0;
      const strip = () => `<div class="team-score">${U.range(5).map(k => `<div style="--tc:${res[k] === "W" ? "#2ee59d" : res[k] === "L" ? "#ff4d5e" : "#555"}">MD${k + 1}<b>${res[k] === "W" ? "✅" : res[k] === "L" ? "❌" : SIZES[n][k]}</b></div>`).join("")}</div>`;
      while (res.filter(x => x === "W").length < 3 && res.filter(x => x === "L").length < 3) {
        const md = res.length, size = SIZES[n][md], needs = md === 3 && n >= 7 ? 2 : 1;
        ctx.status(`Matchday ${md + 1}`);
        await ui.msg({ kicker: `Matchday ${md + 1}`, title: `${esc(N[cap])} is captain`, center: false, html: `${strip()}<p class="lead">Pick <b>${size}</b> players${needs > 1 ? ". This match needs <b>2 throws</b> to lose" : ""}. Rejected lineups in a row: <b>${rejects}/5</b>.</p>`, btn: "Pick lineup" });
        const pick = (await ui.multiPick({ kicker: esc(N[cap]), title: `Pick ${size} players`, options: N.map((nm, i) => ({ id: String(i), label: esc(nm) })), count: size })).map(Number);
        const v = await ui.choose({ kicker: "Lineup vote", title: pick.map(i => esc(N[i])).join(", "), text: "Everyone votes on three: thumbs up or down. Majority wins, and a tie rejects it.", options: [{ id: "y", label: "👍 Approved", cls: "big" }, { id: "n", label: "👎 Rejected", cls: "big" }] });
        if (v === "n") {
          rejects++; SFX.bad(); cap = (cap + 1) % n;
          if (rejects >= 5) { res.push("L", "L", "L"); break; }
          continue;
        }
        rejects = 0;
        let throws = 0;
        for (const p of pick) {
          await ui.pass(N[p], "Make your choice in secret.");
          const m = moles.has(p);
          const c = await ui.choose({ kicker: esc(N[p]), title: "Play or throw?", options: [{ id: "play", label: "⚽ Play to win", cls: "big" }, { id: "throw", label: m ? "🫣 Throw it" : "🫣 Throw it (moles only)", cls: "big", disabled: !m }] });
          if (c === "throw") throws++;
        }
        await ui.msg({ kicker: `Matchday ${md + 1}`, title: "Full-time result…", text: "Drumroll 🥁", btn: "Reveal" });
        const lost = throws >= needs;
        res.push(lost ? "L" : "W");
        lost ? SFX.bad() : SFX.good();
        await ui.msg({ kicker: lost ? "Defeat" : "Victory", title: lost ? `Lost! ${U.plural(throws, "throw")} found.` : throws ? `Won, despite ${U.plural(throws, "throw")}!` : "Won! Clean performance.", html: strip(), btn: "Continue" });
        cap = (cap + 1) % n;
      }
      const molesWin = res.filter(x => x === "L").length >= 3;
      const winners = U.range(n).filter(i => moles.has(i) === molesWin).map(i => N[i]);
      return ctx.finish({
        title: molesWin ? "The Moles win! 🐍" : "The Squad wins! 💪", winners, losers: U.range(n).filter(i => moles.has(i) !== molesWin),
        text: rejects >= 5 ? "Five rejected lineups in a row. The dressing room collapsed." : "",
        html: `<div class="list">${N.map((nm, i) => `<div class="li ${moles.has(i) ? "bad" : ""}"><span>${esc(nm)}</span>${moles.has(i) ? '<span class="tag-pill red">Mole</span>' : ""}</div>`).join("")}</div>`
      });
    }
  });

  /* ======================= DRESSING ROOM (night game) ======================= */
  G.push({
    id: "dressingroom", name: "Dressing Room", emoji: "🌙", color: "#7c8cff", section: "bluff", min: 5, max: 15,
    tagline: "Snakes in the squad. Night falls.",
    pitch: "A night-and-day hidden role game. The phone is the narrator.",
    rules: [
      "Roles: 🐍 <b>Snakes</b> (know each other), 🩺 <b>Physio</b> (protects one player each night), 🟨 <b>Ref</b> (checks one player each night), and the 💪 <b>Squad</b>.",
      "<b>Night:</b> pass the phone to every player. Everyone taps something so nobody can tell roles from timing.",
      "<b>Morning:</b> the phone announces who the Snakes took out (unless the Physio saved them).",
      "<b>Day:</b> discuss, then vote someone out of the dressing room.",
      "The Squad wins when every Snake is gone. The Snakes win when they equal the rest."
    ],
    options: [{ id: "mins", label: "Day discussion", type: "step", min: 1, max: 6, def: 3, unit: " min" }, { id: "reveal", label: "Reveal role when voted out", type: "toggle", def: true }, { id: "voice", label: "Narrator voice", type: "toggle", def: true }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const say = t => o.voice && ctx.speak(t);
      const snakeN = n <= 6 ? 1 : n <= 10 ? 2 : 3;
      const ord = U.shuffle(U.range(n));
      const role = Array(n).fill("squad");
      ord.slice(0, snakeN).forEach(i => role[i] = "snake"); role[ord[snakeN]] = "physio"; role[ord[snakeN + 1]] = "ref";
      const alive = new Set(U.range(n));
      const R = { snake: ["🐍", "a SNAKE"], physio: ["🩺", "the PHYSIO"], ref: ["🟨", "the REF"], squad: ["💪", "in the SQUAD"] };
      const desc = { snake: "Each night, pick a teammate to take out.", physio: "Each night, protect one player (not the same one twice in a row).", ref: "Each night, check if one player is a Snake.", squad: "Find the Snakes and vote them out." };
      await ui.msg({ kicker: "Pre-season", title: "Deal the roles", text: `${snakeN} Snake${snakeN > 1 ? "s" : ""}, 1 Physio, 1 Ref. Pass the phone round.`, btn: "Deal" });
      for (let i = 0; i < n; i++) {
        const others = role[i] === "snake" && snakeN > 1 ? `<br>Fellow snakes: <b>${U.range(n).filter(x => role[x] === "snake" && x !== i).map(x => esc(N[x])).join(", ")}</b>` : "";
        await ui.passReveal(N[i], `<div class="emoji">${R[role[i]][0]}</div>` + tagged("You are", R[role[i]][1], desc[role[i]] + others), { danger: role[i] === "snake" });
      }
      const win = () => {
        const s = [...alive].filter(i => role[i] === "snake").length, rest = alive.size - s;
        return s === 0 ? "squad" : s >= rest ? "snake" : null;
      };
      let night = 0, lastSave = -1, w = null;
      const roleTag = i => `${R[role[i]][0]} ${role[i] === "squad" ? "Squad" : role[i][0].toUpperCase() + role[i].slice(1)}`;
      while (!w) {
        night++; ctx.status(`Night ${night}`);
        say("Night falls on the training ground. Pass the phone around. Everyone makes a choice.");
        await ui.msg({ kicker: `Night ${night}`, title: "🌙 Night falls", text: "Pass the phone to each player in seat order. Everyone taps a name.", btn: "Begin the night" });
        const votes = N.map(() => 0); let save = -1;
        for (const i of U.range(n).filter(x => alive.has(x))) {
          await ui.pass(N[i], "Shh. Night time.");
          const targets = [...alive];
          if (role[i] === "snake") {
            const t = await ui.pickPlayer({ kicker: "🐍 Snake", title: "Who do you take out?", names: N, only: targets.filter(x => role[x] !== "snake") });
            votes[t]++;
          } else if (role[i] === "physio") {
            save = await ui.pickPlayer({ kicker: "🩺 Physio", title: "Who do you protect tonight?", names: N, only: targets.filter(x => x !== lastSave), text: lastSave >= 0 ? `Not ${esc(N[lastSave])} again.` : "" });
          } else if (role[i] === "ref") {
            const c = await ui.pickPlayer({ kicker: "🟨 Ref", title: "Who do you check?", names: N, only: targets, exclude: [i] });
            await ui.reveal({ kicker: "Ref's check", html: `<div class="emoji">${role[c] === "snake" ? "🐍" : "✅"}</div>` + tagged(esc(N[c]), role[c] === "snake" ? "IS A SNAKE" : "is clean"), danger: role[c] === "snake" });
          } else {
            await ui.pickPlayer({ kicker: "💪 Squad", title: "Tap anyone", text: "Nothing happens. It just keeps everyone's turn the same length.", names: N, only: targets, exclude: [i] });
          }
        }
        lastSave = save;
        const mx = Math.max(...votes); const victim = U.pick(U.range(n).filter(i => votes[i] === mx && mx > 0));
        let news;
        if (victim === save) { news = "The Snakes struck, but the Physio saved them. Nobody is out!"; SFX.good(); }
        else { alive.delete(victim); news = `${N[victim]} was taken out in the night.`; SFX.bad(); }
        say(`Good morning. ${news}`);
        await ui.msg({ kicker: `Morning ${night}`, title: "☀️ " + esc(news), html: victim !== save && o.reveal ? `<p class="lead">They were ${roleTag(victim)}.</p>` : "", btn: "Continue" });
        if ((w = win())) break;
        ctx.status(`Day ${night}`);
        say("Discuss. Who is the snake?");
        await ui.countdown({ kicker: `Day ${night}`, title: "Who's the snake?", seconds: o.mins * 60, html: `<p class="lead">${alive.size} players left.</p>`, btns: [{ id: "v", label: "Go to the vote" }] });
        const out = await ui.pickPlayer({ kicker: "Vote", title: "Who's voted out?", text: "Point on three. Tap who got the most votes.", names: N, only: [...alive], extra: [{ id: "none", label: "🤝 Tie / nobody" }] });
        if (out !== "none") {
          alive.delete(out); SFX.buzz();
          say(`${N[out]} has left the dressing room.`);
          await ui.msg({ kicker: "Voted out", title: `${esc(N[out])} is gone`, text: o.reveal ? `They were ${roleTag(out)}.` : "Their role stays secret…", btn: "Continue" });
        }
        w = win();
      }
      say(w === "squad" ? "The squad wins. The snakes are out." : "The snakes have taken over the dressing room.");
      return ctx.finish({
        title: w === "squad" ? "The Squad wins! 💪" : "The Snakes win! 🐍",
        winners: U.range(n).filter(i => (role[i] === "snake") === (w === "snake")).map(i => N[i]),
        losers: U.range(n).filter(i => (role[i] === "snake") !== (w === "snake")),
        html: `<div class="list">${N.map((nm, i) => `<div class="li ${role[i] === "snake" ? "bad" : ""}"><span>${alive.has(i) ? "" : "💀 "}${esc(nm)}</span><span>${roleTag(i)}</span></div>`).join("")}</div>`
      });
    }
  });
})();
