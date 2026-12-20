// Game theory quiz: a round of multiple-choice problems with payoff
// matrices, instant feedback and a review of missed questions.

import { QUESTIONS } from "./questions.js";

const ROUND_SIZE = 10;
const ROUND_MIX = { 1: 4, 2: 3, 3: 3 }; // questions per level in a short round
const LEVEL_NAMES = { 1: "Warm-up", 2: "Intermediate", 3: "Hard" };
const BEST_KEY = "gtq-best";

const root = document.getElementById("gt-quiz");

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (value !== false && value != null) node.setAttribute(key, value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY)) || {};
  } catch {
    return {};
  }
}

function saveBest(mode, score, total) {
  const best = loadBest();
  if (!best[mode] || score > best[mode].score) {
    best[mode] = { score, total };
    try {
      localStorage.setItem(BEST_KEY, JSON.stringify(best));
    } catch {
      /* private mode: the score is just not remembered */
    }
    return true;
  }
  return false;
}

function pickRound(mode) {
  if (mode === "all") {
    return [1, 2, 3].flatMap((level) =>
      shuffle(QUESTIONS.filter((q) => q.level === level))
    );
  }
  return [1, 2, 3].flatMap((level) =>
    shuffle(QUESTIONS.filter((q) => q.level === level)).slice(0, ROUND_MIX[level])
  );
}

function fmt(n) {
  return n < 0 ? "\u2212" + Math.abs(n) : String(n);
}

function renderMatrix(m) {
  const head = el(
    "tr",
    {},
    el("td", { class: "gtq-corner" }),
    m.cols.map((c) => el("th", { scope: "col" }, c))
  );
  const body = m.rows.map((r, i) =>
    el(
      "tr",
      {},
      el("th", { scope: "row" }, r),
      m.cells[i].map((cell) =>
        m.zeroSum
          ? el("td", {}, fmt(cell))
          : el(
              "td",
              {},
              el("span", { class: "gtq-pay-row" }, fmt(cell[0])),
              ", ",
              el("span", { class: "gtq-pay-col" }, fmt(cell[1]))
            )
      )
    )
  );
  const legend = m.zeroSum
    ? el(
        "p",
        { class: "gtq-legend" },
        "Rows: ",
        el("strong", {}, m.rowPlayer),
        ". Columns: ",
        el("strong", {}, m.colPlayer),
        "."
      )
    : el(
        "p",
        { class: "gtq-legend" },
        "Each cell shows ",
        el("span", { class: "gtq-pay-row" }, m.rowPlayer + " (rows)"),
        ", ",
        el("span", { class: "gtq-pay-col" }, m.colPlayer + " (columns)"),
        "."
      );
  return el(
    "div",
    { class: "gtq-matrix-wrap" },
    el("table", { class: "gtq-matrix" }, el("thead", {}, head), el("tbody", {}, body)),
    legend
  );
}

// ----- screens -----

let state = null;

function showStart() {
  state = null;
  const best = loadBest();
  const bestLine = (mode) =>
    best[mode] ? ` Best: ${best[mode].score}/${best[mode].total}.` : "";
  root.replaceChildren(
    el(
      "div",
      { class: "gtq-card gtq-start" },
      el("h3", { class: "gtq-title" }, "Game theory quiz"),
      el(
        "p",
        {},
        `${QUESTIONS.length} problems, from the prisoner's dilemma to the pirate game. ` +
          "Each one has a single correct answer and a short explanation."
      ),
      el(
        "div",
        { class: "gtq-modes" },
        el(
          "button",
          { class: "gtq-btn gtq-primary", type: "button", onclick: () => start("short") },
          `Quick round (${ROUND_SIZE} questions)`
        ),
        el(
          "button",
          { class: "gtq-btn", type: "button", onclick: () => start("all") },
          `Full set (${QUESTIONS.length} questions)`
        )
      ),
      el(
        "p",
        { class: "gtq-dim" },
        "Questions get harder as you go. Keys 1 to 4 choose an answer and Enter moves on." +
          bestLine("short").replace("Best", "Quick round best") +
          bestLine("all").replace("Best", "Full set best")
      )
    )
  );
}

function start(mode) {
  state = { mode, questions: pickRound(mode), index: 0, score: 0, streak: 0, bestStreak: 0, missed: [] };
  showQuestion();
}

function showQuestion() {
  const q = state.questions[state.index];
  const order = shuffle(q.options.map((_, i) => i));
  state.answered = false;
  state.order = order;

  const feedback = el("div", { class: "gtq-feedback", "aria-live": "polite" });
  const buttons = order.map((optIndex, pos) =>
    el(
      "button",
      {
        class: "gtq-option",
        type: "button",
        "data-opt": optIndex,
        onclick: () => answer(optIndex),
      },
      el("span", { class: "gtq-key", "aria-hidden": "true" }, pos + 1),
      el("span", {}, q.options[optIndex])
    )
  );

  const total = state.questions.length;
  root.replaceChildren(
    el(
      "div",
      { class: "gtq-card" },
      el(
        "div",
        { class: "gtq-bar" },
        el("span", {}, `Question ${state.index + 1} of ${total}`),
        el("span", {}, `Score ${state.score}` + (state.streak > 1 ? ` · streak ${state.streak}` : ""))
      ),
      el(
        "div",
        { class: "gtq-progress", role: "presentation" },
        el("div", { class: "gtq-progress-fill", style: `width:${(state.index / total) * 100}%` })
      ),
      el(
        "div",
        { class: "gtq-meta" },
        el("span", { class: `gtq-level gtq-level-${q.level}` }, LEVEL_NAMES[q.level]),
        el("span", { class: "gtq-topic" }, q.topic)
      ),
      el("p", { class: "gtq-prompt" }, q.prompt),
      q.matrix ? renderMatrix(q.matrix) : null,
      el("div", { class: "gtq-options" }, buttons),
      feedback
    )
  );
}

function answer(optIndex) {
  if (!state || state.answered) return;
  state.answered = true;
  const q = state.questions[state.index];
  const correct = optIndex === q.answer;

  if (correct) {
    state.score++;
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
  } else {
    state.streak = 0;
    state.missed.push({ q, chosen: optIndex });
  }

  root.querySelectorAll(".gtq-option").forEach((btn) => {
    const idx = Number(btn.dataset.opt);
    btn.disabled = true;
    if (idx === q.answer) btn.classList.add("gtq-right");
    else if (idx === optIndex) btn.classList.add("gtq-wrong");
  });

  const last = state.index === state.questions.length - 1;
  const next = el(
    "button",
    { class: "gtq-btn gtq-primary", type: "button", onclick: advance },
    last ? "See results" : "Next question"
  );
  root.querySelector(".gtq-feedback").replaceChildren(
    el(
      "p",
      { class: correct ? "gtq-verdict gtq-verdict-right" : "gtq-verdict gtq-verdict-wrong" },
      correct ? "Correct." : `Not quite. The answer is: ${q.options[q.answer]}.`
    ),
    el("p", { class: "gtq-explain" }, q.explain),
    next
  );
  next.focus({ preventScroll: true });
}

function advance() {
  if (!state || !state.answered) return;
  state.index++;
  if (state.index >= state.questions.length) showResults();
  else showQuestion();
}

function verdict(share) {
  if (share === 1) return "A perfect score. You are the equilibrium.";
  if (share >= 0.8) return "Strong. You would do well at the negotiating table.";
  if (share >= 0.6) return "Solid. The hard ones are worth a second look.";
  if (share >= 0.4) return "A fair start. The explanations below cover what you missed.";
  return "Everyone starts somewhere. Read the explanations below and try again.";
}

function showResults() {
  const { score, questions, missed, mode, bestStreak } = state;
  const total = questions.length;
  const isBest = saveBest(mode, score, total);
  state = null;

  const review = missed.length
    ? el(
        "div",
        { class: "gtq-review" },
        el("h4", {}, "Review"),
        missed.map(({ q, chosen }) =>
          el(
            "details",
            { class: "gtq-review-item" },
            el("summary", {}, q.topic + ": " + q.prompt),
            q.matrix ? renderMatrix(q.matrix) : null,
            el("p", {}, el("strong", {}, "Your answer: "), q.options[chosen]),
            el("p", {}, el("strong", {}, "Correct answer: "), q.options[q.answer]),
            el("p", { class: "gtq-explain" }, q.explain)
          )
        )
      )
    : null;

  const again = el(
    "button",
    { class: "gtq-btn gtq-primary", type: "button", onclick: () => start(mode) },
    "Play again"
  );
  root.replaceChildren(
    el(
      "div",
      { class: "gtq-card gtq-results" },
      el("h3", { class: "gtq-title" }, `You scored ${score} out of ${total}`),
      el("p", {}, verdict(score / total)),
      el(
        "p",
        { class: "gtq-dim" },
        `Longest streak: ${bestStreak}.` + (isBest ? " That is a new personal best." : "")
      ),
      el(
        "div",
        { class: "gtq-modes" },
        again,
        el("button", { class: "gtq-btn", type: "button", onclick: showStart }, "Back to start")
      ),
      review
    )
  );
  again.focus({ preventScroll: true });
}

// Number keys answer, Enter advances. Only while the quiz is on screen and
// the user is not typing somewhere else.
document.addEventListener("keydown", (event) => {
  if (!state || event.ctrlKey || event.metaKey || event.altKey) return;
  const tag = document.activeElement && document.activeElement.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  const rect = root.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > window.innerHeight) return;

  if (!state.answered && /^[1-4]$/.test(event.key)) {
    const optIndex = state.order[Number(event.key) - 1];
    if (optIndex !== undefined) {
      event.preventDefault();
      answer(optIndex);
    }
  } else if (state.answered && event.key === "Enter" && tag !== "BUTTON") {
    event.preventDefault();
    advance();
  }
});

if (root) showStart();
