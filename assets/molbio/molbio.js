// Visual introduction to molecular biology: the rotating helix and the
// interactive widgets (base pairing, gene expression, codon table,
// lac operon, PCR). Each widget mounts into a placeholder by id.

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

const PAIR = { A: "T", T: "A", G: "C", C: "G" };
const BASES = ["A", "C", "G", "T"];
const complement = (dna) => [...dna].map((b) => PAIR[b]).join("");
const cleanDna = (text, max) => text.toUpperCase().replace(/[^ACGT]/g, "").slice(0, max);

// Standard genetic code, in the usual U, C, A, G order for each position.
const CODE = {};
{
  const order = "UCAG";
  const acids = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
  let i = 0;
  for (const a of order) for (const b of order) for (const c of order) CODE[a + b + c] = acids[i++];
}

// One-letter code: [three-letter code, name, class]
const ACIDS = {
  G: ["Gly", "glycine", "np"], A: ["Ala", "alanine", "np"], V: ["Val", "valine", "np"],
  L: ["Leu", "leucine", "np"], I: ["Ile", "isoleucine", "np"], P: ["Pro", "proline", "np"],
  M: ["Met", "methionine", "np"], F: ["Phe", "phenylalanine", "np"], W: ["Trp", "tryptophan", "np"],
  S: ["Ser", "serine", "pol"], T: ["Thr", "threonine", "pol"], C: ["Cys", "cysteine", "pol"],
  Y: ["Tyr", "tyrosine", "pol"], N: ["Asn", "asparagine", "pol"], Q: ["Gln", "glutamine", "pol"],
  K: ["Lys", "lysine", "pos"], R: ["Arg", "arginine", "pos"], H: ["His", "histidine", "pos"],
  D: ["Asp", "aspartate", "neg"], E: ["Glu", "glutamate", "neg"],
  "*": ["Stop", "stop", "stop"],
};

const CLASS_NAMES = {
  np: "nonpolar (water-avoiding)",
  pol: "polar",
  pos: "positively charged",
  neg: "negatively charged",
  stop: "stop signal",
};

function legend() {
  return el("div", { class: "mb-legend" },
    Object.entries(CLASS_NAMES).map(([k, name]) => el("span", { class: "mb-key", "data-k": k }, name)));
}

// ---------------------------------------------------------------- Helix

const HBB = "ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTT"; // first 12 codons of human beta-globin

function mountHelix(root) {
  const W = 720, H = 170, CY = 85, R = 48, N = 44, DX = 15.6, X0 = 24;
  const TURN = (2 * Math.PI) / 10.5; // about 10.5 base pairs per turn
  const GROOVE = Math.PI * 0.8; // offset between strands gives a major and a minor groove
  const seq = (HBB + HBB).slice(0, N);

  const strandA = svg("path", { class: "mb-s-dna", "stroke-opacity": "0.45", "stroke-width": "2.5" });
  const strandB = svg("path", { class: "mb-s-dna", "stroke-opacity": "0.45", "stroke-width": "2.5" });
  const rungs = [];
  const group = svg("g");
  for (let i = 0; i < N; i++) {
    const a = seq[i], b = PAIR[a];
    const r = {
      l1: svg("line", { class: `mb-f-${a.toLowerCase()}`, "stroke-width": "4", "stroke-linecap": "round" }),
      l2: svg("line", { class: `mb-f-${b.toLowerCase()}`, "stroke-width": "4", "stroke-linecap": "round" }),
      c1: svg("circle", { class: "mb-f-dna" }),
      c2: svg("circle", { class: "mb-f-dna" }),
    };
    r.l1.style.stroke = `var(--mb-${a.toLowerCase()})`;
    r.l2.style.stroke = `var(--mb-${b.toLowerCase()})`;
    rungs.push(r);
    group.append(r.l1, r.l2);
  }
  for (const r of rungs) group.append(r.c1, r.c2);

  const picture = svg("svg", {
    viewBox: `0 0 ${W} ${H}`, role: "img",
    "aria-label": "A rotating DNA double helix. Two backbones wind around each other, joined by coloured base pairs.",
  }, strandA, strandB, group);

  function draw(t) {
    let dA = "", dB = "";
    for (let k = 0; k <= (N - 1) * 4; k++) {
      const x = X0 + (k / 4) * DX, phi = (k / 4) * TURN + t;
      dA += `${k ? "L" : "M"}${x.toFixed(1)} ${(CY - R * Math.cos(phi)).toFixed(1)}`;
      dB += `${k ? "L" : "M"}${x.toFixed(1)} ${(CY - R * Math.cos(phi + GROOVE)).toFixed(1)}`;
    }
    strandA.setAttribute("d", dA);
    strandB.setAttribute("d", dB);
    rungs.forEach((r, i) => {
      const x = X0 + i * DX, phi = i * TURN + t;
      const y1 = CY - R * Math.cos(phi), y2 = CY - R * Math.cos(phi + GROOVE);
      const z1 = Math.sin(phi), z2 = Math.sin(phi + GROOVE);
      const mid = (y1 + y2) / 2;
      const depth = 0.45 + 0.55 * ((z1 + z2) / 2 + 1) / 2;
      for (const [line, ya, yb] of [[r.l1, y1, mid], [r.l2, mid, y2]]) {
        line.setAttribute("x1", x); line.setAttribute("x2", x);
        line.setAttribute("y1", ya.toFixed(1)); line.setAttribute("y2", yb.toFixed(1));
        line.setAttribute("stroke-opacity", depth.toFixed(2));
      }
      for (const [dot, y, z] of [[r.c1, y1, z1], [r.c2, y2, z2]]) {
        dot.setAttribute("cx", x); dot.setAttribute("cy", y.toFixed(1));
        dot.setAttribute("r", (3.6 + 1.6 * z).toFixed(1));
        dot.setAttribute("fill-opacity", (0.5 + 0.5 * (z + 1) / 2).toFixed(2));
      }
    });
  }

  let t = 0.6, running = false, visible = true, frame = 0;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toggle = el("button", { class: "mb-btn", type: "button", onclick: () => setRunning(!running) });

  function tick() {
    frame = 0;
    if (!running || !visible) return;
    t += 0.007;
    draw(t);
    frame = requestAnimationFrame(tick);
  }
  function setRunning(on) {
    running = on;
    toggle.textContent = on ? "Pause rotation" : "Rotate";
    if (on && !frame) frame = requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && running && !frame) frame = requestAnimationFrame(tick);
  }).observe(picture);

  draw(t);
  root.replaceChildren(el("div", { class: "mb-scroll" }, picture), el("div", { class: "mb-controls" }, toggle));
  setRunning(!reduced);
}

// --------------------------------------------------------- Base pairing

function mountPairing(root) {
  const MAX = 22;
  let seq = "ATGGCCATTGTAATGGGC";
  const out = el("div");
  const input = el("input", {
    class: "mb-input", id: "mb-pair-input", type: "text", value: seq, maxlength: MAX,
    spellcheck: "false", autocomplete: "off", autocapitalize: "characters",
    oninput: () => {
      seq = cleanDna(input.value, MAX);
      if (input.value !== seq) input.value = seq;
      render();
    },
  });

  function render() {
    if (!seq) {
      out.replaceChildren(el("p", { class: "mb-dim" }, "Type some letters to build a strand."));
      return;
    }
    const comp = complement(seq);
    const tile = (b) => el("span", { class: "mb-tile", "data-b": b }, b);
    const bond = (b) => el("span", { class: "mb-bond" }, Array.from({ length: b === "G" || b === "C" ? 3 : 2 }, () => el("i")));
    const rows = el("div", { class: "mb-pair-rows", style: `--n:${seq.length}`, role: "img", "aria-label": `Strand ${seq} paired with its complement ${comp}` },
      el("span", { class: "mb-end" }, "5′"), [...seq].map(tile), el("span", { class: "mb-end" }, "3′"),
      el("span"), [...seq].map(bond), el("span"),
      el("span", { class: "mb-end" }, "3′"), [...comp].map(tile), el("span", { class: "mb-end" }, "5′"));

    const gc = [...seq].filter((b) => b === "G" || b === "C").length;
    const at = seq.length - gc;
    const stat = (value, label, wide) => el("div", { class: `mb-stat${wide ? " mb-wide" : ""}` }, el("b", {}, value), el("span", {}, label));
    out.replaceChildren(
      el("div", { class: "mb-scroll" }, rows),
      el("div", { class: "mb-stats" },
        stat(`${Math.round((100 * gc) / seq.length)}%`, "G and C content"),
        stat(String(2 * at + 3 * gc), "hydrogen bonds holding the strands together"),
        stat(`${2 * at + 4 * gc} °C`, "rough melting temperature (rule of thumb for short strands)"),
        stat([...comp].reverse().join(""), "the second strand, read in its own 5′ to 3′ direction (the reverse complement)", true)));
  }

  root.replaceChildren(
    el("div", { class: "mb-card" },
      el("p", { class: "mb-title" }, "Build a double strand"),
      el("label", { class: "mb-label", for: "mb-pair-input" }, `One strand, written 5′ to 3′ (letters A, C, G, T; up to ${MAX})`),
      input, out));
  render();
}

// ------------------------------------------------------ Gene expression

function translate(dna) {
  const rna = dna.replace(/T/g, "U");
  const start = rna.indexOf("AUG");
  const acids = [];
  if (start < 0) return { rna, start, acids, end: -1, stopped: false };
  let i = start, stopped = false;
  while (i + 3 <= rna.length && !stopped) {
    const acid = CODE[rna.slice(i, i + 3)];
    acids.push(acid);
    stopped = acid === "*";
    i += 3;
  }
  return { rna, start, acids, end: i, stopped };
}

const SICKLE_INDEX = 19; // A to T in the seventh codon: GAG (Glu) becomes GUG (Val)
const PRESETS = [
  { id: "hbb", name: "Start of human β-globin", dna: HBB,
    note: "The first 12 of the 147 codons of HBB, the gene for one of the two chains of haemoglobin." },
  { id: "toy", name: "A short gene with a stop", dna: "GCACCATGGCCATTGTACAGGGCCGCTGAAAGGGT",
    note: "A made-up gene. It has untranslated letters before the start codon and after the stop codon." },
];

function describeChange(orig, cur, origDna, curDna, isSickle) {
  const name = (a) => ACIDS[a][0];
  if (curDna === origDna) return ["Original sequence.", "Select a letter in the top row, then change or delete it."];
  if (isSickle) {
    return ["Missense mutation: Glu → Val. This one causes sickle-cell disease.",
      "A charged amino acid on the surface of the protein has become a water-avoiding one. Haemoglobin molecules now stick to each other and form long fibres, which bend red blood cells into a sickle shape."];
  }
  if (cur.start < 0) return ["Start codon lost.", "Without AUG the ribosome has nowhere to begin, so no protein is made."];
  const same = orig.acids.join("") === cur.acids.join("");
  if (same && orig.start === cur.start && curDna.length === origDna.length) {
    return ["Silent mutation.", "The DNA changed but the protein did not, because the new codon stands for the same amino acid."];
  }
  if (same) return ["No effect on the protein.", "The change fell outside the part of the message that the ribosome reads."];
  if ((origDna.length - curDna.length) % 3 !== 0) {
    return ["Frameshift mutation.", "The ribosome still reads three letters at a time, so every codon after the deletion is now different. A single missing letter scrambles the rest of the protein."];
  }
  if (cur.stopped && (!orig.stopped || cur.acids.length < orig.acids.length)) {
    return ["Nonsense mutation.", `A codon turned into a stop signal, so the chain ends after ${cur.acids.length - 1} amino acid${cur.acids.length === 2 ? "" : "s"}. Shortened proteins rarely work.`];
  }
  if (orig.stopped && !cur.stopped) {
    return ["Stop codon lost.", "The ribosome reads past the end of the gene and keeps adding amino acids that do not belong."];
  }
  if (curDna.length !== origDna.length) {
    return ["In-frame deletion.", "Three letters are gone, so the reading frame is restored and the protein is one amino acid shorter."];
  }
  const diffs = [];
  cur.acids.forEach((a, i) => { if (a !== orig.acids[i]) diffs.push(`${name(orig.acids[i])} → ${name(a)} at position ${i + 1}`); });
  return [`Missense mutation: ${diffs.join(", ")}.`, "One amino acid is swapped for another. Whether that matters depends on where it sits in the folded protein and how different the new one is."];
}

function mountExpression(root) {
  const MAX = 36;
  let preset = PRESETS[0];
  let original = preset.dna;
  let dna = original;
  let selected = -1;
  let play = null; // { rna, acids } counts revealed so far
  let timer = 0;

  const stage = el("div");
  const custom = el("input", {
    class: "mb-input", id: "mb-custom-dna", type: "text", maxlength: MAX, placeholder: "ATG…",
    spellcheck: "false", autocomplete: "off", autocapitalize: "characters",
    oninput: () => {
      const value = cleanDna(custom.value, MAX);
      if (custom.value !== value) custom.value = value;
      if (value.length >= 3) load({ id: "custom", name: "Your sequence", dna: value, note: "Your own sequence." }, true);
    },
  });

  function stop() {
    clearTimeout(timer);
    timer = 0;
    play = null;
  }

  function load(next, keepInput) {
    stop();
    preset = next;
    original = dna = next.dna;
    selected = -1;
    if (!keepInput) custom.value = "";
    render();
  }

  function startPlay() {
    stop();
    selected = -1;
    play = { rna: 0, acids: 0 };
    const total = translate(dna);
    const step = () => {
      if (play.rna < dna.length) play.rna++;
      else if (play.acids < total.acids.length) play.acids++;
      else { stop(); render(); return; }
      render();
      timer = setTimeout(step, play.rna < dna.length ? 70 : 520);
    };
    render();
    timer = setTimeout(step, 300);
  }

  function edit(change) {
    stop();
    change();
    render();
  }

  function render() {
    const orig = translate(original);
    const cur = translate(dna);
    const template = complement(dna);
    const n = dna.length;
    const shownRna = play ? play.rna : n;
    const shownAcids = play ? play.acids : cur.acids.length;
    const readingFrom = play && play.acids > 0 ? cur.start + (play.acids - 1) * 3 : -1;
    const sameLength = dna.length === original.length;

    const coding = [...dna].map((b, i) => el("button", {
      type: "button", "data-b": b,
      class: `mb-tile${i === selected ? " mb-sel" : ""}${sameLength && b !== original[i] ? " mb-changed" : ""}`,
      "aria-label": `Letter ${i + 1}: ${b}${i === selected ? ", selected" : ""}`,
      "aria-pressed": i === selected ? "true" : "false",
      onclick: () => edit(() => { selected = selected === i ? -1 : i; }),
    }, b));

    const rnaTiles = [...cur.rna].map((b, i) => {
      const translated = cur.start >= 0 && i >= cur.start && i < cur.end;
      const reading = readingFrom >= 0 && i >= readingFrom && i < readingFrom + 3;
      return el("span", { "data-b": b, class: `mb-tile${translated ? "" : " mb-off"}${i >= shownRna ? " mb-hidden" : ""}${reading ? " mb-reading" : ""}` }, b);
    });

    const proteinRow = [];
    if (cur.start > 0) proteinRow.push(el("span", { style: `grid-column: span ${cur.start}` }));
    cur.acids.forEach((a, i) => {
      const [abbr, full, kind] = ACIDS[a];
      const differs = sameLength && orig.start === cur.start && orig.acids[i] !== a;
      proteinRow.push(el("span", {
        class: `mb-aa${i >= shownAcids ? " mb-hidden" : ""}${differs ? " mb-diff" : ""}`,
        "data-k": kind, title: a === "*" ? "Stop codon: no amino acid, the chain is released" : `${full} (${CLASS_NAMES[kind]})`,
      }, abbr));
    });

    const isSickle = preset.id === "hbb" && sameLength &&
      dna === original.slice(0, SICKLE_INDEX) + "T" + original.slice(SICKLE_INDEX + 1);
    const [headline, detail] = describeChange(orig, cur, original, dna, isSickle);
    const hasSelection = selected >= 0;

    stage.replaceChildren(
      el("p", { class: "mb-dim" }, preset.note),
      el("div", { class: "mb-scroll" },
        el("div", { class: "mb-seq", style: `--n:${n}` },
          el("span", { class: "mb-rowlabel" }, "DNA, coding strand (5′ → 3′). Click a letter to select it."),
          el("div", { class: "mb-row" }, coding),
          el("span", { class: "mb-rowlabel" }, "DNA, template strand (3′ → 5′). RNA polymerase reads this one."),
          el("div", { class: "mb-row" }, [...template].map((b) => el("span", { class: "mb-tile", "data-b": b }, b))),
          el("span", { class: "mb-rowlabel" }, "Messenger RNA (5′ → 3′). Same as the coding strand, with U in place of T."),
          el("div", { class: "mb-row" }, rnaTiles),
          el("span", { class: "mb-rowlabel" }, "Protein. One amino acid for every three letters, starting at AUG."),
          el("div", { class: "mb-row" }, proteinRow.length ? proteinRow : el("span", { class: "mb-dim", style: "grid-column: 1 / -1" }, "No start codon, no protein.")))),
      el("div", { class: "mb-controls" },
        el("span", { class: "mb-dim" }, hasSelection ? `Change letter ${selected + 1} to` : "Change selected letter to"),
        BASES.map((b) => el("button", {
          class: "mb-btn", type: "button", disabled: !hasSelection || dna[selected] === b,
          "aria-label": `Change the selected letter to ${b}`,
          onclick: () => edit(() => { dna = dna.slice(0, selected) + b + dna.slice(selected + 1); }),
        }, b)),
        el("button", {
          class: "mb-btn", type: "button", disabled: !hasSelection || dna.length <= 3,
          onclick: () => edit(() => { dna = dna.slice(0, selected) + dna.slice(selected + 1); selected = -1; }),
        }, "Delete it")),
      el("div", { class: "mb-controls" },
        el("button", { class: "mb-btn mb-primary", type: "button", onclick: () => (play ? edit(() => {}) : startPlay()) },
          play ? "Stop" : "▶ Play transcription and translation"),
        preset.id === "hbb" && el("button", {
          class: "mb-btn", type: "button", disabled: isSickle,
          onclick: () => edit(() => { dna = original.slice(0, SICKLE_INDEX) + "T" + original.slice(SICKLE_INDEX + 1); selected = -1; }),
        }, "Apply the sickle-cell mutation"),
        el("button", { class: "mb-btn", type: "button", disabled: dna === original, onclick: () => edit(() => { dna = original; selected = -1; }) }, "Reset")),
      el("div", { class: "mb-result", role: "status" }, el("strong", {}, headline), " ", detail),
      legend());
  }

  const presetButtons = el("div", { class: "mb-controls" });
  const renderPresets = () => presetButtons.replaceChildren(...PRESETS.map((p) => el("button", {
    class: "mb-btn", type: "button", "aria-pressed": preset.id === p.id ? "true" : "false",
    onclick: () => { load(p); renderPresets(); },
  }, p.name)));
  custom.addEventListener("input", renderPresets);

  root.replaceChildren(
    el("div", { class: "mb-card" },
      el("p", { class: "mb-title" }, "From gene to protein"),
      presetButtons,
      stage,
      el("label", { class: "mb-label", for: "mb-custom-dna", style: "margin-top: 1rem" }, `Or type your own coding strand (A, C, G, T; up to ${MAX} letters)`),
      custom));
  renderPresets();
  render();
}

// ----------------------------------------------------------- Codon table

function mountCodons(root) {
  const order = "UCAG";
  const info = el("div", { class: "mb-result", role: "status" }, "Hover over a codon, or click one, to see every codon with the same meaning.");
  const grid = el("div", { class: "mb-codons" });
  const buttons = [];
  let locked = null;

  function show(acid, codon) {
    grid.classList.toggle("mb-has-hl", acid != null);
    for (const b of buttons) b.classList.toggle("mb-hl", b.dataset.acid === acid);
    if (acid == null) return;
    const all = Object.keys(CODE).filter((c) => CODE[c] === acid);
    const [abbr, full] = ACIDS[acid];
    const count = `${all.length} codon${all.length === 1 ? "" : "s"}`;
    info.replaceChildren(
      el("strong", {}, acid === "*" ? `${codon} is a stop codon.` : `${codon} codes for ${full} (${abbr}).`), " ",
      acid === "*" ? `${count} end translation: ${all.join(", ")}.`
        : all.length === 1 ? (acid === "M" ? "It is the only codon for methionine, and it is also the start signal." : "It is the only codon for this amino acid.")
        : `${count} code for it: ${all.join(", ")}.`);
  }

  grid.append(el("span"), ...[...order].map((b) => el("span", { class: "mb-ch", title: "second letter" }, b)));
  for (const first of order) {
    grid.append(el("span", { class: "mb-ch", title: "first letter" }, first));
    for (const second of order) {
      const block = el("div", { class: "mb-cblock" });
      for (const third of order) {
        const codon = first + second + third, acid = CODE[codon];
        const button = el("button", {
          class: "mb-codon", type: "button", "data-k": ACIDS[acid][2], "data-acid": acid,
          "aria-label": `${codon}: ${ACIDS[acid][1]}`,
          onmouseenter: () => show(acid, codon),
          onfocus: () => show(acid, codon),
          onmouseleave: () => locked && show(locked.acid, locked.codon),
          onclick: () => { locked = { acid, codon }; show(acid, codon); },
        }, el("span", {}, codon), el("span", {}, ACIDS[acid][0]));
        buttons.push(button);
        block.append(button);
      }
      grid.append(block);
    }
  }

  root.replaceChildren(
    el("div", { class: "mb-card" },
      el("p", { class: "mb-title" }, "The genetic code"),
      el("p", { class: "mb-dim" }, "Rows give the first letter of the codon, columns the second. Each box lists the four possible third letters."),
      grid, info, legend()));
}

// ------------------------------------------------------------ Lac operon

function mountLac(root) {
  let lactose = false, glucose = true;
  const picture = el("div", { class: "mb-scroll" });
  const result = el("div", { class: "mb-result", role: "status" });
  const controls = el("div", { class: "mb-controls" });

  const STATES = {
    "false,true": ["Off.", "There is no lactose to digest. The repressor protein sits on the operator and blocks RNA polymerase."],
    "false,false": ["Off.", "The cell is hungry, and the CAP protein is ready to help, but there is no lactose. The repressor still blocks the way."],
    "true,true": ["On, but weak.", "Lactose has pulled the repressor off the DNA. But glucose, the better food, is still available, so CAP is inactive and RNA polymerase binds the promoter poorly."],
    "true,false": ["Fully on.", "Lactose removes the repressor, and the lack of glucose activates CAP, which helps RNA polymerase bind. The cell makes the enzymes for digesting lactose in large amounts."],
  };

  function render() {
    const text = (x, y, content, cls = "", anchor = "middle") => svg("text", { x, y, "text-anchor": anchor, class: cls }, content);
    const box = (x, w, cls, label, name) => [
      svg("rect", { x, y: 159, width: w, height: 22, rx: 3, class: cls }),
      text(x + w / 2, 174.5, label, "mb-sm mb-on"),
      name && text(x + w / 2, 198, name, "mb-sm mb-muted"),
    ];
    const level = !lactose ? 0 : glucose ? 1 : 3;

    const parts = [
      svg("path", { d: "M30 170H690", class: "mb-s-dna" }),
      svg("rect", { x: 110, y: 159, width: 50, height: 22, rx: 3, class: "mb-blob" }), text(135, 198, "CAP site", "mb-sm mb-muted"),
      svg("rect", { x: 164, y: 159, width: 86, height: 22, rx: 3, class: "mb-blob" }), text(207, 198, "promoter", "mb-sm mb-muted"),
      svg("rect", { x: 254, y: 159, width: 46, height: 22, rx: 3, class: "mb-blob" }), text(277, 198, "operator", "mb-sm mb-muted"),
      box(320, 150, "mb-f-dna", "lacZ", "cuts lactose in two"),
      box(474, 86, "mb-f-dna", "lacY", "imports lactose"),
      box(564, 76, "mb-f-dna", "lacA", ""),
    ];

    // CAP: bound to its site only when glucose is absent
    if (!glucose) {
      parts.push(svg("ellipse", { cx: 135, cy: 145, rx: 24, ry: 15, class: "mb-box-protein" }), text(135, 122, "CAP + cAMP", "mb-sm"));
    } else {
      parts.push(svg("ellipse", { cx: 80, cy: 62, rx: 24, ry: 15, class: "mb-box-protein mb-faded" }), text(80, 36, "CAP (inactive)", "mb-sm mb-muted"));
    }

    // Repressor: on the operator unless lactose is present
    if (!lactose) {
      parts.push(svg("ellipse", { cx: 277, cy: 145, rx: 23, ry: 15, class: "mb-f-new" }), text(277, 122, "repressor", "mb-sm"));
    } else {
      parts.push(
        svg("ellipse", { cx: 277, cy: 62, rx: 23, ry: 15, class: "mb-f-new", opacity: 0.45 }),
        svg("circle", { cx: 262, cy: 50, r: 5, class: "mb-f-g" }), svg("circle", { cx: 292, cy: 50, r: 5, class: "mb-f-g" }),
        text(277, 30, "repressor + lactose signal", "mb-sm mb-muted"));
    }

    // RNA polymerase and its transcripts
    if (level === 0) {
      parts.push(svg("ellipse", { cx: 196, cy: 86, rx: 38, ry: 19, class: "mb-blob-soft" }), text(196, 90, "polymerase", "mb-sm mb-muted"),
        text(196, 58, "blocked", "mb-sm mb-muted"));
    } else {
      parts.push(svg("ellipse", { cx: 207, cy: 140, rx: 39, ry: 20, class: "mb-blob", opacity: level === 1 ? 0.6 : 1 }),
        text(207, 144, "polymerase", "mb-sm"));
      for (let i = 0; i < level; i++) {
        const y = 128 - i * 20;
        parts.push(svg("path", {
          d: `M322 ${y} q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 h8`,
          class: "mb-s-rna", "stroke-width": 3, "marker-end": "url(#mb-arr-rna)",
        }));
      }
      parts.push(text(480, 128 - level * 20 - 2, level === 1 ? "a little mRNA" : "lots of mRNA", "mb-sm mb-t-rna"));
    }

    picture.replaceChildren(svg("svg", {
      viewBox: "0 0 720 210", role: "img",
      "aria-label": `The lac operon with lactose ${lactose ? "present" : "absent"} and glucose ${glucose ? "present" : "absent"}. ${STATES[`${lactose},${glucose}`].join(" ")}`,
    }, parts));

    const [headline, detail] = STATES[`${lactose},${glucose}`];
    result.replaceChildren(el("strong", {}, `Transcription: ${headline}`), " ", detail);
    controls.replaceChildren(
      el("button", { class: "mb-btn", type: "button", "aria-pressed": String(lactose), onclick: () => { lactose = !lactose; render(); } }, `Lactose: ${lactose ? "present" : "absent"}`),
      el("button", { class: "mb-btn", type: "button", "aria-pressed": String(glucose), onclick: () => { glucose = !glucose; render(); } }, `Glucose: ${glucose ? "present" : "absent"}`));
  }

  root.replaceChildren(
    el("div", { class: "mb-card mb-fig", style: "padding: 1.25rem" },
      el("p", { class: "mb-title" }, "A genetic switch: the lac operon"),
      el("p", { class: "mb-dim" }, "Change what the bacterium has to eat."),
      controls, picture, result));
  render();
}

// -------------------------------------------------------------------- PCR

function mountPcr(root) {
  const big = el("div", { class: "mb-big" });
  const note = el("p", { class: "mb-dim" });
  const copies = el("div", { class: "mb-copies", "aria-hidden": "true" });
  const cyclesLabel = el("label", { class: "mb-label", for: "mb-pcr-range" });
  const range = el("input", { class: "mb-range", id: "mb-pcr-range", type: "range", min: 0, max: 35, value: 5, oninput: () => render() });

  function render() {
    const n = Number(range.value);
    const count = 2 ** n;
    cyclesLabel.textContent = `Cycles: ${n}`;
    big.textContent = `${count.toLocaleString("en-US")} ${count === 1 ? "copy" : "copies"}`;
    copies.replaceChildren(...(n <= 8 ? Array.from({ length: count }, () => el("i")) : []));
    note.textContent =
      n === 0 ? "One DNA molecule to start with."
      : n <= 8 ? "Every cycle doubles the number of copies."
      : n < 20 ? "Too many to draw. Still doubling."
      : n < 33 ? "More than a million copies from a single molecule. A typical run of 30 cycles takes an hour or two."
      : "More copies than there are people on Earth. In practice the reaction runs out of ingredients before this point.";
  }

  root.replaceChildren(
    el("div", { class: "mb-card" },
      el("p", { class: "mb-title" }, "Doubling, again and again"),
      cyclesLabel, range, big, copies, note));
  render();
}

// ------------------------------------------------------------------ Mount

const WIDGETS = {
  "mb-helix": mountHelix,
  "mb-pair": mountPairing,
  "mb-express": mountExpression,
  "mb-codons": mountCodons,
  "mb-lac": mountLac,
  "mb-pcr": mountPcr,
};

for (const [id, mount] of Object.entries(WIDGETS)) {
  const root = document.getElementById(id);
  if (root) mount(root);
}
