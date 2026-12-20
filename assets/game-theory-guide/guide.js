// Visual introduction to game theory: interactive widgets that sit around
// the quiz. Each widget mounts into a placeholder by id.

const SVG_NS = "http://www.w3.org/2000/svg";

function build(node, attrs, children) {
  for (const [key, value] of Object.entries(attrs)) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (value !== false && value != null) node.setAttribute(key, value === true ? "" : value);
  }
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

const el = (tag, attrs = {}, ...children) => build(document.createElement(tag), attrs, children);
const svg = (tag, attrs = {}, ...children) => build(document.createElementNS(SVG_NS, tag), attrs, children);
const fill = (node, ...children) => { node.replaceChildren(); return build(node, {}, children); };
const stat = (value, label) => el("div", { class: "gtv-stat" }, el("b", {}, value), el("span", {}, label));
const num = (x) => String(x).replace("-", "−");

// ---------------------------------------------------------------- Matrix

// cells[row][column] = [row player's payoff, column player's payoff]
const GAMES = [
  {
    name: "Prisoner's dilemma", a: "Prisoner A", b: "Prisoner B",
    rows: ["Stay silent", "Confess"], cols: ["Stay silent", "Confess"],
    cells: [[[-1, -1], [-3, 0]], [[0, -3], [-2, -2]]],
    about: "Payoffs are years in prison, written as negative numbers. Confessing is better for each prisoner whatever the other does, so both confess, and both end up worse off than if they had both stayed silent.",
  },
  {
    name: "Stag hunt", a: "Hunter A", b: "Hunter B",
    rows: ["Stag", "Hare"], cols: ["Stag", "Hare"],
    cells: [[[4, 4], [0, 3]], [[3, 0], [3, 3]]],
    about: "A stag feeds both hunters well, but it takes two to catch one. A hare is a sure thing. There are two stable outcomes, and which one happens depends on whether the hunters trust each other.",
  },
  {
    name: "Chicken", a: "Driver A", b: "Driver B",
    rows: ["Swerve", "Straight"], cols: ["Swerve", "Straight"],
    cells: [[[0, 0], [-1, 1]], [[1, -1], [-10, -10]]],
    about: "Two drivers head for each other. The one who swerves loses face, and if neither swerves they crash. The stable outcomes are the two where exactly one driver gives way, and each driver wants it to be the other.",
  },
  {
    name: "Matching pennies", a: "Matcher", b: "Mismatcher",
    rows: ["Heads", "Tails"], cols: ["Heads", "Tails"],
    cells: [[[1, -1], [-1, 1]], [[-1, 1], [1, -1]]],
    about: "Each player shows a coin. One wins if the coins match, the other if they differ. No cell is stable, because in every cell somebody wants to switch.",
  },
];

function analyse(game) {
  const { cells } = game;
  const bestForA = (r, c) => cells.every((row) => row[c][0] <= cells[r][c][0]);
  const bestForB = (r, c) => cells[r].every((cell) => cell[1] <= cells[r][c][1]);
  const flat = cells.flatMap((row, r) => row.map((cell, c) => ({ r, c, cell })));
  const efficient = (r, c) => !flat.some(({ cell }) =>
    cell[0] >= cells[r][c][0] && cell[1] >= cells[r][c][1] && (cell[0] > cells[r][c][0] || cell[1] > cells[r][c][1]));
  const dominantRow = [0, 1].find((r) => [0, 1].every((c) => cells[r][c][0] > cells[1 - r][c][0]));
  const dominantCol = [0, 1].find((c) => [0, 1].every((r) => cells[r][c][1] > cells[r][1 - c][1]));
  return { bestForA, bestForB, efficient, dominantRow, dominantCol, nash: flat.filter(({ r, c }) => bestForA(r, c) && bestForB(r, c)) };
}

function mountMatrix(root) {
  let game = GAMES[0], sel = null, reveal = false;
  const out = el("div");

  function render() {
    const info = analyse(game);
    const { cells } = game;
    let goto = [];
    let verdict;
    if (sel) {
      const [r, c] = sel, [pa, pb] = cells[r][c];
      const aMoves = !info.bestForA(r, c), bMoves = !info.bestForB(r, c);
      if (aMoves) goto.push(`${1 - r},${c}`);
      if (bMoves) goto.push(`${r},${1 - c}`);
      const line = (who, moves, to, from, now) => moves
        ? `${who} would switch to ${to} and get ${num(now)} instead of ${num(from)}.`
        : `${who} cannot do better by switching.`;
      verdict = el("div", { class: "gtv-result", role: "status" },
        el("strong", {}, !aMoves && !bMoves ? "Stable: this is a Nash equilibrium." : "Not stable."), " ",
        el("span", { class: "gtv-pa" }, line(game.a, aMoves, game.rows[1 - r], pa, cells[1 - r][c][0])), " ",
        el("span", { class: "gtv-pb" }, line(game.b, bMoves, game.cols[1 - c], pb, cells[r][1 - c][1])),
        info.efficient(r, c) ? "" : " There is another cell where nobody is worse off and somebody is better off, so this outcome is not efficient.");
    } else {
      verdict = el("div", { class: "gtv-result", role: "status" }, "Click a cell to test whether either player would want to move away from it.");
    }

    const table = el("table", { class: "gtv-matrix" },
      el("thead", {},
        el("tr", {}, el("th"), el("th", { class: "gtv-pb gtv-who", colspan: 2 }, game.b)),
        el("tr", {}, el("th", { class: "gtv-pa gtv-who" }, game.a), game.cols.map((name) => el("th", { class: "gtv-pb" }, name)))),
      el("tbody", {}, cells.map((row, r) => el("tr", {},
        el("th", { class: "gtv-pa" }, game.rows[r]),
        row.map(([pa, pb], c) => {
          const isNash = reveal && info.bestForA(r, c) && info.bestForB(r, c);
          const isSel = sel && sel[0] === r && sel[1] === c;
          return el("td", {}, el("button", {
            type: "button", class: `gtv-cell${isSel ? " gtv-sel" : ""}${isNash ? " gtv-nash" : ""}${goto.includes(`${r},${c}`) ? " gtv-goto" : ""}`,
            "aria-pressed": String(!!isSel),
            "aria-label": `${game.a} plays ${game.rows[r]}, ${game.b} plays ${game.cols[c]}: payoffs ${pa} and ${pb}`,
            onclick: () => { sel = isSel ? null : [r, c]; render(); },
          },
            el("b", { class: `gtv-pa${reveal && info.bestForA(r, c) ? " gtv-best" : ""}` }, num(pa)), ", ",
            el("b", { class: `gtv-pb${reveal && info.bestForB(r, c) ? " gtv-best" : ""}` }, num(pb)),
            el("small", {}, isNash ? "equilibrium" : "")));
        })))));

    const dominant = [
      info.dominantRow != null && `${game.a}: ${game.rows[info.dominantRow]}`,
      info.dominantCol != null && `${game.b}: ${game.cols[info.dominantCol]}`,
    ].filter(Boolean);

    fill(out, 
      el("div", { class: "gtv-controls" }, GAMES.map((g) => el("button", {
        class: "gtv-btn", type: "button", "aria-pressed": String(g === game), onclick: () => { game = g; sel = null; render(); },
      }, g.name))),
      el("p", { class: "gtv-dim" }, game.about),
      el("div", { class: "gtv-scroll" }, table),
      el("div", { class: "gtv-controls" },
        el("button", { class: "gtv-btn", type: "button", "aria-pressed": String(reveal), onclick: () => { reveal = !reveal; render(); } },
          reveal ? "Hide the analysis" : "Show best replies and equilibria")),
      verdict,
      reveal && el("p", { class: "gtv-dim", style: "margin-top: 0.75rem" },
        "Underlined numbers are best replies: the most that player can get, given what the other does. A cell with both numbers underlined is a Nash equilibrium. ",
        info.nash.length === 0 ? "This game has none in pure strategies." : `This game has ${info.nash.length === 1 ? "one" : "two"}.`,
        dominant.length ? ` Dominant strategy for ${dominant.join("; for ")}.` : " Nobody has a dominant strategy."));
  }

  root.replaceChildren(el("div", { class: "gtv-card" }, el("p", { class: "gtv-title" }, "Four classic games"), out));
  render();
}

// ----------------------------------------------------------------- Mixed

function mountMixed(root) {
  // Chance of scoring, by where the kicker aims and where the keeper dives.
  const SCORE = { LL: 0.5, LR: 0.9, RL: 0.8, RR: 0.2 };
  const vsLeft = (p) => SCORE.LL * p + SCORE.RL * (1 - p);
  const vsRight = (p) => SCORE.LR * p + SCORE.RR * (1 - p);
  const X0 = 44, X1 = 340, Y0 = 170, Y1 = 20;
  const px = (p) => X0 + p * (X1 - X0), py = (v) => Y0 - v * (Y0 - Y1);
  const pct = (v) => `${Math.round(v * 100)}%`;
  const out = el("div");
  const label = el("label", { class: "gtv-label", for: "gtv-mixed-range" });
  const range = el("input", { class: "gtv-range", id: "gtv-mixed-range", type: "range", min: 0, max: 100, step: 5, value: 100, oninput: () => render() });

  function render() {
    const p = Number(range.value) / 100;
    const left = vsLeft(p), right = vsRight(p), worst = Math.min(left, right);
    const tie = Math.abs(left - right) < 1e-9;
    label.textContent = `You aim left ${pct(p)} of the time and right ${pct(1 - p)}.`;
    const picture = svg("svg", { viewBox: "0 0 360 210", role: "img", "aria-label": `Chance of scoring against a keeper who always dives left (${pct(left)}) or always dives right (${pct(right)}), for each mix of the kicker. The lower of the two lines peaks at 62 percent when the kicker aims left 60 percent of the time.` },
      [0, 0.5, 1].map((v) => [
        svg("path", { d: `M${X0} ${py(v)}H${X1}`, class: v ? "gtv-grid" : "gtv-axis" }),
        svg("text", { x: X0 - 6, y: py(v) + 4, "text-anchor": "end", class: "gtv-sm gtv-muted" }, pct(v)),
      ]),
      svg("text", { x: X0, y: 188, "text-anchor": "middle", class: "gtv-sm gtv-muted" }, "always right"),
      svg("text", { x: X1, y: 188, "text-anchor": "end", class: "gtv-sm gtv-muted" }, "always left"),
      svg("text", { x: (X0 + X1) / 2, y: 204, "text-anchor": "middle", class: "gtv-sm gtv-muted" }, "how often you aim left"),
      svg("path", { d: `M${px(0)} ${py(vsLeft(0))}L${px(1)} ${py(vsLeft(1))}`, class: "gtv-la" }),
      svg("path", { d: `M${px(0)} ${py(vsRight(0))}L${px(1)} ${py(vsRight(1))}`, class: "gtv-lb" }),
      svg("path", { d: `M${px(0)} ${py(vsRight(0))}L${px(0.6)} ${py(0.62)}L${px(1)} ${py(vsLeft(1))}`, class: "gtv-env" }),
      svg("text", { x: px(0) + 6, y: py(vsLeft(0)) - 7, class: "gtv-sm gtv-ta" }, "keeper dives left"),
      svg("text", { x: px(1) - 4, y: py(vsRight(1)) - 7, "text-anchor": "end", class: "gtv-sm gtv-tb" }, "keeper dives right"),
      svg("path", { d: `M${px(p)} ${Y0}V${py(worst)}`, class: "gtv-guide" }),
      svg("circle", { cx: px(p), cy: py(worst), r: 6, class: "gtv-mark" }));

    fill(out, 
      el("div", { class: "gtv-split" },
        picture,
        el("div", { class: "gtv-stats" },
          stat(pct(left), "you score if the keeper always dives left"),
          stat(pct(right), "you score if the keeper always dives right"),
          stat(pct(worst), "you score against a keeper who has worked you out"))),
      el("div", { class: "gtv-result", role: "status" },
        tie ? [el("strong", {}, "This is the equilibrium mix."), " Both dives now do equally well for the keeper, so there is nothing left to exploit. You score 62% whatever the keeper does, and no other mix guarantees you more."]
          : [el("strong", {}, `The keeper should dive ${left < right ? "left" : "right"}.`), ` A keeper who knows your habits holds you to ${pct(worst)}. The thick line shows what you get against the best reply. Find its highest point.`]));
  }

  root.replaceChildren(el("div", { class: "gtv-card" },
    el("p", { class: "gtv-title" }, "The penalty kick"),
    label, range, out));
  render();
}

// ------------------------------------------------------------------ Tree

function mountTree(root) {
  let step = 0, commit = false;
  const out = el("div");

  function render() {
    const fightWins = commit;      // with commitment, accommodating is no longer possible
    const incumbentKnown = step >= 1, entrantKnown = step >= 2;
    const enters = !commit;        // enter pays 2 against accommodation, −1 against a fight
    const edge = (d, chosen, dead) => svg("path", { d, class: `gtv-edge${chosen ? " gtv-chosen" : ""}${dead ? " gtv-dead" : ""}` });
    const leaf = (x, y, a, b, chosen, faded) => svg("g", { class: faded ? "gtv-fade" : "" },
      svg("rect", { x: x - 44, y, width: 88, height: 30, rx: 6, class: `gtv-leaf${chosen ? " gtv-chosen" : ""}` }),
      svg("text", { x: x - 12, y: y + 20, "text-anchor": "middle", class: "gtv-ta" }, num(a)),
      svg("text", { x, y: y + 20, "text-anchor": "middle", class: "gtv-muted" }, ","),
      svg("text", { x: x + 14, y: y + 20, "text-anchor": "middle", class: "gtv-tb" }, num(b)));
    const text = (x, y, content, cls = "gtv-sm", anchor = "middle") => svg("text", { x, y, "text-anchor": anchor, class: cls }, content);

    const fightChosen = incumbentKnown && fightWins, accChosen = incumbentKnown && !fightWins;
    const picture = svg("svg", { viewBox: "0 0 600 262", style: "min-width: 460px", role: "img", "aria-label": "A game tree. The entrant chooses to stay out, with payoffs 0 and 5, or to enter. After entry the incumbent chooses to fight, with payoffs minus 1 and 1, or to share the market, with payoffs 2 and 2." },
      edge("M280 34L130 118", entrantKnown && !enters), edge("M280 34L400 118", entrantKnown && enters),
      edge("M400 126L310 208", fightChosen, incumbentKnown && !fightWins),
      edge("M400 126L490 208", accChosen, commit),
      text(186, 66, "stay out", "gtv-sm gtv-ta"), text(360, 66, "enter", "gtv-sm gtv-ta"),
      text(334, 164, "fight", "gtv-sm gtv-tb"), text(456, 162, commit ? "share (ruled out)" : "share the market", "gtv-sm gtv-tb", "start"),
      svg("circle", { cx: 280, cy: 30, r: 16, class: "gtv-node-a" }), text(280, 34.5, "E", "gtv-inv"),
      svg("circle", { cx: 400, cy: 122, r: 16, class: "gtv-node-b" }), text(400, 126.5, "I", "gtv-inv"),
      text(304, 26, "Entrant", "gtv-ta", "start"), text(424, 118, "Incumbent", "gtv-tb", "start"),
      leaf(130, 118, 0, 5, entrantKnown && !enters, entrantKnown && enters),
      leaf(310, 208, -1, 1, fightChosen && entrantKnown && enters, incumbentKnown && !fightWins),
      leaf(490, 208, 2, 2, accChosen && entrantKnown && enters, commit),
      text(280, 256, "payoffs: entrant, incumbent", "gtv-sm gtv-muted"));

    const says = commit
      ? ["The incumbent has made sharing impossible, for example by signing contracts that only pay off in a price war. Its threat is now real.",
        "Last move first. After entry the incumbent has only one option left: fight.",
        "Now the first move. The entrant compares 0 for staying out with −1 for entering, and stays out. The incumbent earns 5. Removing one of its own options made it better off."]
      : ["The incumbent has announced that it will fight any entrant. Should the entrant believe it?",
        "Last move first. Once entry has happened, the incumbent compares 1 for fighting with 2 for sharing. It shares. The threat to fight was never credible.",
        "Now the first move. The entrant knows what will follow, so it compares 0 for staying out with 2 for entering, and enters."];

    fill(out, 
      el("div", { class: "gtv-controls" },
        el("button", { class: "gtv-btn gtv-primary", type: "button", disabled: step >= 2, onclick: () => { step++; render(); } }, step === 0 ? "Solve from the end" : "Next step"),
        el("button", { class: "gtv-btn", type: "button", disabled: step === 0, onclick: () => { step = 0; render(); } }, "Start over"),
        el("button", { class: "gtv-btn", type: "button", "aria-pressed": String(commit), onclick: () => { commit = !commit; step = 0; render(); } }, "Let the incumbent commit in advance")),
      el("div", { class: "gtv-scroll" }, picture),
      el("div", { class: "gtv-result", role: "status" }, says[step]));
  }

  root.replaceChildren(el("div", { class: "gtv-card" }, el("p", { class: "gtv-title" }, "An empty threat"), out));
  render();
}

// -------------------------------------------------------------- Repeated

// A strategy gets its own past moves and the opponent's, and returns "C" or "D".
const STRATEGIES = {
  "Tit for tat": { play: (mine, theirs) => theirs.at(-1) || "C", says: "Cooperate first, then copy whatever the other player did last." },
  "Always defect": { play: () => "D", says: "Never cooperate." },
  "Always cooperate": { play: () => "C", says: "Cooperate no matter what." },
  "Grim trigger": { play: (mine, theirs) => (theirs.includes("D") ? "D" : "C"), says: "Cooperate until the other player defects once, then defect forever." },
  "Win-stay, lose-shift": {
    play: (mine, theirs) => (!mine.length ? "C" : theirs.at(-1) === "C" ? mine.at(-1) : mine.at(-1) === "C" ? "D" : "C"),
    says: "Repeat the last move if it paid well, switch if it did not.",
  },
  "Random": { play: () => (Math.random() < 0.5 ? "C" : "D"), says: "Flip a coin every round." },
};
const PAYOFF = { CC: [3, 3], CD: [0, 5], DC: [5, 0], DD: [1, 1] };

function playMatch(nameA, nameB, rounds) {
  const a = [], b = [];
  let scoreA = 0, scoreB = 0;
  for (let i = 0; i < rounds; i++) {
    const moveA = STRATEGIES[nameA].play(a, b), moveB = STRATEGIES[nameB].play(b, a);
    a.push(moveA); b.push(moveB);
    scoreA += PAYOFF[moveA + moveB][0]; scoreB += PAYOFF[moveA + moveB][1];
  }
  return { a, b, scoreA, scoreB };
}

function mountRepeated(root) {
  const ROUNDS = 20, LONG = 200;
  const names = Object.keys(STRATEGIES);
  let nameA = "Tit for tat", nameB = "Always defect", league = null;
  const out = el("div");
  const picker = (id, current, set) => el("select", { class: "gtv-select", id, onchange: (event) => { set(event.target.value); render(); } },
    names.map((name) => el("option", { value: name, selected: name === current }, name)));

  function tournament() {
    const totals = Object.fromEntries(names.map((name) => [name, 0]));
    for (const a of names) for (const b of names) totals[a] += playMatch(a, b, LONG).scoreA / LONG;
    league = names.map((name) => ({ name, average: totals[name] / names.length })).sort((x, y) => y.average - x.average);
  }

  function render() {
    const match = playMatch(nameA, nameB, ROUNDS);
    const strip = (name, moves, score, cls) => [
      el("span", { class: `gtv-name ${cls}` }, name),
      moves.map((move) => el("i", { class: move === "D" ? "gtv-d" : "" }, move)),
      el("span", { class: "gtv-score" }, `${score} points`),
    ];
    fill(out, 
      el("div", { class: "gtv-controls" },
        el("label", { class: "gtv-dim gtv-pa", for: "gtv-strategy-a" }, "Player A"), picker("gtv-strategy-a", nameA, (v) => { nameA = v; }),
        el("label", { class: "gtv-dim gtv-pb", for: "gtv-strategy-b" }, "Player B"), picker("gtv-strategy-b", nameB, (v) => { nameB = v; })),
      el("p", { class: "gtv-dim" }, el("b", { class: "gtv-pa" }, `${nameA}: `), STRATEGIES[nameA].says, " ", el("b", { class: "gtv-pb" }, `${nameB}: `), STRATEGIES[nameB].says),
      el("div", { class: "gtv-scroll" },
        el("div", { class: "gtv-moves", style: `--n:${ROUNDS}`, role: "img", "aria-label": `${ROUNDS} rounds. ${nameA} played ${match.a.join("")} and scored ${match.scoreA}. ${nameB} played ${match.b.join("")} and scored ${match.scoreB}.` },
          strip("A", match.a, match.scoreA, "gtv-pa"), strip("B", match.b, match.scoreB, "gtv-pb"))),
      el("p", { class: "gtv-dim" }, "C is cooperate, D is defect. Both cooperate: 3 points each. Both defect: 1 each. One defects: 5 for the defector, 0 for the other."),
      el("div", { class: "gtv-controls" },
        el("button", { class: "gtv-btn gtv-primary", type: "button", onclick: () => { tournament(); render(); } }, league ? "Run the tournament again" : "Run a tournament of all six")),
      league && el("div", { class: "gtv-scroll" },
        el("table", { class: "gtv-table" },
          el("thead", {}, el("tr", {}, el("th", {}, "Rank"), el("th", {}, "Strategy"), el("th", {}, "Average points per round"))),
          el("tbody", {}, league.map((row, i) => el("tr", {}, el("td", {}, i + 1), el("td", {}, row.name),
            el("td", {}, el("span", { class: "gtv-meter", style: `width:${(row.average / 5) * 9}rem` }), row.average.toFixed(2))))))),
      league && el("p", { class: "gtv-dim", style: "margin-top: 0.6rem" }, `Every strategy played every strategy, itself included, for ${LONG} rounds.`));
  }

  root.replaceChildren(el("div", { class: "gtv-card" }, el("p", { class: "gtv-title" }, "The prisoner's dilemma, twenty times over"), out));
  render();
}

// ---------------------------------------------------------------- Levels

function mountLevels(root) {
  const out = el("div");
  const label = el("label", { class: "gtv-label", for: "gtv-levels-range" });
  const range = el("input", { class: "gtv-range", id: "gtv-levels-range", type: "range", min: 0, max: 12, value: 1, oninput: () => render() });

  function render() {
    const depth = Number(range.value);
    label.textContent = `Steps of “but everyone else will think that too”: ${depth}`;
    const guesses = Array.from({ length: depth + 1 }, (_, k) => 50 * (2 / 3) ** k);
    fill(out, 
      el("div", { class: "gtv-levels" }, guesses.map((guess, k) => el("div", { class: "gtv-level" },
        el("span", {}, k === 0 ? "No thought" : `${k} step${k === 1 ? "" : "s"}`),
        el("span", {}, el("i", { style: `width:${guess * 1.4}%` }), guess < 10 ? guess.toFixed(1) : Math.round(guess))))),
      el("div", { class: "gtv-result", role: "status" },
        depth === 0 ? "If everyone picks at random, the average is 50."
          : depth < 3 ? `If everyone else guesses ${Math.round(guesses[depth - 1])}, you should guess two thirds of that: ${Math.round(guesses[depth])}. This is about where real winners land.`
          : depth < 12 ? "Each extra step multiplies the guess by two thirds. Few real players go this deep, so guessing this low usually loses."
          : "Keep going forever and you reach 0, the only Nash equilibrium. It wins only if everybody else gets there too."));
  }

  root.replaceChildren(el("div", { class: "gtv-card" },
    el("p", { class: "gtv-title" }, "Guess two thirds of the average"),
    label, range, out));
  render();
}

// ----------------------------------------------------------------- Mount

const WIDGETS = {
  "gtv-matrix": mountMatrix,
  "gtv-mixed": mountMixed,
  "gtv-tree": mountTree,
  "gtv-repeated": mountRepeated,
  "gtv-levels": mountLevels,
};

for (const [id, mount] of Object.entries(WIDGETS)) {
  const root = document.getElementById(id);
  if (root) mount(root);
}
