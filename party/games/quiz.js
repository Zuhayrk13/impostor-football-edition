/* Quiz & Numbers games */
(() => {
  "use strict";
  const G = window.SN_GAMES = window.SN_GAMES || [];
  const { U, SFX, kit } = SN;
  const esc = U.esc;

  /* ======================= FEE FIGHT ======================= */
  // [question, answer, unit-prefix, unit-suffix]
  const FEES = {
    football: [
      ["Neymar's fee from Barcelona to PSG in 2017 (€m)", 222, "€", "m"], ["Kylian Mbappé's fee from Monaco to PSG (€m)", 180, "€", "m"],
      ["Man City's record points total in the 2017-18 Premier League", 100, "", " pts"], ["Alan Shearer's Premier League goals (the all-time record)", 260, "", " goals"],
      ["Erling Haaland's Premier League goals in 2022-23 (a record)", 36, "", " goals"], ["The year the very first World Cup was played", 1930, "", ""],
      ["Wembley Stadium's capacity", 90000, "", ""], ["The year the Premier League began", 1992, "", ""], ["The year Liverpool FC were founded", 1892, "", ""],
      ["The year Real Madrid were founded", 1902, "", ""], ["The year FC Barcelona were founded", 1899, "", ""], ["Paul Pogba's fee from Juventus to Man United in 2016 (£m)", 89, "£", "m"],
      ["Virgil van Dijk's fee from Southampton to Liverpool (£m)", 75, "£", "m"], ["Cristiano Ronaldo's fee from Man United to Real Madrid in 2009 (£m)", 80, "£", "m"],
      ["Gareth Bale's fee from Tottenham to Real Madrid in 2013 (£m)", 85, "£", "m"], ["Jack Grealish's fee from Aston Villa to Man City (£m)", 100, "£", "m"],
      ["Declan Rice's fee from West Ham to Arsenal (£m)", 105, "£", "m"], ["Lionel Messi's total Ballon d'Or wins", 8, "", ""], ["Cristiano Ronaldo's total Ballon d'Or wins", 5, "", ""],
      ["Leicester's pre-season title odds in 2015-16 (X to 1)", 5000, "", "-1"], ["Shane Long's record for the fastest Premier League goal (seconds)", 7.69, "", "s"],
      ["Sadio Mané's record fastest Premier League hat-trick (seconds)", 176, "", "s"], ["The year England won the World Cup", 1966, "", ""],
      ["The year Germany beat Brazil 7-1", 2014, "", ""], ["The year of Agüero's 93:20 title winner", 2012, "", ""], ["The year of Maradona's Hand of God", 1986, "", ""],
      ["Jude Bellingham's fee from Dortmund to Real Madrid (€m, before add-ons)", 103, "€", "m"], ["João Félix's fee from Benfica to Atlético Madrid (€m)", 126, "€", "m"],
      ["Antoine Griezmann's fee from Atlético to Barcelona in 2019 (€m)", 120, "€", "m"], ["Romelu Lukaku's fee from Inter to Chelsea in 2021 (£m)", 97.5, "£", "m"],
      ["Harry Maguire's fee from Leicester to Man United (£m)", 80, "£", "m"], ["Man United's total Premier League titles", 13, "", ""], ["Arsenal's unbeaten league run that ended in 2004 (games)", 49, "", " games"],
      ["The Camp Nou's capacity before its rebuild", 99354, "", ""], ["Borussia Dortmund's stadium capacity (Signal Iduna Park)", 81365, "", ""], ["Lionel Messi's goals in the calendar year 2012", 91, "", " goals"],
      ["Thierry Henry's goals for Arsenal (all competitions)", 228, "", " goals"], ["Wayne Rooney's goals for Man United (all competitions)", 253, "", " goals"],
      ["The year Sir Alex Ferguson retired", 2013, "", ""], ["How many years Arsène Wenger managed Arsenal", 22, "", " years"], ["Peter Crouch's height (cm)", 201, "", "cm"],
      ["The year Chelsea first won the Champions League", 2012, "", ""], ["Enzo Fernández's fee from Benfica to Chelsea in January 2023 (£m)", 106.8, "£", "m"],
      ["Zinedine Zidane's fee from Juventus to Real Madrid in 2001 (€m)", 77.5, "€", "m"], ["Number of teams at the 2026 World Cup", 48, "", " teams"]
    ],
    general: [
      ["Height of the Burj Khalifa (metres)", 828, "", "m"], ["Bones in the adult human body", 206, "", ""], ["The year of the first Moon landing", 1969, "", ""],
      ["UN member countries", 193, "", ""], ["The year the Titanic sank", 1912, "", ""], ["Keys on a standard piano", 88, "", ""], ["The year the first iPhone launched", 2007, "", ""],
      ["Height of Mount Everest (metres)", 8849, "", "m"], ["Length of a marathon (km)", 42.195, "", "km"], ["The year World War II ended", 1945, "", ""],
      ["The year Netflix was founded", 1997, "", ""], ["States in the USA", 50, "", ""], ["Height of the Statue of Liberty including its base (metres)", 93, "", "m"],
      ["Queen Elizabeth II's age when she died", 96, "", ""], ["The year YouTube was founded", 2005, "", ""], ["Teeth in a full adult set", 32, "", ""],
      ["Usain Bolt's 100m world record (seconds)", 9.58, "", "s"], ["The year Michael Jackson's 'Thriller' album came out", 1982, "", ""], ["Seasons of Friends", 10, "", ""],
      ["Boiling point of water in Fahrenheit", 212, "", "°F"], ["Minutes in a day", 1440, "", ""], ["Height of the Eiffel Tower today (metres)", 330, "", "m"],
      ["The year Minecraft was fully released", 2011, "", ""], ["Players in a rugby union team", 15, "", ""], ["Hearts an octopus has", 3, "", ""],
      ["Squares on a chessboard", 64, "", ""], ["The year the Berlin Wall fell", 1989, "", ""], ["Legs on a lobster", 10, "", ""], ["Years in a millennium", 1000, "", ""],
      ["Speed limit on UK motorways (mph)", 70, "", "mph"]
    ]
  };
  const fmtN = (v, p = "", s = "") => p + (Number.isInteger(v) && Math.abs(v) >= 10000 ? v.toLocaleString("en-GB") : String(v)) + s;
  G.push({
    id: "feefight", name: "Fee Fight", emoji: "💸", color: "#4ade80", section: "quiz", min: 3, max: 10,
    tagline: "Nobody knows. Bet on who's closest.",
    pitch: "Guess the number, then bet on whose guess is closest without going over.",
    rules: [
      "A number question appears, like a transfer fee or a stadium capacity.",
      "Everyone secretly types a guess.",
      "Guesses are lined up in order. Everyone secretly bets on the guess that's <b>closest without going over</b> (or “all too high”).",
      "Correct bet pays out. Edge bets pay more (2 to 5 points).",
      "Whoever wrote the winning guess gets +3."
    ],
    options: ["theme", { id: "rounds", label: "Questions", type: "step", min: 3, max: 12, def: 6 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const board = new ctx.Board(N);
      const list = o.theme === "mixed" ? [...FEES.football, ...FEES.general] : FEES[o.theme];
      for (let r = 1; r <= o.rounds; r++) {
        ctx.status(`Question ${r}/${o.rounds}`);
        const [q, ans, pre, suf] = ctx.Packs.draw(list, 1, "feefight", x => x[0])[0];
        await ui.msg({ kicker: `Question ${r} of ${o.rounds}`, title: esc(q), text: "Pass the phone. Everyone secretly guesses.", btn: "Start guessing" });
        const g = [];
        for (let i = 0; i < n; i++) { await ui.pass(N[i]); g[i] = await ui.ask({ kicker: esc(N[i]), title: esc(q), type: "number", placeholder: "Your guess", btn: "Lock it in" }); }
        const uniq = [...new Set(g)].sort((a, b) => a - b);
        const slots = [{ v: -Infinity, label: "All too high" }, ...uniq.map(v => ({ v, label: fmtN(v, pre, suf), by: U.range(n).filter(i => g[i] === v) }))];
        const pay = k => { if (k === 0) return 5; const m = slots.length - 1; const mid = (m + 1) / 2; const d = Math.abs(k - mid); return Math.min(5, 2 + Math.floor(d)); };
        const slotHTML = () => `<div class="list">${slots.map((s, k) => `<div class="li"><span>${esc(s.label)}</span><small>${s.by ? s.by.map(i => esc(N[i])).join(", ") + " · " : ""}pays ${pay(k)}</small></div>`).join("")}</div>`;
        await ui.msg({ kicker: "The line-up", title: "All the guesses", center: false, html: slotHTML(), btn: "Place secret bets" });
        const bets = [];
        for (let i = 0; i < n; i++) {
          await ui.pass(N[i], "Bet in secret.");
          bets[i] = +(await ui.choose({ kicker: esc(N[i]), title: "Which is closest without going over?", options: slots.map((s, k) => ({ id: String(k), label: esc(s.label), sub: `pays ${pay(k)}` })) }));
        }
        let win = 0; slots.forEach((s, k) => { if (k > 0 && s.v <= ans) win = k; });
        const snap = board.snapshot();
        bets.forEach((b, i) => { if (b === win) board.add(i, pay(win)); });
        if (win > 0) slots[win].by.forEach(i => board.add(i, 3));
        SFX.reveal();
        await ui.msg({
          kicker: "The answer", title: fmtN(ans, pre, suf), center: false,
          html: `<p class="lead">${win === 0 ? "Everyone guessed too high!" : `Winning guess: <b>${esc(slots[win].label)}</b> by ${slots[win].by.map(i => esc(N[i])).join(", ")}`}</p>${board.html(board.diff(snap))}`,
          btn: r < o.rounds ? "Next question" : "Finish"
        });
      }
      return ctx.finish({ board });
    }
  });

  /* ======================= FAKE PUNDIT ======================= */
  const FACTS = [
    ["Before becoming a manager, José Mourinho worked for Bobby Robson as a ___", "translator"],
    ["Arsenal were founded in 1886 by workers at a ___", "munitions factory"],
    ["Juventus wear black and white because they copied the kit of English club ___", "Notts County"],
    ["Manchester United were originally called ___", "Newton Heath"],
    ["PSV Eindhoven was founded for workers of the electronics company ___", "Philips"],
    ["In 1966 the stolen World Cup trophy was found under a hedge by a dog called ___", "Pickles"],
    ["Zlatan Ibrahimović has a black belt in ___", "taekwondo"],
    ["Brazil legend Sócrates was also a qualified ___", "doctor"],
    ["Across his whole career, Gary Lineker never received a ___", "yellow or red card"],
    ["The first official international, Scotland vs England in 1872, finished ___", "0-0"],
    ["Cristiano Ronaldo was named after US president ___", "Ronald Reagan"],
    ["Messi's first agreement with Barcelona was famously written on a ___", "paper napkin"],
    ["Everton's nickname 'The Toffees' comes from a local ___", "toffee shop"],
    ["Iceland's joint manager at Euro 2016, Heimir Hallgrímsson, was also a part-time ___", "dentist"],
    ["At Italia 90, Roger Milla danced at the corner flag aged ___", "38"],
    ["The octopus that 'predicted' 2010 World Cup results was called ___", "Paul"],
    ["After scoring at Old Trafford in 2011, Mario Balotelli's T-shirt read: ___", "Why always me?"],
    ["At France 98, Laurent Blanc kissed Fabien Barthez's ___ before every game", "bald head"],
    ["Before going pro, Jamie Vardy worked in a factory making medical ___", "splints"],
    ["René Higuita's famous 1995 save against England is called the ___ kick", "scorpion"],
    ["Sheffield FC, the world's oldest football club, was founded in the year ___", "1857"],
    ["The 'Real' in Real Madrid means ___", "royal"],
    ["Athletic Club of Bilbao only field players with connections to the ___ region", "Basque"],
    ["Tottenham 'Hotspur' is named after the nickname of a medieval nobleman, Sir Henry ___", "Percy"],
    ["Ajax are named after a hero from ___ mythology", "Greek"],
    ["After Arsenal left Highbury in 2006, the stadium was turned into ___", "flats"],
    ["The first ever Premier League goal was scored by Brian Deane for ___", "Sheffield United"],
    ["David Beckham's famous halfway-line goal in 1996 was scored against ___", "Wimbledon"],
    ["Gianluigi Buffon made his Serie A debut for ___", "Parma"],
    ["Before becoming a footballer, Ian Wright worked as a ___", "plasterer"],
    ["Pelé's real first name is ___", "Edson"],
    ["The penalty kick was invented in 1890 by Irish goalkeeper William ___", "McCrum"],
    ["The Champions League anthem is adapted from a piece by the composer ___", "Handel"],
    ["Liverpool's anthem 'You'll Never Walk Alone' comes from a ___", "musical"],
    ["Diego Maradona's 'Goal of the Century' at the 1986 World Cup was scored against ___", "England"]
  ];
  G.push({
    id: "fakepundit", name: "Fake Pundit", emoji: "🎙️", color: "#e879f9", section: "quiz", min: 3, max: 8,
    tagline: "Invent a fake fact. Spot the real one.",
    pitch: "Write believable fake answers to strange real football facts. Fool your mates.",
    rules: [
      "A real but strange football fact appears with a blank.",
      "Pass the phone. Everyone secretly writes a <b>fake answer</b> that sounds true.",
      "The real answer is shuffled in with the fakes.",
      "Everyone secretly votes for what they think is true.",
      "Find the truth: +2. Each player your fake fools: +1."
    ],
    options: [{ id: "rounds", label: "Rounds", type: "step", min: 3, max: 10, def: 5 }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      const board = new ctx.Board(N);
      for (let r = 1; r <= o.rounds; r++) {
        ctx.status(`Round ${r}/${o.rounds}`);
        const [q, truth] = ctx.Packs.draw(FACTS, 1, "fakepundit", x => x[0])[0];
        const fill = s => esc(q).replace("___", `<u>${s}</u>`);
        await ui.msg({ kicker: `Round ${r} of ${o.rounds}`, title: fill("&nbsp;?&nbsp;"), text: "Pass the phone. Write a fake answer that sounds believable.", btn: "Start writing" });
        const fakes = [];
        for (let i = 0; i < n; i++) {
          await ui.pass(N[i]);
          fakes[i] = await ui.ask({ kicker: esc(N[i]), title: fill("&nbsp;?&nbsp;"), placeholder: "Your fake answer", maxlength: 40, check: v => U.same(v, truth) ? "Whoa, that's actually the real answer! Write a fake one." : "" });
        }
        const opts = [{ t: truth, by: [] }];
        fakes.forEach((f, i) => { const ex = opts.find(x => U.same(x.t, f)); ex ? ex.by.push(i) : opts.push({ t: f, by: [i] }); });
        const order = U.shuffle(opts);
        const votes = [];
        await ui.msg({ kicker: "Answers", title: "Which one is real?", center: false, html: `<div class="list">${order.map(x => `<div class="li"><span>${esc(x.t)}</span></div>`).join("")}</div>`, btn: "Vote in secret" });
        for (let i = 0; i < n; i++) {
          await ui.pass(N[i], "Vote in secret.");
          votes[i] = +(await ui.choose({ kicker: esc(N[i]), title: fill("&nbsp;?&nbsp;"), options: order.map((x, k) => ({ id: String(k), label: esc(x.t), disabled: x.by.length === 1 && x.by[0] === i, sub: x.by.includes(i) ? "yours" : "" })) }));
        }
        const snap = board.snapshot();
        votes.forEach((k, i) => {
          const o2 = order[k];
          if (o2.t === truth && !o2.by.length) board.add(i, 2);
          else o2.by.filter(a => a !== i).forEach(a => board.add(a, 1));
        });
        SFX.reveal();
        await ui.msg({
          kicker: "The truth", title: fill(esc(truth)), center: false,
          html: `<div class="list">${order.map((x, k) => { const who = U.range(n).filter(i => votes[i] === k); return `<div class="li ${x.t === truth && !x.by.length ? "hl" : ""}"><span>${esc(x.t)}<br><small>${x.t === truth && !x.by.length ? "✅ REAL" : "by " + x.by.map(i => esc(N[i])).join(", ")}</small></span><small>${who.map(i => esc(N[i])).join(", ") || "no votes"}</small></div>`; }).join("")}</div>${board.html(board.diff(snap))}`,
          btn: r < o.rounds ? "Next round" : "Finish"
        });
      }
      return ctx.finish({ board });
    }
  });

  /* ======================= MATCHDAY LIVE QUIZ ======================= */
  const QUIZ = {
    football: [
      ["Which country won the 2014 World Cup?", "Germany"], ["Which club is nicknamed 'The Gunners'?", "Arsenal"], ["Who scored the 'Hand of God' goal?", "Diego Maradona"],
      ["Which country hosted the 2018 World Cup?", "Russia"], ["Which club signed Cristiano Ronaldo from Sporting in 2003?", "Manchester United"],
      ["How many players does each team have on the pitch?", "11"], ["Which country has won the most men's World Cups?", "Brazil"], ["Which English club plays at Anfield?", "Liverpool"],
      ["Which club is known as 'Los Blancos'?", "Real Madrid"], ["Who won the 2022 World Cup?", "Argentina"], ["Who managed Man United from 1986 to 2013?", "Sir Alex Ferguson"],
      ["In which city is the San Siro?", "Milan"], ["Which club won the 2015-16 Premier League as 5000-1 outsiders?", "Leicester City"], ["Which player is nicknamed 'CR7'?", "Cristiano Ronaldo"],
      ["What colour card means a sending-off?", "Red"], ["Which country does Mohamed Salah play for?", "Egypt"], ["Who scored the 93:20 title winner for Man City in 2012?", "Sergio Agüero"],
      ["What is Barcelona's stadium called?", "Camp Nou"], ["Which country won Euro 2016?", "Portugal"], ["Which country won Euro 2020 (played in 2021)?", "Italy"],
      ["Which country won Euro 2024?", "Spain"], ["Which German club plays at the Allianz Arena?", "Bayern Munich"], ["Which club is nicknamed 'The Toffees'?", "Everton"],
      ["Which club is nicknamed 'The Magpies'?", "Newcastle United"], ["Who was Arsenal manager for 22 years?", "Arsène Wenger"], ["What nationality is Erling Haaland?", "Norwegian"],
      ["Which club did Messi join when he left Barcelona in 2021?", "PSG"], ["Which MLS club did Messi join in 2023?", "Inter Miami"], ["Who won the first World Cup in 1930?", "Uruguay"],
      ["Which country hosted the 2010 World Cup?", "South Africa"], ["Who did Germany beat 7-1 at the 2014 World Cup?", "Brazil"], ["Who bought Chelsea in 2003?", "Roman Abramovich"],
      ["What is Juventus's famous nickname?", "The Old Lady"], ["Who is Arsenal's all-time record goalscorer?", "Thierry Henry"], ["Who is Man United's all-time record goalscorer?", "Wayne Rooney"],
      ["Which country is Luka Modrić from?", "Croatia"], ["Which goalkeeper is nicknamed 'Gigi'?", "Gianluigi Buffon"], ["In which country is Ajax?", "Netherlands"],
      ["What does VAR stand for?", "Video Assistant Referee"], ["Who won the 2005 Champions League final in Istanbul?", "Liverpool"], ["Who did Liverpool beat in the 2005 final?", "AC Milan"],
      ["Which club is nicknamed 'The Red Devils'?", "Manchester United"], ["Which London club plays at Stamford Bridge?", "Chelsea"], ["Which club won the treble in 1999?", "Manchester United"],
      ["Which country does Kevin De Bruyne play for?", "Belgium"], ["Which player gave his name to the chipped 'Panenka' penalty?", "Antonín Panenka"],
      ["Which player is nicknamed 'The Egyptian King'?", "Mohamed Salah"], ["Who is England's men's all-time record goalscorer?", "Harry Kane"], ["Who did Zidane headbutt in the 2006 World Cup final?", "Marco Materazzi"],
      ["Who won the first Premier League title in 1992-93?", "Manchester United"], ["Which club went unbeaten in the 2003-04 Premier League?", "Arsenal"],
      ["How many points do you get for a league win?", "3"], ["Which national team is called the 'Three Lions'?", "England"], ["Which country's team is 'La Albiceleste'?", "Argentina"],
      ["Which country's team is 'Les Bleus'?", "France"], ["Which country won the 2023 Women's World Cup?", "Spain"], ["Which country won Women's Euro 2022?", "England"],
      ["Which Dutch legend has a famous 'turn' named after him?", "Johan Cruyff"], ["Paolo Maldini is a legend of which club?", "AC Milan"], ["Francesco Totti is a legend of which club?", "Roma"],
      ["Who is the Premier League's all-time top scorer?", "Alan Shearer"], ["What do you call three goals by one player in a match?", "A hat-trick"],
      ["Who scored an overhead kick in the 2018 Champions League final?", "Gareth Bale"], ["Which club is known as 'Spurs'?", "Tottenham Hotspur"]
    ],
    general: [
      ["What is the capital of France?", "Paris"], ["How many continents are there?", "7"], ["Which planet is known as the Red Planet?", "Mars"], ["What is the largest ocean?", "Pacific"],
      ["What's the chemical symbol for gold?", "Au"], ["How many sides does a hexagon have?", "6"], ["Who painted the Mona Lisa?", "Leonardo da Vinci"], ["What is the tallest building in the world?", "Burj Khalifa"],
      ["Which country is home to the kangaroo?", "Australia"], ["What is the capital of Japan?", "Tokyo"], ["How many days are in a leap year?", "366"], ["What is the largest planet in our solar system?", "Jupiter"],
      ["What gas do plants take in from the air?", "Carbon dioxide"], ["Who wrote Romeo and Juliet?", "William Shakespeare"], ["What is the fastest land animal?", "Cheetah"],
      ["Which country has the largest population?", "India"], ["What is the hardest natural substance?", "Diamond"], ["How many legs does a spider have?", "8"],
      ["Which instrument has 88 keys?", "Piano"], ["What colour do you get by mixing blue and yellow?", "Green"], ["What is the currency of Japan?", "Yen"],
      ["Which planet is famous for its rings?", "Saturn"], ["What is the biggest country by area?", "Russia"], ["Who was the first person to walk on the Moon?", "Neil Armstrong"],
      ["Which school does Harry Potter attend?", "Hogwarts"], ["What is SpongeBob's best friend called?", "Patrick"], ["In which city is the Statue of Liberty?", "New York"],
      ["What is the boiling point of water in Celsius?", "100"], ["What's the main ingredient in guacamole?", "Avocado"], ["How many minutes are in a day?", "1,440"],
      ["What is the smallest prime number?", "2"], ["What is the capital of Australia?", "Canberra"], ["What is the capital of Canada?", "Ottawa"], ["In which year did the Titanic sink?", "1912"],
      ["Who sang 'Thriller'?", "Michael Jackson"], ["What is the cowboy in Toy Story called?", "Woody"], ["What's the name of the Frozen princess with ice powers?", "Elsa"],
      ["Which superhero is Bruce Wayne?", "Batman"], ["Which superhero is Peter Parker?", "Spider-Man"], ["How many colours are in a rainbow?", "7"], ["What is the largest mammal?", "Blue whale"],
      ["What is the capital of Egypt?", "Cairo"], ["What is the capital of Germany?", "Berlin"], ["What do bees make?", "Honey"], ["How many strings does a standard guitar have?", "6"],
      ["Which language is spoken in Brazil?", "Portuguese"], ["Which country gave the Statue of Liberty to the USA?", "France"], ["What is the capital of Spain?", "Madrid"],
      ["What's the largest desert in Africa?", "Sahara"], ["How many hearts does an octopus have?", "3"], ["Which company makes the PlayStation?", "Sony"], ["What is H2O better known as?", "Water"]
    ]
  };
  const PAD_COLORS = ["#ff4d5e", "#3d8bff", "#ffd23d", "#2ee59d"];
  G.push({
    id: "livequiz", name: "Matchday Live Quiz", emoji: "🔔", color: "#facc15", section: "quiz", min: 2, max: 20,
    tagline: "The phone is the buzzer.",
    pitch: "Put the phone in the middle. The screen splits into buzzers. Fastest finger answers.",
    rules: [
      "Put the phone flat in the middle. Each player (or team) gets a coloured buzzer pad.",
      "Someone reads the question out loud. Slam your pad to buzz in first!",
      "Answer out loud, then tap <b>Show answer</b> to check.",
      "Correct: +1. Wrong: you're locked out and the others can buzz.",
      "Most points after all the questions wins."
    ],
    options: ["theme", { id: "qs", label: "Questions", type: "step", min: 5, max: 30, step: 5, def: 15 },
      { id: "pads", label: "Buzzers", type: "choice", def: "auto", choices: [["auto", "Auto"], ["2", "2 teams"], ["3", "3 teams"], ["4", "4 teams"]], sub: "Auto: one pad per player up to 4 players, otherwise 2 teams" }],
    async run(ctx) {
      const { ui, names: N, n, opts: o } = ctx;
      let pads;
      if (o.pads === "auto" && n <= 4) pads = N.map((nm, i) => ({ name: nm, color: PAD_COLORS[i], members: [i] }));
      else { const k = o.pads === "auto" ? 2 : +o.pads; const t = await ctx.teams(Math.min(k, n)); pads = t.map(x => ({ name: x.emoji + " " + x.name, color: x.color, members: x.members })); }
      const sc = pads.map(() => 0);
      const list = o.theme === "mixed" ? [...QUIZ.football, ...QUIZ.general] : QUIZ[o.theme];
      const qs = ctx.Packs.draw(list, o.qs, "livequiz", x => x[0]);
      await ui.msg({ kicker: "Set up", title: "Phone flat in the middle", text: "Everyone reach your pad. Someone reads each question aloud. Hands off until it's read!", btn: "Let's go" });
      await ui.view({ cls: "full quiz", noHeader: true, body: `<div class="qz pads-${pads.length}" id="qz"></div>` }, (root, done) => {
        const qz = root.querySelector("#qz");
        let qi = 0, state = "ask", buzzed = -1; const locked = new Set();
        const padHTML = (p, i) => `<button class="pad ${i === buzzed ? "buzz" : ""} ${locked.has(i) ? "locked" : ""}" data-p="${i}" style="--pc:${p.color}"><b>${esc(p.name)}</b><span>${sc[i]}</span></button>`;
        const draw = () => {
          const [q, a] = qs[qi];
          let mid;
          if (state === "ask") mid = `<small>Question ${qi + 1}/${qs.length}</small><p class="qz-q">${esc(q)}</p><div class="qz-btns"><button class="btn ghost" data-a="nobody">🤷 Nobody knows</button><button class="btn ghost" data-a="quit">✕</button></div>`;
          else if (state === "buzz") mid = `<small>${esc(pads[buzzed].name)} buzzed!</small><p class="qz-q">${esc(q)}</p><div class="qz-btns"><button class="btn" data-a="show">Show answer</button></div>`;
          else mid = `<small>Answer</small><p class="qz-q">${esc(a)}</p><div class="qz-btns">${buzzed >= 0 ? `<button class="btn good" data-a="right">✅ Right</button><button class="btn danger" data-a="wrong">❌ Wrong</button>` : `<button class="btn" data-a="next">Next question</button>`}</div>`;
          qz.innerHTML = pads.map(padHTML).join("") + `<div class="qz-mid">${mid}</div>`;
          qz.querySelectorAll("[data-p]").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); buzz(+b.dataset.p); }));
          qz.querySelectorAll("[data-a]").forEach(b => b.onclick = () => act(b.dataset.a));
        };
        const buzz = i => {
          if (state !== "ask" || locked.has(i)) return;
          buzzed = i; state = "buzz"; SFX.buzz(); ctx.vibrate(120); draw();
        };
        const next = () => { qi++; locked.clear(); buzzed = -1; state = "ask"; if (qi >= qs.length) done(); else draw(); };
        const act = a => {
          if (a === "quit") { SN.getHeader().onQuit(); return; }
          if (a === "nobody") { buzzed = -1; state = "answer"; SFX.reveal(); draw(); }
          else if (a === "show") { state = "answer"; SFX.reveal(); draw(); }
          else if (a === "right") { sc[buzzed]++; SFX.good(); next(); }
          else if (a === "wrong") {
            SFX.bad(); locked.add(buzzed); buzzed = -1;
            if (locked.size >= pads.length) { state = "answer"; draw(); } else { state = "ask"; draw(); }
          }
          else if (a === "next") next();
        };
        draw();
      });
      const best = Math.max(...sc);
      const html = `<div class="list">${pads.map((p, i) => `<div class="li ${sc[i] === best ? "hl" : ""}"><span>${esc(p.name)}</span><b>${sc[i]}</b></div>`).join("")}</div>`;
      const wi = pads.map((_, i) => i).filter(i => sc[i] === best);
      return ctx.finish({ title: "Full time!", winners: wi.map(i => pads[i].name), losers: pads.filter((_, i) => sc[i] === Math.min(...sc)).flatMap(p => p.members), html });
    }
  });

  /* ======================= GRID LOCK ======================= */
  const CLUBS = [["RMA", "Real Madrid"], ["BAR", "Barcelona"], ["CHE", "Chelsea"], ["MUN", "Man United"], ["ARS", "Arsenal"], ["LIV", "Liverpool"], ["MCI", "Man City"], ["JUV", "Juventus"], ["INT", "Inter"], ["MIL", "AC Milan"], ["BAY", "Bayern"], ["PSG", "PSG"]];
  const NATIONS = [["BRA", "🇧🇷 Brazil"], ["FRA", "🇫🇷 France"], ["ARG", "🇦🇷 Argentina"], ["ESP", "🇪🇸 Spain"], ["NED", "🇳🇱 Netherlands"], ["POR", "🇵🇹 Portugal"], ["GER", "🇩🇪 Germany"], ["ENG", "🏴󠁧󠁢󠁥󠁮󠁧󠁿 England"], ["ITA", "🇮🇹 Italy"], ["BEL", "🇧🇪 Belgium"]];
  // pairs with no well-known answer are never dealt together
  const NO = new Set(["JUV-ENG", "JUV-BEL", "INT-ESP", "PSG-ENG"]);
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  G.push({
    id: "gridlock", name: "Grid Lock", emoji: "#️⃣", color: "#38bdf8", section: "quiz", min: 2, max: 20,
    tagline: "Tic-tac-toe with footballers.",
    pitch: "Two teams battle over a 3×3 grid. Claim a square by naming a player who fits both its club and its country.",
    rules: [
      "Rows are clubs, columns are countries.",
      "On your turn, pick a square and name a player who played for <b>that club</b> and <b>that country</b>.",
      "The rivals accept it or challenge it (settle it with a quick search if you must). Each player can only be used once.",
      "Wrong or rejected answer: your turn's over.",
      "Three in a row wins. Board full? Most squares wins."
    ],
    async run(ctx) {
      const { ui, names: N } = ctx;
      const teams = await ctx.teams(2);
      let rows, cols;
      for (let tries = 0; tries < 500; tries++) {
        rows = U.sample(CLUBS, 3); cols = U.sample(NATIONS, 3);
        if (rows.every(r => cols.every(c => !NO.has(r[0] + "-" + c[0])))) break;
      }
      const owner = Array(9).fill(-1), label = Array(9).fill(""), used = [];
      let t = U.rnd(2), winner = -1, line = null;
      const won = p => LINES.find(L => L.every(k => owner[k] === p));
      while (winner < 0 && owner.includes(-1)) {
        ctx.status(`${teams[t].emoji} ${teams[t].name}'s turn`);
        const cell = await ui.view({
          body: `<div class="stack">${kit.teamStrip(teams, [owner.filter(x => x === 0).length, owner.filter(x => x === 1).length], t)}
            <p class="lead center-text">${teams[t].emoji} <b>${teams[t].name}</b>: pick a square</p>
            <div class="grid4"><div></div>${cols.map(c => `<div class="gh">${esc(c[1])}</div>`).join("")}
            ${rows.map((r, ri) => `<div class="gh row">${esc(r[1])}</div>${cols.map((c, ci) => { const k = ri * 3 + ci; return `<button class="gc ${owner[k] >= 0 ? "own" : ""}" data-k="${k}" style="--tc:${owner[k] >= 0 ? teams[owner[k]].color : "transparent"}" ${owner[k] >= 0 ? "disabled" : ""}>${owner[k] >= 0 ? `${teams[owner[k]].emoji}<small>${esc(label[k])}</small>` : "?"}</button>`; }).join("")}`).join("")}</div></div>`,
          foot: `<button class="btn ghost" data-go="pass">Pass our turn</button>`
        }, (root, done) => root.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { SFX.tap(); done(+b.dataset.k); }));
        if (cell === "pass") { t = 1 - t; continue; }
        const r = rows[Math.floor(cell / 3)], c = cols[cell % 3];
        const name = await ui.ask({ kicker: `${teams[t].emoji} ${teams[t].name}`, title: `${esc(r[1])} × ${esc(c[1])}`, text: "Name a player who played for both.", placeholder: "Player name", maxlength: 30, check: v => used.some(u => U.same(u, v)) ? "Already used! Pick someone else." : "" });
        const v = await ui.choose({ kicker: `${teams[1 - t].emoji} ${teams[1 - t].name}: accept?`, title: esc(name), text: `For ${esc(r[1])} and ${esc(c[1])}?`, options: [{ id: "y", label: "✅ Accept", cls: "big" }, { id: "n", label: "❌ Challenge, it's wrong", cls: "big" }] });
        if (v === "y") { owner[cell] = t; label[cell] = name; used.push(name); SFX.good(); if ((line = won(t))) winner = t; }
        else SFX.bad();
        t = 1 - t;
      }
      const a = owner.filter(x => x === 0).length, b = owner.filter(x => x === 1).length;
      if (winner < 0) winner = a === b ? -1 : a > b ? 0 : 1;
      return ctx.finish({
        title: winner < 0 ? "It's a draw!" : `${teams[winner].emoji} ${teams[winner].name} win!`, text: line ? "Three in a row!" : "",
        winners: winner < 0 ? [] : teams[winner].members.map(i => N[i]), losers: winner < 0 ? [] : teams[1 - winner].members,
        html: `<div class="list">${owner.map((o2, k) => o2 >= 0 ? `<div class="li"><span>${esc(rows[Math.floor(k / 3)][1])} × ${esc(cols[k % 3][1])}</span><small>${teams[o2].emoji} ${esc(label[k])}</small></div>` : "").join("")}</div>`
      });
    }
  });
})();
