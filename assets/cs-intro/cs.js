// Visual introduction to computer science: interactive widgets.
// Each widget mounts into a placeholder by id.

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
const stat = (value, label) => el("div", { class: "cs-stat" }, el("b", {}, value), el("span", {}, label));
const bin = (value, width = 8) => value.toString(2).padStart(width, "0");
const live = (on) => (on ? " cs-live" : "");

// ------------------------------------------------------------------ Bits

function mountBits(root) {
  let value = 77;
  const out = el("div");

  function render() {
    const bits = [...bin(value)].map(Number);
    const printable = value >= 33 && value <= 126;
    out.replaceChildren(
      el("div", { class: "cs-scroll" },
        el("div", { class: "cs-bits" },
          bits.map((_, i) => el("span", { class: "cs-place" }, 2 ** (7 - i))),
          bits.map((bit, i) => el("button", {
            class: `cs-bit${live(bit)}`, type: "button", "aria-pressed": String(!!bit),
            "aria-label": `Bit worth ${2 ** (7 - i)}: ${bit}`,
            onclick: () => { value ^= 1 << (7 - i); render(); },
          }, bit)))),
      el("div", { class: "cs-controls" },
        el("button", { class: "cs-btn", type: "button", onclick: () => { value = (value + 1) & 255; render(); } }, "Add 1"),
        el("button", { class: "cs-btn", type: "button", onclick: () => { value = (value + 255) & 255; render(); } }, "Subtract 1"),
        el("button", { class: "cs-btn", type: "button", disabled: value === 0, onclick: () => { value = 0; render(); } }, "Clear")),
      el("div", { class: "cs-stats" },
        stat(String(value), "as a number"),
        stat(value.toString(16).toUpperCase().padStart(2, "0"), "in hexadecimal"),
        stat(printable ? String.fromCharCode(value) : value === 32 ? "space" : "–", printable || value === 32 ? "as a character (ASCII)" : "no printable character has this code"),
        stat(String(value > 127 ? value - 256 : value), "if the first bit means “negative”")));
  }

  root.replaceChildren(el("div", { class: "cs-card" },
    el("p", { class: "cs-title" }, "One byte"),
    el("p", { class: "cs-dim" }, "Click the bits to switch them on and off. The number above each bit is what it is worth."),
    out));
  render();
}

// ----------------------------------------------------------------- Gates

const GATES = {
  AND: { fn: (a, b) => a & b, says: "The output is 1 only when both inputs are 1." },
  OR: { fn: (a, b) => a | b, says: "The output is 1 when at least one input is 1." },
  XOR: { fn: (a, b) => a ^ b, says: "The output is 1 when the inputs differ." },
  NAND: { fn: (a, b) => 1 - (a & b), says: "The opposite of AND. Every other gate can be built from NAND gates alone." },
  NOT: { fn: (a) => 1 - a, unary: true, says: "The output is the opposite of the input." },
};

function gateShape(name) {
  const bubble = (cx) => svg("circle", { cx, cy: 70, r: 5, class: "cs-shape" });
  switch (name) {
    case "AND": return { parts: [svg("path", { d: "M140 40H170A30 30 0 0 1 170 100H140z", class: "cs-shape" })], inX: 140, outX: 200 };
    case "NAND": return { parts: [svg("path", { d: "M140 40H170A30 30 0 0 1 170 100H140z", class: "cs-shape" }), bubble(205)], inX: 140, outX: 210 };
    case "OR": return { parts: [svg("path", { d: "M140 40Q160 70 140 100Q185 100 210 70Q185 40 140 40z", class: "cs-shape" })], inX: 148, outX: 210 };
    case "XOR": return { parts: [svg("path", { d: "M148 40Q168 70 148 100Q193 100 218 70Q193 40 148 40z", class: "cs-shape" }), svg("path", { d: "M138 40Q158 70 138 100", class: "cs-line", "stroke-width": 2 })], inX: 154, outX: 218 };
    default: return { parts: [svg("path", { d: "M140 45L190 70L140 95z", class: "cs-shape" }), bubble(195)], inX: 140, outX: 200 };
  }
}

function mountGates(root) {
  let name = "AND", a = 1, b = 0;
  const out = el("div");

  function render() {
    const gate = GATES[name];
    const result = gate.unary ? gate.fn(a) : gate.fn(a, b);
    const shape = gateShape(name);
    const inputs = gate.unary ? [[a, 70, "A"]] : [[a, 55, "A"], [b, 85, "B"]];
    const picture = svg("svg", { viewBox: "0 0 360 140", role: "img", "aria-label": `${name} gate. ${gate.unary ? `Input ${a}` : `Inputs ${a} and ${b}`}, output ${result}.` },
      inputs.map(([v, y, label]) => [
        svg("path", { d: `M62 ${y}H${shape.inX}`, class: `cs-wire${live(v)}` }),
        svg("circle", { cx: 46, cy: y, r: 14, class: `cs-lamp${live(v)}` }),
        svg("text", { x: 46, y: y + 4.5, "text-anchor": "middle", class: v ? "cs-t-inv cs-mono" : "cs-mono" }, v),
        svg("text", { x: 18, y: y + 4.5, "text-anchor": "middle", class: "cs-sm cs-muted" }, label),
      ]),
      svg("path", { d: `M${shape.outX} 70H286`, class: `cs-wire${live(result)}` }),
      shape.parts,
      svg("circle", { cx: 304, cy: 70, r: 18, class: `cs-lamp${live(result)}` }),
      svg("text", { x: 304, y: 75, "text-anchor": "middle", class: result ? "cs-t-inv cs-mono" : "cs-mono" }, result),
      svg("text", { x: 304, y: 108, "text-anchor": "middle", class: "cs-sm cs-muted" }, "output"));

    const rows = gate.unary ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
    const table = el("table", {},
      el("thead", {}, el("tr", {}, el("th", {}, "A"), !gate.unary && el("th", {}, "B"), el("th", {}, "Out"))),
      el("tbody", {}, rows.map((r) => el("tr", { class: r[0] === a && (gate.unary || r[1] === b) ? "cs-now" : "" },
        r.map((v) => el("td", {}, v)), el("td", {}, gate.fn(...r))))));

    out.replaceChildren(
      el("div", { class: "cs-controls" }, Object.keys(GATES).map((g) => el("button", {
        class: "cs-btn", type: "button", "aria-pressed": String(g === name), onclick: () => { name = g; render(); },
      }, g))),
      el("div", { class: "cs-controls" },
        el("button", { class: "cs-btn", type: "button", onclick: () => { a ^= 1; render(); } }, `Flip input A (now ${a})`),
        !gate.unary && el("button", { class: "cs-btn", type: "button", onclick: () => { b ^= 1; render(); } }, `Flip input B (now ${b})`)),
      el("div", { class: "cs-gate-wrap" }, picture, table),
      el("div", { class: "cs-result", role: "status" }, el("strong", {}, `${name}.`), " ", gate.says));
  }

  root.replaceChildren(el("div", { class: "cs-card" }, el("p", { class: "cs-title" }, "Logic gates"), out));
  render();
}

// ----------------------------------------------------------------- Adder

function mountAdder(root) {
  let a = 6, b = 7;
  const out = el("div");

  function render() {
    const bitsA = [...bin(a, 4)].map(Number), bitsB = [...bin(b, 4)].map(Number);
    const carry = [0, 0, 0, 0, 0]; // carry[i] goes into bit i, counted from the right
    const sum = [];
    for (let i = 0; i < 4; i++) {
      const x = (a >> i) & 1, y = (b >> i) & 1;
      sum[i] = x ^ y ^ carry[i];
      carry[i + 1] = (x & y) | (carry[i] & (x ^ y));
    }
    const total = a + b;
    const toggle = (which, i) => () => { if (which === "a") a ^= 1 << (3 - i); else b ^= 1 << (3 - i); render(); };
    const label = (text) => el("span", { class: "cs-rowlabel" }, text);

    const paper = el("div", { class: "cs-bits", style: "grid-template-columns: auto repeat(5, 2.6rem) auto; column-gap: 6px" },
      label("carried"), [4, 3, 2, 1].map((i) => el("span", { class: "cs-carry" }, carry[i] ? "1" : "")), el("span"), el("span"),
      label("A"), el("span"), bitsA.map((bit, i) => el("button", { class: `cs-bit${live(bit)}`, type: "button", "aria-label": `A, bit worth ${2 ** (3 - i)}: ${bit}`, onclick: toggle("a", i) }, bit)), label(`= ${a}`),
      label("B"), el("span"), bitsB.map((bit, i) => el("button", { class: `cs-bit${live(bit)}`, type: "button", "aria-label": `B, bit worth ${2 ** (3 - i)}: ${bit}`, onclick: toggle("b", i) }, bit)), label(`= ${b}`),
      el("hr"),
      label("sum"), [...bin(total, 5)].map((bit) => el("span", { class: `cs-bit${live(bit === "1")}` }, bit)), label(`= ${total}`));

    // Circuit: one full adder per column, the carry rippling from right to left.
    const parts = [];
    for (let k = 0; k < 4; k++) {
      const i = 3 - k, x = 70 + k * 125;
      const bitA = (a >> i) & 1, bitB = (b >> i) & 1;
      parts.push(
        svg("path", { d: `M${x + 22} 34V60`, class: `cs-wire${live(bitA)}` }), svg("path", { d: `M${x + 58} 34V60`, class: `cs-wire${live(bitB)}` }),
        svg("text", { x: x + 22, y: 24, "text-anchor": "middle", class: "cs-mono" }, bitA), svg("text", { x: x + 58, y: 24, "text-anchor": "middle", class: "cs-mono" }, bitB),
        svg("path", { d: `M${x + 40} 110V136`, class: `cs-wire${live(sum[i])}` }),
        svg("text", { x: x + 40, y: 156, "text-anchor": "middle", class: sum[i] ? "cs-mono cs-t-on" : "cs-mono" }, sum[i]),
        svg("path", { d: `M${x} 85H${x - 45}`, class: `cs-wire${live(carry[i + 1])}` }),
        svg("path", { d: `M${x - 37} 79L${x - 46} 85L${x - 37} 91`, class: `cs-wire${live(carry[i + 1])}` }),
        svg("rect", { x, y: 60, width: 80, height: 50, rx: 6, class: "cs-shape" }),
        svg("text", { x: x + 40, y: 89.5, "text-anchor": "middle", class: "cs-sm" }, "full adder"));
    }
    parts.push(
      svg("text", { x: 14, y: 89.5, "text-anchor": "middle", class: carry[4] ? "cs-mono cs-t-on" : "cs-mono" }, carry[4]),
      svg("text", { x: 4, y: 116, class: "cs-sm cs-muted" }, "carry"),
      svg("text", { x: 4, y: 130, class: "cs-sm cs-muted" }, "out"),
      svg("text", { x: 548, y: 24, "text-anchor": "end", class: "cs-sm cs-muted" }, "A, B"),
      svg("text", { x: 548, y: 156, "text-anchor": "end", class: "cs-sm cs-muted" }, "sum"));

    out.replaceChildren(
      el("div", { class: "cs-scroll" }, paper),
      el("div", { class: "cs-scroll" }, svg("svg", { viewBox: "0 0 560 166", style: "min-width: 480px", role: "img", "aria-label": `Four full adders in a row adding ${a} and ${b} to get ${total}. Highlighted wires carry a 1.` }, parts)));
  }

  root.replaceChildren(el("div", { class: "cs-card" },
    el("p", { class: "cs-title" }, "A four-bit adder"),
    el("p", { class: "cs-dim" }, "Click the bits of A and B. The top shows the sum as you would do it on paper. The bottom shows the same thing as a circuit."),
    out));
  render();
}

// ------------------------------------------------------------------ Text

function mountText(root) {
  const MAX = 12;
  const encoder = new TextEncoder();
  const out = el("div");
  const input = el("input", { class: "cs-input", id: "cs-text-input", type: "text", value: "Ahoj, svět 🙂", oninput: () => render() });

  function render() {
    const chars = [...input.value].slice(0, MAX);
    const total = chars.reduce((n, ch) => n + encoder.encode(ch).length, 0);
    out.replaceChildren(
      el("div", { class: "cs-chars" }, chars.map((ch) => {
        const bytes = [...encoder.encode(ch)];
        return el("div", { class: "cs-char" },
          el("b", {}, ch === " " ? "␣" : ch),
          el("i", {}, `number ${ch.codePointAt(0).toLocaleString("en-US")}`),
          bytes.map((byte) => el("span", {}, bin(byte))));
      })),
      el("p", { class: "cs-dim", style: "margin-top: 0.75rem" },
        chars.length ? `${chars.length} character${chars.length === 1 ? "" : "s"} stored in ${total} byte${total === 1 ? "" : "s"}.` : "Type something.",
        [...input.value].length > MAX && ` Only the first ${MAX} characters are shown.`));
  }

  root.replaceChildren(el("div", { class: "cs-card" },
    el("p", { class: "cs-title" }, "Text as bytes"),
    el("label", { class: "cs-label", for: "cs-text-input" }, "Type anything, including accents and emoji"),
    input, out));
  render();
}

// ------------------------------------------------------------------- CPU

const OPS = ["HALT", "LOAD", "ADD", "SUB", "STORE", "JUMP", "JUMPZ"];
const PROGRAM = [
  ["LOAD", 10, "Take n"],
  ["JUMPZ", 9, "If it is zero, we are done: go to line 9"],
  ["LOAD", 11, "Take total"],
  ["ADD", 10, "Add n to it"],
  ["STORE", 11, "Save that as the new total"],
  ["LOAD", 10, "Take n again"],
  ["SUB", 12, "Subtract one"],
  ["STORE", 10, "Save that as the new n"],
  ["JUMP", 0, "Go back to the start"],
  ["HALT", 0, "Stop"],
];
const DATA_NAMES = { 10: "n", 11: "total", 12: "one" };

function mountCpu(root) {
  let n = 5, memory, pc, acc, steps, halted, wrote, said, timer = 0;
  const out = el("div");

  function reset() {
    clearInterval(timer); timer = 0;
    memory = PROGRAM.map(([op, addr]) => (OPS.indexOf(op) << 4) | addr).concat([n, 0, 1]);
    pc = 0; acc = 0; steps = 0; halted = false; wrote = -1;
    said = "Ready. The program counter points at line 0.";
  }

  function step() {
    if (halted) return;
    const op = OPS[memory[pc] >> 4], addr = memory[pc] & 15, name = DATA_NAMES[addr];
    wrote = -1; steps++;
    let next = pc + 1;
    if (op === "LOAD") { acc = memory[addr]; said = `LOAD ${addr}: copied ${name} (${acc}) into the accumulator.`; }
    else if (op === "ADD") { acc = (acc + memory[addr]) & 255; said = `ADD ${addr}: added ${name} (${memory[addr]}). The accumulator now holds ${acc}.`; }
    else if (op === "SUB") { acc = (acc - memory[addr]) & 255; said = `SUB ${addr}: subtracted ${name} (${memory[addr]}). The accumulator now holds ${acc}.`; }
    else if (op === "STORE") { memory[addr] = acc; wrote = addr; said = `STORE ${addr}: wrote ${acc} into ${name}.`; }
    else if (op === "JUMP") { next = addr; said = `JUMP ${addr}: set the program counter to ${addr}.`; }
    else if (op === "JUMPZ") {
      if (acc === 0) { next = addr; said = `JUMPZ ${addr}: the accumulator is 0, so jump to line ${addr}.`; }
      else said = `JUMPZ ${addr}: the accumulator is ${acc}, not 0, so carry on.`;
    } else { halted = true; next = pc; said = `HALT. The answer is in total: ${memory[11]}. It took ${steps} steps.`; }
    pc = next;
    if (halted) { clearInterval(timer); timer = 0; }
  }

  function render() {
    const rows = memory.map((byte, i) => {
      const isCode = i < PROGRAM.length;
      return el("tr", { class: i === pc ? "cs-now" : i === wrote ? "cs-wrote" : "" },
        el("td", {}, i),
        el("td", {}, isCode ? `${bin(byte >> 4, 4)} ${bin(byte & 15, 4)}` : bin(byte)),
        el("td", {}, isCode ? `${PROGRAM[i][0]}${PROGRAM[i][0] === "HALT" ? "" : ` ${PROGRAM[i][1]}`}` : String(byte)),
        el("td", { class: "cs-plain" }, isCode ? PROGRAM[i][2] : `the number called “${DATA_NAMES[i]}”`));
    });
    out.replaceChildren(
      el("div", { class: "cs-controls" },
        el("button", { class: "cs-btn cs-primary", type: "button", disabled: halted, onclick: () => { clearInterval(timer); timer = 0; step(); render(); } }, "Step"),
        el("button", { class: "cs-btn", type: "button", disabled: halted, onclick: () => {
          if (timer) { clearInterval(timer); timer = 0; } else timer = setInterval(() => { step(); render(); }, 320);
          render();
        } }, timer ? "Pause" : "Run"),
        el("button", { class: "cs-btn", type: "button", onclick: () => { reset(); render(); } }, "Reset"),
        el("label", { class: "cs-dim", for: "cs-cpu-n" }, "Start with n ="),
        el("input", { class: "cs-input cs-short", id: "cs-cpu-n", type: "number", min: 0, max: 20, value: n,
          onchange: (event) => { n = Math.max(0, Math.min(20, Math.round(Number(event.target.value)) || 0)); reset(); render(); } })),
      el("div", { class: "cs-stats" },
        stat(String(pc), "program counter: the line to run next"),
        stat(String(acc), "accumulator: the number being worked on"),
        stat(String(steps), "steps taken")),
      el("div", { class: "cs-result", role: "status" }, said),
      el("div", { class: "cs-scroll", style: "margin-top: 0.75rem" },
        el("table", {},
          el("thead", {}, el("tr", {}, el("th", {}, "Line"), el("th", {}, "In memory"), el("th", {}, "Meaning"), el("th", {}, "In plain words"))),
          el("tbody", {}, rows))));
  }

  reset();
  root.replaceChildren(el("div", { class: "cs-card" },
    el("p", { class: "cs-title" }, "A tiny computer"),
    el("p", { class: "cs-dim" }, "This program adds up the numbers from n down to 1. Press Step to run one instruction at a time."),
    out));
  render();
}

// ---------------------------------------------------------------- Search

function mountSearch(root) {
  const N = 32;
  const items = Array.from({ length: N }, (_, i) => 2 + i * 3 + ((i * 7) % 3));
  let target = 22, k = 0, timer = 0;
  const out = el("div");

  function binaryTrail(goal) {
    const trail = [];
    let lo = 0, hi = N - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      trail.push({ mid, lo, hi });
      if (mid === goal) break;
      if (mid < goal) lo = mid + 1; else hi = mid - 1;
    }
    return trail;
  }

  function stop() { clearInterval(timer); timer = 0; }

  function render() {
    const trail = binaryTrail(target);
    const linearDone = k > target, binaryDone = k >= trail.length;
    const linearChecks = Math.min(k, target + 1), binaryChecks = Math.min(k, trail.length);
    const done = linearDone && binaryDone;
    if (done) stop();

    const linear = items.map((v, i) => {
      const cls = i === target && linearDone ? " cs-found" : i === k - 1 && !linearDone ? " cs-cur" : i < linearChecks ? " cs-seen" : "";
      return el("button", { class: `cs-cell${cls}${i === target ? " cs-target" : ""}`, type: "button", "aria-label": `Search for ${v}`, onclick: () => { stop(); target = i; k = 0; render(); } }, v);
    });

    const now = trail[Math.max(0, binaryChecks - 1)];
    let lo = 0, hi = N - 1;
    if (binaryChecks > 0) {
      ({ lo, hi } = now); // the range before the latest check, narrowed by its result
      if (now.mid < target) lo = now.mid + 1;
      else if (now.mid > target) hi = now.mid - 1;
    }
    const seen = new Set(trail.slice(0, binaryChecks).map((t) => t.mid));
    const binary = items.map((v, i) => {
      let cls = "";
      if (binaryChecks > 0 && i === now.mid) cls = now.mid === target ? " cs-found" : " cs-cur";
      else if (seen.has(i)) cls = " cs-seen cs-out";
      else if (i < lo || i > hi) cls = " cs-out";
      return el("span", { class: `cs-cell${cls}${i === target ? " cs-target" : ""}` }, v);
    });

    out.replaceChildren(
      el("div", { class: "cs-controls" },
        el("button", { class: "cs-btn cs-primary", type: "button", disabled: done, onclick: () => { stop(); k++; render(); } }, "Step"),
        el("button", { class: "cs-btn", type: "button", disabled: done, onclick: () => {
          if (timer) stop(); else timer = setInterval(() => { k++; render(); }, 260);
          render();
        } }, timer ? "Pause" : "Play"),
        el("button", { class: "cs-btn", type: "button", onclick: () => { stop(); target = Math.floor(Math.random() * N); k = 0; render(); } }, "Random target"),
        el("button", { class: "cs-btn", type: "button", disabled: k === 0, onclick: () => { stop(); k = 0; render(); } }, "Start over")),
      el("div", { class: "cs-scroll" },
        el("div", { style: "display: inline-block" },
          el("span", { class: "cs-rowhead" }, el("b", {}, "One by one. "), `Checked ${linearChecks}${linearDone ? ", found it." : "."} Click any number to search for it.`),
          el("div", { class: "cs-cells", style: `--n:${N}` }, linear),
          el("span", { class: "cs-rowhead" }, el("b", {}, "Halving. "), `Checked ${binaryChecks}${binaryDone ? ", found it." : "."} Faded numbers have been ruled out.`),
          el("div", { class: "cs-cells", style: `--n:${N}` }, binary))),
      el("div", { class: "cs-result", role: "status" },
        el("strong", {}, `Looking for ${items[target]}.`), " ",
        done ? `One by one needed ${target + 1} checks. Halving needed ${trail.length}.` : "The outlined number is the target. Both methods take one step at a time."));
  }

  root.replaceChildren(el("div", { class: "cs-card" }, el("p", { class: "cs-title" }, "Two ways to search a sorted list"), out));
  render();
}

// ------------------------------------------------------------------ Sort

function bubbleFrames(start) {
  const a = start.slice(), frames = [];
  let comparisons = 0;
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      comparisons++;
      if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swapped = true; }
      frames.push({ a: a.slice(), hot: [j, j + 1], comparisons });
    }
    if (!swapped) break;
  }
  return frames;
}

function mergeFrames(start) {
  const a = start.slice(), frames = [];
  let comparisons = 0;
  (function sort(lo, hi) {
    if (hi - lo < 1) return;
    const mid = (lo + hi) >> 1;
    sort(lo, mid); sort(mid + 1, hi);
    const left = a.slice(lo, mid + 1), right = a.slice(mid + 1, hi + 1);
    let i = 0, j = 0, k = lo;
    while (i < left.length || j < right.length) {
      if (i < left.length && j < right.length) comparisons++;
      if (j >= right.length || (i < left.length && left[i] <= right[j])) a[k] = left[i++]; else a[k] = right[j++];
      frames.push({ a: a.slice(), hot: [k], comparisons });
      k++;
    }
  })(0, a.length - 1);
  return frames;
}

function mountSort(root) {
  const N = 24;
  const ALGOS = {
    "Bubble sort": [bubbleFrames, "Compare neighbours and swap them if they are in the wrong order. Repeat until nothing moves."],
    "Merge sort": [mergeFrames, "Split the list in half, sort each half the same way, then merge the two sorted halves."],
  };
  let start, algo = "Bubble sort", frames, at, timer = 0;
  const out = el("div");

  function shuffle() {
    start = Array.from({ length: N }, (_, i) => i + 1);
    for (let i = N - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [start[i], start[j]] = [start[j], start[i]];
    }
  }
  function stop() { clearInterval(timer); timer = 0; }
  function prepare() { stop(); frames = ALGOS[algo][0](start); at = -1; }

  function render() {
    const frame = at >= 0 ? frames[at] : { a: start, hot: [], comparisons: 0 };
    const done = at >= frames.length - 1;
    if (done) stop();
    out.replaceChildren(
      el("div", { class: "cs-controls" },
        Object.keys(ALGOS).map((name) => el("button", { class: "cs-btn", type: "button", "aria-pressed": String(name === algo), onclick: () => { algo = name; prepare(); render(); } }, name)),
        el("button", { class: "cs-btn cs-primary", type: "button", disabled: done, onclick: () => {
          if (timer) stop(); else timer = setInterval(() => { at++; render(); }, 35);
          render();
        } }, timer ? "Pause" : "▶ Play"),
        el("button", { class: "cs-btn", type: "button", disabled: at < 0, onclick: () => { prepare(); render(); } }, "Start over"),
        el("button", { class: "cs-btn", type: "button", onclick: () => { shuffle(); prepare(); render(); } }, "Shuffle")),
      el("div", { class: `cs-bars${done ? " cs-done" : ""}`, role: "img", "aria-label": `${N} bars being sorted by height with ${algo}. ${frame.comparisons} comparisons so far.` },
        frame.a.map((v, i) => el("i", { class: !done && frame.hot.includes(i) ? "cs-cur" : "", style: `height:${(v / N) * 100}%` }))),
      el("div", { class: "cs-result", role: "status" },
        el("strong", {}, `${algo}: ${frame.comparisons} comparison${frame.comparisons === 1 ? "" : "s"}${done ? ", sorted." : "."}`), " ", ALGOS[algo][1]));
  }

  shuffle(); prepare();
  root.replaceChildren(el("div", { class: "cs-card" },
    el("p", { class: "cs-title" }, "Sorting, slow and fast"),
    el("p", { class: "cs-dim" }, `Both methods get the same ${N} shuffled bars. Watch the number of comparisons.`),
    out));
  render();
}

// ---------------------------------------------------------------- Growth

function bigNumber(log10) {
  if (log10 < 15) return Math.round(10 ** log10).toLocaleString("en-US");
  return ["about 10", el("sup", {}, Math.round(log10).toLocaleString("en-US"))];
}

function duration(log10Seconds) {
  const s = 10 ** log10Seconds;
  const round = (x) => (x < 10 ? x.toFixed(1).replace(/\.0$/, "") : Math.round(x).toLocaleString("en-US"));
  const of = (x, unit) => `${round(x)} ${unit}${round(x) === "1" ? "" : "s"}`;
  if (log10Seconds < -6) return "under a microsecond";
  if (s < 1e-3) return of(s * 1e6, "microsecond");
  if (s < 1) return of(s * 1e3, "millisecond");
  if (s < 120) return of(s, "second");
  if (s < 7200) return of(s / 60, "minute");
  if (s < 172800) return of(s / 3600, "hour");
  if (s < 3.156e7 * 2) return of(s / 86400, "day");
  const log10Years = log10Seconds - Math.log10(3.156e7);
  if (log10Years > 10.14) return "longer than the age of the universe";
  const years = 10 ** log10Years;
  if (years < 1e6) return `${round(years)} years`;
  return years < 1e9 ? `${round(years / 1e6)} million years` : `${round(years / 1e9)} billion years`;
}

function mountGrowth(root) {
  const SIZES = [10, 20, 50, 100, 1000, 1e6, 1e9];
  const ROWS = [
    ["Halving search", "log₂ n", (n) => Math.log10(Math.ceil(Math.log2(n)))],
    ["One-by-one search", "n", (n) => Math.log10(n)],
    ["Merge sort", "n log₂ n", (n) => Math.log10(n * Math.log2(n))],
    ["Bubble sort", "n²", (n) => 2 * Math.log10(n)],
    ["Trying every combination", "2ⁿ", (n) => n * Math.log10(2)],
  ];
  const body = el("tbody");
  const label = el("label", { class: "cs-label", for: "cs-growth-range" });
  const range = el("input", { class: "cs-range", id: "cs-growth-range", type: "range", min: 0, max: SIZES.length - 1, value: 3, oninput: () => render() });

  function render() {
    const n = SIZES[Number(range.value)];
    label.textContent = `Size of the input: n = ${n.toLocaleString("en-US")}`;
    body.replaceChildren(...ROWS.map(([name, formula, fn]) => {
      const log = fn(n);
      return el("tr", {}, el("td", { class: "cs-plain" }, name), el("td", {}, formula), el("td", {}, bigNumber(log)), el("td", { class: "cs-plain" }, duration(log - 9)));
    }));
  }

  root.replaceChildren(el("div", { class: "cs-card" },
    el("p", { class: "cs-title" }, "How the work grows"),
    label, range,
    el("div", { class: "cs-scroll", style: "margin-top: 0.75rem" },
      el("table", {},
        el("thead", {}, el("tr", {}, el("th", {}, "Method"), el("th", {}, "Steps"), el("th", {}, "For this n"), el("th", {}, "At a billion steps per second"))),
        body))));
  render();
}

// ------------------------------------------------------------------ Tree

function mountTree(root) {
  const MAX_NODES = 24, MAX_DEPTH = 7;
  let tree = null, path = [], message = "";
  const out = el("div");
  const input = el("input", { class: "cs-input cs-short", id: "cs-tree-input", type: "number", min: 1, max: 99, placeholder: "1–99",
    onkeydown: (event) => { if (event.key === "Enter") addFromInput(); } });

  function insert(value) {
    const trail = [];
    if (!tree) { tree = { value }; return { trail: [value], ok: true }; }
    let node = tree;
    for (;;) {
      trail.push(node.value);
      if (value === node.value) return { trail, ok: false, why: `${value} is already in the tree. Found it after ${trail.length} comparison${trail.length === 1 ? "" : "s"}.` };
      const side = value < node.value ? "left" : "right";
      if (!node[side]) {
        if (trail.length >= MAX_DEPTH) return { trail, ok: false, why: "That branch is as deep as this picture allows. Clear the tree to keep going." };
        node[side] = { value }; trail.push(value);
        return { trail, ok: true };
      }
      node = node[side];
    }
  }
  const count = (node) => (node ? 1 + count(node.left) + count(node.right) : 0);
  const height = (node) => (node ? 1 + Math.max(height(node.left), height(node.right)) : 0);

  function add(value) {
    if (count(tree) >= MAX_NODES) { message = "The tree is full. Clear it to keep going."; path = []; return; }
    const result = insert(value);
    path = result.trail;
    message = result.ok
      ? `Inserted ${value} after ${result.trail.length - 1} comparison${result.trail.length === 2 ? "" : "s"}.`
      : result.why;
  }
  function addFromInput() {
    const value = Math.round(Number(input.value));
    if (value >= 1 && value <= 99) { add(value); input.value = ""; render(); }
  }
  function fill(values) { tree = null; values.forEach(add); }

  function render() {
    const nodes = [], edges = [];
    let index = 0;
    (function place(node, depth) {
      if (!node) return;
      place(node.left, depth + 1);
      node.x = index++; node.y = depth;
      nodes.push(node);
      place(node.right, depth + 1);
    })(tree, 0);
    const total = nodes.length, gap = Math.min(44, 520 / Math.max(total, 1));
    const x = (node) => 280 + (node.x - (total - 1) / 2) * gap, y = (node) => 28 + node.y * 46;
    const onPath = new Set(path);
    for (const node of nodes) for (const child of [node.left, node.right]) {
      if (child) edges.push(svg("path", { d: `M${x(node)} ${y(node)}L${x(child)} ${y(child)}`, class: `cs-wire${live(onPath.has(node.value) && onPath.has(child.value))}`, "stroke-width": 2 }));
    }
    const levels = height(tree);
    const picture = svg("svg", { viewBox: `0 0 560 ${Math.max(120, 56 + (levels - 1) * 46)}`, style: "min-width: 480px", role: "img", "aria-label": `A binary search tree with ${total} numbers and ${levels} levels.` },
      edges,
      nodes.map((node) => [
        svg("circle", { cx: x(node), cy: y(node), r: 15, class: `cs-lamp${live(onPath.has(node.value))}` }),
        svg("text", { x: x(node), y: y(node) + 4.5, "text-anchor": "middle", class: onPath.has(node.value) ? "cs-sm cs-t-inv" : "cs-sm" }, node.value),
      ]),
      !total && svg("text", { x: 280, y: 64, "text-anchor": "middle", class: "cs-muted" }, "The tree is empty."));

    out.replaceChildren(
      el("div", { class: "cs-controls" },
        el("label", { class: "cs-dim", for: "cs-tree-input" }, "Insert"), input,
        el("button", { class: "cs-btn cs-primary", type: "button", onclick: addFromInput }, "Insert"),
        el("button", { class: "cs-btn", type: "button", onclick: () => { add(1 + Math.floor(Math.random() * 99)); render(); } }, "Insert a random number")),
      el("div", { class: "cs-controls" },
        el("button", { class: "cs-btn", type: "button", onclick: () => { fill([50, 30, 70, 20, 40, 60, 80]); message = "Seven numbers on three levels. This tree is balanced."; path = []; render(); } }, "Balanced example"),
        el("button", { class: "cs-btn", type: "button", onclick: () => { fill([10, 20, 30, 40, 50, 60, 70]); message = "The same count of numbers, inserted in sorted order. The tree has become a chain, and searching it is no faster than checking one by one."; path = []; render(); } }, "Insert 10 to 70 in order"),
        el("button", { class: "cs-btn", type: "button", disabled: !tree, onclick: () => { tree = null; path = []; message = ""; render(); } }, "Clear")),
      el("div", { class: "cs-scroll" }, picture),
      el("div", { class: "cs-result", role: "status" }, message || "Smaller numbers go left, larger numbers go right.", total ? ` Numbers: ${total}. Levels: ${levels}.` : ""));
  }

  fill([50, 30, 70, 20, 40, 60, 80]); path = []; message = "";
  root.replaceChildren(el("div", { class: "cs-card" }, el("p", { class: "cs-title" }, "A binary search tree"), out));
  render();
}

// ----------------------------------------------------------------- Mount

const WIDGETS = {
  "cs-bits": mountBits,
  "cs-gates": mountGates,
  "cs-adder": mountAdder,
  "cs-text": mountText,
  "cs-cpu": mountCpu,
  "cs-search": mountSearch,
  "cs-sort": mountSort,
  "cs-growth": mountGrowth,
  "cs-tree": mountTree,
};

for (const [id, mount] of Object.entries(WIDGETS)) {
  const root = document.getElementById(id);
  if (root) mount(root);
}
