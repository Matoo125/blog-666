/*
 * git lab: a small Git simulator with guided exercises.
 *
 * Nothing here runs a real shell or a real Git. GitSim models a working
 * directory, a staging area, commits, branches and one remote, and answers
 * the common commands the way Git does. The second half of the file draws the
 * terminal and the commit graph, and tracks the exercises in the article.
 */

const MAX_LINES = 600;
const REMOTE_URL = 'github.com:you/project.git';
const UNSUPPORTED = ['bisect', 'worktree', 'blame', 'submodule', 'grep', 'mv', 'gc', 'describe', 'shortlog', 'apply', 'am', 'format-patch'];
const SUBCOMMANDS = [
  'add', 'branch', 'checkout', 'cherry-pick', 'clean', 'commit', 'config', 'diff', 'fetch', 'help', 'init', 'log', 'merge',
  'pull', 'push', 'rebase', 'reflog', 'remote', 'reset', 'restore', 'revert', 'rm', 'show', 'stash', 'status', 'switch', 'tag',
];

/* Colour is carried through the output as private-use characters and turned
   into <span>s by the renderer. plain() strips it again. */
const paint = (code) => (s) => `${code}${s}`;
const red = paint('r');
const green = paint('g');
const yellow = paint('y');
const cyan = paint('c');
const dim = paint('d');
const bold = paint('b');
export const plain = (s) => s.replace(/.|/g, '');

const toLines = (s) => (s === '' || s === undefined ? [] : s.split('\n'));
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const union = (...objs) => [...new Set(objs.flatMap((o) => Object.keys(o)))].sort();
const subject = (msg) => msg.split('\n')[0];

function tokenize(line) {
  const out = [];
  let cur = null;
  let quote = null;
  const push = () => {
    if (cur !== null) out.push({ v: cur });
    cur = null;
  };
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote) quote = null;
      else if (ch === '\\' && quote === '"' && '"\\'.includes(line[i + 1] || ' ')) cur += line[++i];
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur = cur ?? '';
    } else if (/\s/.test(ch)) push();
    else if (ch === '#' && cur === null) break;
    else if (ch === '>') {
      push();
      if (line[i + 1] === '>') {
        out.push({ op: '>>' });
        i++;
      } else out.push({ op: '>' });
    } else if (ch === '&' && line[i + 1] === '&') {
      push();
      out.push({ op: '&&' });
      i++;
    } else if (ch === ';') {
      push();
      out.push({ op: ';' });
    } else cur = (cur ?? '') + ch;
  }
  push();
  return out;
}

/* Line diff by longest common subsequence. Files here are a few lines long. */
function diffOps(a, b) {
  const n = a.length;
  const m = b.length;
  const t = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  }
  const ops = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push(['=', a[i]]);
      i++;
      j++;
    } else if (t[i + 1][j] >= t[i][j + 1]) ops.push(['-', a[i++]]);
    else ops.push(['+', b[j++]]);
  }
  while (i < n) ops.push(['-', a[i++]]);
  while (j < m) ops.push(['+', b[j++]]);
  return ops;
}

function countChanges(a, b) {
  let ins = 0;
  let del = 0;
  for (const [k] of diffOps(toLines(a), toLines(b))) {
    if (k === '+') ins++;
    else if (k === '-') del++;
  }
  return [ins, del];
}

function unified(path, a, b) {
  const out = [bold(`diff --git a/${path} b/${path}`)];
  if (a === undefined) out.push(bold('new file mode 100644'));
  if (b === undefined) out.push(bold('deleted file mode 100644'));
  out.push(bold(`--- ${a === undefined ? '/dev/null' : `a/${path}`}`), bold(`+++ ${b === undefined ? '/dev/null' : `b/${path}`}`));
  const ops = diffOps(toLines(a), toLines(b));
  const changed = [];
  ops.forEach((o, i) => {
    if (o[0] !== '=') changed.push(i);
  });
  if (!changed.length) return out;
  const hunks = [];
  let start = Math.max(0, changed[0] - 3);
  let end = Math.min(ops.length, changed[0] + 4);
  for (const i of changed.slice(1)) {
    if (i - 3 <= end) end = Math.min(ops.length, i + 4);
    else {
      hunks.push([start, end]);
      start = i - 3;
      end = Math.min(ops.length, i + 4);
    }
  }
  hunks.push([start, end]);
  let la = 1;
  let lb = 1;
  let pos = 0;
  const advance = (to) => {
    for (; pos < to; pos++) {
      if (ops[pos][0] !== '+') la++;
      if (ops[pos][0] !== '-') lb++;
    }
  };
  for (const [s, e] of hunks) {
    advance(s);
    const seg = ops.slice(s, e);
    const ca = seg.filter((o) => o[0] !== '+').length;
    const cb = seg.filter((o) => o[0] !== '-').length;
    const range = (line, count) => `${count ? line : line - 1}${count === 1 ? '' : `,${count}`}`;
    out.push(cyan(`@@ -${range(la, ca)} +${range(lb, cb)} @@`));
    for (const [k, l] of seg) out.push(k === '=' ? ` ${l}` : k === '-' ? red(`-${l}`) : green(`+${l}`));
    advance(e);
  }
  return out;
}

/* Three-way merge of one file (the diff3 algorithm): walk the lines of the
   common ancestor that both sides kept, and compare what changed in between. */
function merge3(base, ours, theirs, labelOurs, labelTheirs) {
  const matches = (a, b) => {
    const map = new Map();
    let i = 0;
    let j = 0;
    for (const [k] of diffOps(a, b)) {
      if (k === '=') map.set(i++, j++);
      else if (k === '-') i++;
      else j++;
    }
    return map;
  };
  const same = (a, b) => a.length === b.length && a.every((l, i) => l === b[i]);
  const mo = matches(base, ours);
  const mt = matches(base, theirs);
  const out = [];
  let conflict = false;
  let ib = 0;
  let io = 0;
  let it = 0;
  for (;;) {
    let k = ib;
    while (k < base.length && !(mo.has(k) && mt.has(k))) k++;
    const eo = k < base.length ? mo.get(k) : ours.length;
    const et = k < base.length ? mt.get(k) : theirs.length;
    const cb = base.slice(ib, k);
    const co = ours.slice(io, eo);
    const ct = theirs.slice(it, et);
    if (same(co, ct) || same(cb, ct)) out.push(...co);
    else if (same(cb, co)) out.push(...ct);
    else {
      conflict = true;
      out.push(`<<<<<<< ${labelOurs}`, ...co, '=======', ...ct, `>>>>>>> ${labelTheirs}`);
    }
    if (k >= base.length) break;
    out.push(base[k]);
    ib = k + 1;
    io = eo + 1;
    it = et + 1;
  }
  return { text: out.join('\n'), conflict };
}

const SEED = {
  'README.md': '# Project\n\nA small app for practising Git.',
  'app.js': "import { timeout } from './config.js';\n\nfunction start() {\n  console.log('starting');\n}\n\nstart();",
  'config.js': 'export const timeout = 30;\nexport const retries = 3;',
};

export class GitSim {
  constructor({ onEvent = () => {}, onChange = () => {} } = {}) {
    this.onEvent = onEvent;
    this.onChange = onChange;
    this.history = [];
    this.reset('project');
  }

  /* ----- setups ----- */

  reset(setup = 'project') {
    this.lines = [];
    this.files = {};
    this.repo = null;
    this.rng = 0x9e3779b9;
    this.dir = setup === 'empty' ? 'git-playground' : 'project';
    if (setup !== 'empty') this.seedProject(setup);
    this.onChange();
  }

  seedProject(setup) {
    this.repo = this.newRepo();
    const r = this.repo;
    const step = (changes, msg, opts) => {
      Object.assign(this.files, changes);
      r.index = { ...this.files };
      const id = this.mkCommit({ ...this.files }, [this.headId()].filter(Boolean), msg, opts);
      this.moveHead(id);
      return id;
    };
    const jump = (branch) => {
      r.head = { branch };
      this.files = { ...this.tree(this.headId()) };
      r.index = { ...this.files };
    };
    step({ 'README.md': SEED['README.md'] }, 'Add README');
    step({ 'app.js': SEED['app.js'] }, 'Add app skeleton');
    const start = step({ 'config.js': SEED['config.js'] }, 'Add config');
    r.origin = { url: REMOTE_URL, branches: { main: start } };
    r.rtrack = { main: start };
    r.upstream = { main: 'origin/main' };

    if (setup === 'conflict') {
      r.branches.feature = start;
      jump('feature');
      step({ 'config.js': 'export const timeout = 60;\nexport const retries = 3;' }, 'Raise timeout to 60');
      jump('main');
      step({ 'config.js': 'export const timeout = 10;\nexport const retries = 3;' }, 'Lower timeout to 10');
    } else if (setup === 'diverged') {
      r.branches.feature = start;
      jump('feature');
      step({ 'search.js': 'export function search(items, text) {\n  return items.filter((item) => item.includes(text));\n}' }, 'Add search function');
      step({ 'app.js': SEED['app.js'].replace("config.js';", "config.js';\nimport { search } from './search.js';") }, 'Import search in app');
      jump('main');
      step({ 'README.md': `${SEED['README.md']}\n\nRun it with: node app.js` }, 'Document how to run the app');
    } else if (setup === 'remote') {
      const tree = { ...this.tree(start), 'CONTRIBUTING.md': '# Contributing\n\nOpen a pull request against main.' };
      r.origin.branches.main = this.mkCommit(tree, [start], 'Add contributing guide', { author: 'Sam <sam@example.com>', local: false });
    }
    r.reflog = [];
    r.prev = null;
  }

  newRepo() {
    return {
      commits: {},
      seq: 0,
      have: new Set(),
      branches: {},
      tags: {},
      head: { branch: 'main' },
      index: {},
      origin: null,
      rtrack: {},
      upstream: {},
      stash: [],
      reflog: [],
      op: null,
      conflicts: {},
      prev: null,
      config: { 'user.name': 'You', 'user.email': 'you@example.com' },
    };
  }

  /* ----- object store ----- */

  hash() {
    let h = '';
    while (h.length < 40) {
      this.rng ^= this.rng << 13;
      this.rng ^= this.rng >>> 17;
      this.rng ^= this.rng << 5;
      this.rng >>>= 0;
      h += this.rng.toString(16).padStart(8, '0');
    }
    return h;
  }

  mkCommit(tree, parents, msg, { author, local = true } = {}) {
    const r = this.repo;
    const id = this.hash();
    const seq = ++r.seq;
    r.commits[id] = {
      id,
      seq,
      tree,
      parents,
      msg,
      author: author || `${r.config['user.name']} <${r.config['user.email']}>`,
      date: new Date(Date.UTC(2026, 11, 14, 9, 0, 0) + seq * 47 * 60000),
    };
    if (local) r.have.add(id);
    return id;
  }

  short(id) {
    return id.slice(0, 7);
  }

  tree(id) {
    return id ? this.repo.commits[id].tree : {};
  }

  headId() {
    const { head, branches } = this.repo;
    return head.branch ? branches[head.branch] || null : head.id;
  }

  moveHead(id, note) {
    const r = this.repo;
    if (r.head.branch) r.branches[r.head.branch] = id;
    else r.head.id = id;
    if (note) r.reflog.unshift({ id, msg: note });
  }

  ancestors(id) {
    const seen = new Set();
    const todo = id ? [id] : [];
    while (todo.length) {
      const c = todo.pop();
      if (seen.has(c)) continue;
      seen.add(c);
      todo.push(...this.repo.commits[c].parents);
    }
    return seen;
  }

  isAncestor(a, b) {
    return this.ancestors(b).has(a);
  }

  mergeBase(a, b) {
    const mine = this.ancestors(a);
    const shared = [...this.ancestors(b)].filter((c) => mine.has(c));
    shared.sort((x, y) => this.repo.commits[y].seq - this.repo.commits[x].seq);
    return shared[0] || null;
  }

  aheadBehind(a, b) {
    const sa = this.ancestors(a);
    const sb = this.ancestors(b);
    return [[...sa].filter((c) => !sb.has(c)).length, [...sb].filter((c) => !sa.has(c)).length];
  }

  resolve(rev) {
    const r = this.repo;
    const m = /^(.*?)((?:~\d*|\^\d*)*)$/.exec(rev);
    const name = m[1];
    let id = null;
    const at = /^(?:HEAD)?@\{(\d+)\}$/.exec(name);
    if (name === 'HEAD' || name === '@') id = this.headId();
    else if (at) id = r.reflog[+at[1]] ? r.reflog[+at[1]].id : null;
    else if (r.branches[name]) id = r.branches[name];
    else if (name.startsWith('origin/') && r.rtrack[name.slice(7)]) id = r.rtrack[name.slice(7)];
    else if (r.tags[name]) id = r.tags[name];
    else if (/^[0-9a-f]{4,40}$/.test(name)) {
      const hits = [...r.have].filter((c) => c.startsWith(name));
      if (hits.length === 1) id = hits[0];
    }
    for (const step of m[2].match(/[~^]\d*/g) || []) {
      if (!id) return null;
      const n = step.length > 1 ? +step.slice(1) : 1;
      if (step[0] === '~') for (let i = 0; i < n && id; i++) id = r.commits[id].parents[0] || null;
      else if (n > 0) id = r.commits[id].parents[n - 1] || null;
    }
    return id;
  }

  /* ----- working directory, index, status ----- */

  ignored(path) {
    const base = path.split('/').pop();
    return toLines(this.files['.gitignore']).some((raw) => {
      const p = raw.trim();
      if (!p || p.startsWith('#')) return false;
      if (p.endsWith('/')) return path.startsWith(p) || path.includes(`/${p}`);
      if (p.includes('*')) return new RegExp(`^${p.replace(/[.+^$()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`).test(base);
      return path === p || base === p || path.startsWith(`${p}/`);
    });
  }

  status() {
    const r = this.repo;
    const head = this.tree(this.headId());
    const staged = [];
    const unstaged = [];
    for (const p of union(r.index, head)) {
      if (r.conflicts[p]) continue;
      if (!(p in head)) staged.push({ path: p, kind: 'new file' });
      else if (!(p in r.index)) staged.push({ path: p, kind: 'deleted' });
      else if (head[p] !== r.index[p]) staged.push({ path: p, kind: 'modified' });
    }
    for (const p of Object.keys(r.index).sort()) {
      if (r.conflicts[p]) continue;
      if (!(p in this.files)) unstaged.push({ path: p, kind: 'deleted' });
      else if (this.files[p] !== r.index[p]) unstaged.push({ path: p, kind: 'modified' });
    }
    const untracked = Object.keys(this.files)
      .filter((p) => !(p in r.index) && !r.conflicts[p] && !this.ignored(p))
      .sort();
    return { staged, unstaged, untracked, unmerged: Object.keys(r.conflicts).sort() };
  }

  isClean() {
    const s = this.status();
    return !s.staged.length && !s.unstaged.length && !s.unmerged.length;
  }

  /* Write the difference between two trees into the index and the files,
     leaving everything else (including unrelated local edits) alone. */
  applyChange(from, toIndex, toWork = toIndex) {
    const r = this.repo;
    for (const p of union(from, toIndex, toWork)) {
      if (from[p] !== toWork[p]) {
        if (toWork[p] === undefined) delete this.files[p];
        else this.files[p] = toWork[p];
      }
      if (from[p] !== toIndex[p]) {
        if (toIndex[p] === undefined) delete r.index[p];
        else r.index[p] = toIndex[p];
      }
    }
  }

  /* Local edits that moving from one tree to another would destroy. */
  blockers(from, to) {
    const r = this.repo;
    return union(from, to).filter((p) => {
      if (from[p] === to[p]) return false;
      if (p in r.index || p in from) return this.files[p] !== r.index[p] || r.index[p] !== from[p];
      return this.files[p] !== undefined && this.files[p] !== to[p];
    });
  }

  refuse(paths, verb, advice) {
    this.out(`error: Your local changes to the following files would be overwritten by ${verb}:`);
    for (const p of paths) this.out(`\t${p}`);
    this.out(`Please commit your changes or stash them before you ${advice}.`, 'Aborting');
    return false;
  }

  hardReset(id) {
    const r = this.repo;
    for (const p of union(r.index, this.tree(this.headId()), r.conflicts)) delete this.files[p];
    Object.assign(this.files, this.tree(id));
    r.index = { ...this.tree(id) };
    r.conflicts = {};
  }

  mergeTrees(base, ours, theirs, labelOurs, labelTheirs) {
    const tree = {};
    const work = {};
    const conflicts = {};
    const merged = [];
    for (const p of union(base, ours, theirs)) {
      const b = base[p];
      const o = ours[p];
      const t = theirs[p];
      let result;
      if (o === t || b === t) result = o;
      else if (b === o) result = t;
      else if (o === undefined || t === undefined) {
        conflicts[p] = { ours: o, theirs: t, kind: 'modify/delete' };
        result = o ?? t;
      } else {
        const m = merge3(toLines(b), toLines(o), toLines(t), labelOurs, labelTheirs);
        merged.push(p);
        if (m.conflict) {
          conflicts[p] = { ours: o, theirs: t, kind: 'content' };
          tree[p] = o;
          work[p] = m.text;
          continue;
        }
        result = m.text;
      }
      if (result !== undefined) {
        tree[p] = result;
        work[p] = result;
      }
    }
    return { tree, work, conflicts, merged };
  }

  reportConflicts(m) {
    for (const p of m.merged) this.out(`Auto-merging ${p}`);
    for (const [p, c] of Object.entries(m.conflicts)) {
      if (c.kind === 'content') this.out(`CONFLICT (content): Merge conflict in ${p}`);
      else this.out(`CONFLICT (modify/delete): ${p} deleted on one side and modified on the other.`);
    }
  }

  statLines(from, to) {
    const rows = [];
    let ins = 0;
    let del = 0;
    const created = [];
    for (const p of union(from, to)) {
      if (from[p] === to[p]) continue;
      const [i, d] = countChanges(from[p], to[p]);
      ins += i;
      del += d;
      rows.push([p, i, d]);
      if (from[p] === undefined) created.push(` create mode 100644 ${p}`);
      if (to[p] === undefined) created.push(` delete mode 100644 ${p}`);
    }
    const width = Math.max(0, ...rows.map((x) => x[0].length));
    const out = rows.map(([p, i, d]) => ` ${p.padEnd(width)} | ${String(i + d).padStart(2)} ${green('+'.repeat(Math.min(i, 30)))}${red('-'.repeat(Math.min(d, 30)))}`);
    let summary = ` ${plural(rows.length, 'file')} changed`;
    if (ins) summary += `, ${plural(ins, 'insertion')}(+)`;
    if (del) summary += `, ${plural(del, 'deletion')}(-)`;
    return { rows: out, summary, created };
  }

  /* ----- output ----- */

  out(...lines) {
    for (const l of lines) this.lines.push(...String(l).split('\n'));
    if (this.lines.length > MAX_LINES) this.lines.splice(0, this.lines.length - MAX_LINES);
  }

  fail(...lines) {
    this.out(...lines);
    return false;
  }

  emit(type, data = {}) {
    this.onEvent({ type, ...data });
  }

  where() {
    const r = this.repo;
    if (!r) return '';
    let name = r.head.branch || this.short(r.head.id);
    if (r.op && r.op.kind === 'rebase') name = `${r.op.branch}|REBASE`;
    else if (r.op) name += `|${r.op.kind === 'merge' ? 'MERGING' : r.op.kind.toUpperCase()}`;
    return name;
  }

  prompt() {
    const w = this.where();
    return `you@lab:~/${this.dir}${w ? ` (${w})` : ''}$ `;
  }

  /* ----- the shell ----- */

  run(line) {
    this.lines.push(`p${this.prompt()}${line}`);
    if (line.trim()) this.history.push(line);
    const tokens = tokenize(line);
    let cmd = [];
    let ok = true;
    const flush = (sep) => {
      if (cmd.length && (ok || sep !== '&&')) ok = this.exec(cmd);
      cmd = [];
    };
    let pending = ';';
    for (const t of tokens) {
      if (t.op === '&&' || t.op === ';') {
        flush(pending);
        pending = t.op;
      } else cmd.push(t);
    }
    flush(pending);
    this.onChange();
  }

  exec(tokens) {
    const redirect = tokens.findIndex((t) => t.op);
    let target = null;
    let mode = null;
    let argv = tokens.map((t) => t.v);
    if (redirect >= 0) {
      mode = tokens[redirect].op;
      target = tokens[redirect + 1] ? tokens[redirect + 1].v : null;
      argv = tokens.slice(0, redirect).map((t) => t.v);
      if (!target) return this.fail('bash: syntax error near unexpected token `newline\'');
    }
    const [name, ...args] = argv;
    if (!name) return true;
    const clean = (p) => p.replace(/^\.\//, '').replace(/\/$/, '');
    let ok = true;

    if (name === 'git') ok = this.git(args);
    else if (name === 'echo') {
      const text = args.join(' ');
      if (target) {
        const path = clean(target);
        this.files[path] = mode === '>>' && this.files[path] ? `${this.files[path]}\n${text}` : text;
      } else this.out(text);
    } else if (name === 'cat') {
      for (const a of args) {
        const p = clean(a);
        if (p in this.files) this.out(...(this.files[p] === '' ? [] : [this.files[p]]));
        else ok = this.fail(`cat: ${a}: No such file or directory`);
      }
    } else if (name === 'ls') {
      const all = args.some((a) => /^-\w*a/.test(a));
      const names = new Set(Object.keys(this.files).map((p) => (p.includes('/') ? `${p.split('/')[0]}/` : p)));
      if (this.repo) names.add('.git/');
      const shown = [...names].filter((n) => all || !n.startsWith('.')).sort();
      if (shown.length) this.out(shown.map((n) => (n.endsWith('/') ? cyan(n) : n)).join('  '));
    } else if (name === 'touch') {
      for (const a of args) this.files[clean(a)] = this.files[clean(a)] ?? '';
    } else if (name === 'rm') {
      for (const a of args.filter((x) => !x.startsWith('-'))) {
        const p = clean(a);
        const hits = Object.keys(this.files).filter((f) => f === p || f.startsWith(`${p}/`));
        if (!hits.length) ok = this.fail(`rm: cannot remove '${a}': No such file or directory`);
        for (const f of hits) delete this.files[f];
      }
    } else if (name === 'mv' || name === 'cp') {
      const [a, b] = args.map(clean);
      if (!(a in this.files) || !b) ok = this.fail(`${name}: cannot stat '${args[0] || ''}': No such file or directory`);
      else {
        this.files[b] = this.files[a];
        if (name === 'mv') delete this.files[a];
      }
    } else if (name === 'pwd') this.out(`/home/you/${this.dir}`);
    else if (name === 'mkdir') this.out(dim('(folders appear on their own here: write a file such as docs/notes.txt)'));
    else if (name === 'cd') this.out(dim(`(the lab stays in ~/${this.dir})`));
    else if (name === 'clear') this.lines = [];
    else if (name === 'help') this.help();
    else if (['nano', 'vim', 'vi', 'code', 'emacs', 'open'].includes(name)) {
      this.out('The lab has no text editor. Write a file from the prompt instead:', '  echo "some text" > file.txt     replace the contents', '  echo "one more line" >> file.txt  add a line at the end');
    } else ok = this.fail(`bash: ${name}: command not found`, dim('Type help to see what the lab understands.'));

    this.emit('shell', { cmd: name, args, ok });
    return ok;
  }

  help() {
    this.out(
      bold('Files'),
      '  ls, cat <file>, touch <file>, rm <file>, mv, cp',
      '  echo "text" > file      write a file',
      '  echo "text" >> file     add a line to a file',
      bold('Git'),
      '  init, status, add, commit, diff, log, show',
      '  branch, switch, checkout, merge, rebase, cherry-pick, tag',
      '  restore, reset, revert, reflog, stash, clean, rm',
      '  remote, fetch, pull, push, config',
      bold('Keys'),
      '  Up/Down  earlier commands     Tab  complete a name     Ctrl+L  clear',
      dim('It is a simulation: there is no editor, so commit with -m "message".'),
    );
  }

  complete(line) {
    const m = /^(.*?)(\S*)$/.exec(line);
    const [, before, word] = m;
    const words = before.trim().split(/\s+/).filter(Boolean);
    let pool;
    if (!words.length) pool = ['git', 'ls', 'cat', 'echo', 'touch', 'rm', 'clear', 'help'];
    else if (words[0] === 'git' && words.length === 1) pool = SUBCOMMANDS;
    else {
      pool = Object.keys(this.files);
      if (words[0] === 'git' && this.repo) {
        const r = this.repo;
        pool = [...Object.keys(r.branches), ...Object.keys(r.rtrack).map((b) => `origin/${b}`), ...Object.keys(r.tags), 'origin', 'HEAD', ...pool, ...Object.keys(r.index)];
      }
    }
    const hits = [...new Set(pool)].filter((c) => c.startsWith(word)).sort();
    if (!hits.length) return { line, options: [] };
    if (hits.length === 1) return { line: `${before}${hits[0]} `, options: [] };
    let common = hits[0];
    for (const h of hits) while (!h.startsWith(common)) common = common.slice(0, -1);
    return { line: before + common, options: common === word ? hits : [] };
  }

  /* ----- git ----- */

  git(args) {
    const [sub, ...rest] = args;
    const done = (ok) => {
      this.emit('git', { sub, args: rest, ok });
      return ok;
    };
    if (!sub || sub === 'help' || sub === '--help') {
      this.help();
      return done(true);
    }
    if (sub === '--version' || sub === 'version') {
      this.out('git version 2.52.0 (simulated)');
      return done(true);
    }
    if (sub === 'init') {
      const path = `/home/you/${this.dir}/.git/`;
      if (this.repo) this.out(`Reinitialized existing Git repository in ${path}`);
      else {
        this.repo = this.newRepo();
        this.out(`Initialized empty Git repository in ${path}`);
      }
      return done(true);
    }
    if (sub === 'clone') return done(this.fail('The lab already gives you a folder to work in, so there is nothing to clone.', 'Try git status, or git init in the first exercise.'));
    if (!this.repo) return done(this.fail('fatal: not a git repository (or any of the parent directories): .git'));
    if (UNSUPPORTED.includes(sub)) return done(this.fail(`git ${sub} is a real command, but this lab does not simulate it.`));
    const name = `git_${sub.replace(/-/g, '_')}`;
    if (typeof this[name] !== 'function') return done(this.fail(`git: '${sub}' is not a git command. See 'git --help'.`));
    return done(this[name](rest) !== false);
  }

  /* Paths named on the command line, matched against the files Git could mean. */
  expand(specs, known) {
    const found = new Set();
    for (const raw of specs) {
      const s = raw.replace(/^\.\//, '').replace(/\/$/, '');
      const hits = s === '.' || s === '' ? known : known.filter((p) => p === s || p.startsWith(`${s}/`));
      if (!hits.length) return this.fail(`error: pathspec '${raw}' did not match any file(s) known to git`) || null;
      for (const h of hits) found.add(h);
    }
    return [...found];
  }

  upstreamOf(branch) {
    const r = this.repo;
    const up = r.upstream[branch];
    if (!up) return null;
    return { name: up, tip: r.rtrack[up.slice(7)] || null };
  }

  trackingLines(branch) {
    const up = this.upstreamOf(branch);
    const mine = this.repo.branches[branch];
    if (!up || !mine) return [];
    if (!up.tip) return [`Your branch is based on '${up.name}', but the upstream is gone.`];
    const [ahead, behind] = this.aheadBehind(mine, up.tip);
    if (!ahead && !behind) return [`Your branch is up to date with '${up.name}'.`];
    if (!behind) return [`Your branch is ahead of '${up.name}' by ${plural(ahead, 'commit')}.`, '  (use "git push" to publish your local commits)'];
    if (!ahead) return [`Your branch is behind '${up.name}' by ${plural(behind, 'commit')}, and can be fast-forwarded.`, '  (use "git pull" to update your local branch)'];
    return [`Your branch and '${up.name}' have diverged,`, `and have ${ahead} and ${behind} different commits each, respectively.`, '  (use "git pull" if you want to integrate the remote branch with yours)'];
  }

  git_status(args) {
    const r = this.repo;
    const s = this.status();
    const head = this.headId();
    if (args.some((a) => /^-\w*s/.test(a) || a === '--short')) {
      if (args.some((a) => /^-\w*b/.test(a))) {
        const up = r.head.branch && this.upstreamOf(r.head.branch);
        let line = `## ${r.head.branch || 'HEAD (no branch)'}`;
        if (up && up.tip && head) {
          const [a, b] = this.aheadBehind(head, up.tip);
          const bits = [a && `ahead ${a}`, b && `behind ${b}`].filter(Boolean);
          line += `...${up.name}${bits.length ? ` [${bits.join(', ')}]` : ''}`;
        }
        this.out(line);
      }
      const letter = { 'new file': 'A', modified: 'M', deleted: 'D' };
      for (const p of union(r.index, this.tree(head), r.conflicts)) {
        if (r.conflicts[p]) {
          this.out(`${red('UU')} ${p}`);
          continue;
        }
        const x = s.staged.find((f) => f.path === p);
        const y = s.unstaged.find((f) => f.path === p);
        if (x || y) this.out(`${green(x ? letter[x.kind] : ' ')}${red(y ? letter[y.kind] : ' ')} ${p}`);
      }
      for (const p of s.untracked) this.out(`${red('??')} ${p}`);
      return true;
    }

    if (r.op && r.op.kind === 'rebase') this.out(`${red('rebase in progress;')} onto ${this.short(r.op.onto)}`, `You are currently rebasing branch '${r.op.branch}' on '${this.short(r.op.onto)}'.`);
    else if (r.head.branch) this.out(`On branch ${r.head.branch}`, ...this.trackingLines(r.head.branch));
    else this.out(`${red('HEAD detached at')} ${this.short(r.head.id)}`);

    if (r.op) {
      const kind = r.op.kind;
      if (kind === 'merge') this.out('');
      if (s.unmerged.length) {
        if (kind === 'merge') this.out('You have unmerged paths.', '  (fix conflicts and run "git commit")', '  (use "git merge --abort" to abort the merge)');
        else this.out(`  (fix conflicts and then run "git ${kind} --continue")`, `  (use "git ${kind} --abort" to go back to where you started)`);
      } else if (kind === 'merge') this.out('All conflicts fixed but you are still merging.', '  (use "git commit" to conclude merge)');
      else this.out(`  (all conflicts fixed: run "git ${kind} --continue")`);
    }
    if (!head) this.out('', 'No commits yet');

    if (s.staged.length) {
      this.out('', 'Changes to be committed:', head ? '  (use "git restore --staged <file>..." to unstage)' : '  (use "git rm --cached <file>..." to unstage)');
      for (const f of s.staged) this.out(`\t${green(`${`${f.kind}:`.padEnd(12)}${f.path}`)}`);
    }
    if (s.unmerged.length) {
      this.out('', 'Unmerged paths:', '  (use "git add <file>..." to mark resolution)');
      for (const p of s.unmerged) this.out(`\t${red(`${r.conflicts[p].kind === 'content' ? 'both modified:   ' : 'deleted by one:  '}${p}`)}`);
    }
    if (s.unstaged.length) {
      this.out('', 'Changes not staged for commit:', '  (use "git add <file>..." to update what will be committed)', '  (use "git restore <file>..." to discard changes in working directory)');
      for (const f of s.unstaged) this.out(`\t${red(`${`${f.kind}:`.padEnd(12)}${f.path}`)}`);
    }
    if (s.untracked.length) {
      this.out('', 'Untracked files:', '  (use "git add <file>..." to include in what will be committed)');
      for (const p of s.untracked) this.out(`\t${red(p)}`);
    }
    if (!s.staged.length && !s.unmerged.length) {
      this.out('');
      if (s.unstaged.length) this.out('no changes added to commit (use "git add" and/or "git commit -a")');
      else if (s.untracked.length) this.out('nothing added to commit but untracked files present (use "git add" to track)');
      else if (!head) this.out('nothing to commit (create/copy files and use "git add" to track)');
      else this.out('nothing to commit, working tree clean');
    }
    return true;
  }

  git_add(args) {
    const r = this.repo;
    if (args.some((a) => a === '-p' || a === '--patch' || a === '-i')) return this.fail('The lab does not simulate interactive staging. Stage whole files here.');
    const all = args.some((a) => a === '-A' || a === '--all');
    const tracked = args.some((a) => a === '-u' || a === '--update');
    const specs = args.filter((a) => !a.startsWith('-'));
    if (!specs.length && !all && !tracked) return this.fail('Nothing specified, nothing added.', "hint: Maybe you wanted to say 'git add .'?");
    const known = [...new Set([...Object.keys(this.files).filter((p) => p in r.index || !this.ignored(p)), ...Object.keys(r.index)])];
    const picked = specs.length ? [] : known;
    for (const raw of specs) {
      const s = raw.replace(/^\.\//, '').replace(/\/$/, '');
      const hits = s === '.' ? known : known.filter((p) => p === s || p.startsWith(`${s}/`));
      if (!hits.length && s !== '.') return this.fail(`fatal: pathspec '${raw}' did not match any files`);
      picked.push(...hits);
    }
    for (const p of picked) {
      if (tracked && !(p in r.index)) continue;
      if (p in this.files) r.index[p] = this.files[p];
      else delete r.index[p];
      delete r.conflicts[p];
    }
    return true;
  }

  git_rm(args) {
    const r = this.repo;
    const cached = args.includes('--cached');
    const paths = this.expand(args.filter((a) => !a.startsWith('-')), Object.keys(r.index));
    if (!paths) return false;
    if (!paths.length) return this.fail('usage: git rm [--cached] <file>...');
    for (const p of paths) {
      delete r.index[p];
      if (!cached) delete this.files[p];
      this.out(`rm '${p}'`);
    }
    return true;
  }

  git_commit(args) {
    const r = this.repo;
    let msg = null;
    let all = false;
    let amend = false;
    let allowEmpty = false;
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === '--amend') amend = true;
      else if (a === '--allow-empty') allowEmpty = true;
      else if (a === '--no-edit') continue;
      else if (a.startsWith('--message=')) msg = a.slice(10);
      else if (a === '--message' || a === '--all') {
        if (a === '--all') all = true;
        else msg = args[++i] ?? '';
      } else if (/^-[am]+$/.test(a)) {
        if (a.includes('a')) all = true;
        if (a.includes('m')) msg = msg === null ? args[++i] ?? '' : `${msg}\n\n${args[++i] ?? ''}`;
      }
    }
    if (r.op && r.op.kind === 'rebase') return this.fail('A rebase is in progress. Finish it with: git rebase --continue');
    if (Object.keys(r.conflicts).length) {
      this.out('error: Committing is not possible because you have unmerged files.', "hint: Fix them up in the work tree, and then use 'git add <file>'", 'hint: as appropriate to mark resolution and make a commit.');
      return this.fail('fatal: Exiting because of an unresolved conflict.');
    }
    if (all) {
      for (const p of Object.keys(r.index)) {
        if (p in this.files) r.index[p] = this.files[p];
        else delete r.index[p];
      }
    }
    const head = this.headId();
    const old = head ? r.commits[head] : null;
    if (amend && !old) return this.fail('fatal: You have nothing to amend.');
    if (msg === null) {
      if (amend) msg = old.msg;
      else if (r.op) msg = r.op.msg;
      else return this.fail('The lab has no text editor, so give the message on the command line:', '  git commit -m "Describe the change"');
    }
    if (!msg.trim()) return this.fail('Aborting commit due to empty commit message.');
    const parents = amend ? old.parents : r.op && r.op.kind === 'merge' ? [head, r.op.theirs] : [head].filter(Boolean);
    const before = this.tree(parents[0]);
    const changed = union(before, r.index).some((p) => before[p] !== r.index[p]);
    if (!changed && !allowEmpty && !amend && !(r.op && r.op.kind === 'merge')) {
      this.git_status([]);
      return false;
    }
    const author = amend ? old.author : r.op && r.op.author;
    const id = this.mkCommit({ ...r.index }, parents, msg, { author });
    const kind = amend ? ' (amend)' : !parents.length ? ' (initial)' : parents.length > 1 ? ' (merge)' : r.op ? ` (${r.op.kind})` : '';
    this.moveHead(id, `commit${kind}: ${subject(msg)}`);
    const label = r.head.branch || 'detached HEAD';
    this.out(`[${label}${parents.length ? '' : ' (root-commit)'} ${this.short(id)}] ${subject(msg)}`);
    const stat = this.statLines(before, r.index);
    if (changed) this.out(stat.summary, ...stat.created);
    const was = r.op;
    r.op = null;
    this.emit(amend ? 'amend' : 'commit', { id, merge: !!(was && was.kind === 'merge') });
    return true;
  }

  /* ----- history ----- */

  decoration(id) {
    const r = this.repo;
    const bits = [];
    if (this.headId() === id) bits.push(r.head.branch ? `${cyan(bold('HEAD -> '))}${green(r.head.branch)}` : cyan(bold('HEAD')));
    for (const [t, c] of Object.entries(r.tags)) if (c === id) bits.push(yellow(`tag: ${t}`));
    for (const [b, c] of Object.entries(r.branches)) if (c === id && b !== r.head.branch) bits.push(green(b));
    for (const [b, c] of Object.entries(r.rtrack)) if (c === id) bits.push(red(`origin/${b}`));
    return bits.length ? ` ${yellow('(')}${bits.join(yellow(', '))}${yellow(')')}` : '';
  }

  dateText(d) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const two = (n) => String(n).padStart(2, '0');
    return `${days[d.getUTCDay()]} ${months[d.getUTCMonth()]} ${d.getUTCDate()} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:00 ${d.getUTCFullYear()} +0000`;
  }

  entry(id) {
    const c = this.repo.commits[id];
    const out = [`${yellow(`commit ${id}`)}${this.decoration(id)}`];
    if (c.parents.length > 1) out.push(`Merge: ${c.parents.map((p) => this.short(p)).join(' ')}`);
    out.push(`Author: ${c.author}`, `Date:   ${this.dateText(c.date)}`, '', ...c.msg.split('\n').map((l) => `    ${l}`));
    return out;
  }

  git_log(args) {
    const r = this.repo;
    let oneline = false;
    let graph = false;
    let all = false;
    let limit = Infinity;
    const revs = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === '--oneline') oneline = true;
      else if (a === '--graph') graph = true;
      else if (a === '--all') all = true;
      else if (/^-\d+$/.test(a)) limit = +a.slice(1);
      else if (a === '-n') limit = +args[++i];
      else if (/^-n\d+$/.test(a)) limit = +a.slice(2);
      else if (a.startsWith('--max-count=')) limit = +a.slice(12);
      else if (!a.startsWith('-')) revs.push(a);
    }
    const include = new Set();
    const exclude = new Set();
    const addRev = (rev, set) => {
      const id = this.resolve(rev);
      if (!id) return this.fail(`fatal: ambiguous argument '${rev}': unknown revision or path not in the working tree.`);
      for (const c of this.ancestors(id)) set.add(c);
      return true;
    };
    for (const rev of revs) {
      const range = /^(.*?)\.\.(.*)$/.exec(rev);
      if (range) {
        if (!addRev(range[1] || 'HEAD', exclude) || !addRev(range[2] || 'HEAD', include)) return false;
      } else if (!addRev(rev, include)) return false;
    }
    if (all) for (const id of [this.headId(), ...Object.values(r.branches), ...Object.values(r.rtrack), ...Object.values(r.tags)]) if (id) for (const c of this.ancestors(id)) include.add(c);
    if (!revs.length && !all) {
      if (!this.headId()) return this.fail(`fatal: your current branch '${r.head.branch}' does not have any commits yet`);
      for (const c of this.ancestors(this.headId())) include.add(c);
    }
    const list = [...include]
      .filter((c) => !exclude.has(c))
      .sort((a, b) => r.commits[b].seq - r.commits[a].seq)
      .slice(0, limit);

    /* A simplified version of Git's ASCII graph: one column per open line of
       history, with a short connector where lines fork or join. */
    const lanes = [];
    const shown = new Set(list);
    list.forEach((id, n) => {
      let mark = '';
      let rest = '';
      const tail = [];
      if (graph) {
        let i = lanes.indexOf(id);
        if (i < 0) i = lanes.push(id) - 1;
        for (let j = lanes.length - 1; j > i; j--) {
          if (lanes[j] !== id) continue;
          this.out(`${'| '.repeat(j - 1)}|/`.padEnd(lanes.length * 2));
          lanes.splice(j, 1);
        }
        mark = lanes.map((_, k) => (k === i ? '* ' : '| ')).join('');
        const parents = r.commits[id].parents.filter((p) => shown.has(p));
        if (!parents.length) lanes.splice(i, 1);
        else {
          lanes[i] = parents[0];
          if (parents[1] && !lanes.includes(parents[1])) {
            lanes.splice(i + 1, 0, parents[1]);
            tail.push(`${'| '.repeat(i)}|\\`);
          }
        }
        rest = lanes.map(() => '| ').join('') || '  ';
      }
      if (oneline) this.out(`${mark}${yellow(this.short(id))}${this.decoration(id)} ${subject(r.commits[id].msg)}`);
      else {
        const lines = this.entry(id);
        this.out(mark + lines[0], ...lines.slice(1).map((l) => (rest + l).trimEnd()));
        if (n < list.length - 1 && !tail.length) this.out(rest.trimEnd());
      }
      this.out(...tail);
    });
    return true;
  }

  git_show(args) {
    const rev = args.find((a) => !a.startsWith('-')) || 'HEAD';
    const id = this.resolve(rev);
    if (!id) return this.fail(`fatal: ambiguous argument '${rev}': unknown revision or path not in the working tree.`);
    const c = this.repo.commits[id];
    this.out(...this.entry(id), '');
    const before = this.tree(c.parents[0]);
    for (const p of union(before, c.tree)) if (before[p] !== c.tree[p]) this.out(...unified(p, before[p], c.tree[p]));
    return true;
  }

  git_diff(args) {
    const r = this.repo;
    const staged = args.includes('--staged') || args.includes('--cached');
    const words = args.filter((a) => !a.startsWith('-'));
    const revs = [];
    const paths = [];
    for (const w of words) {
      const range = /^(.+?)\.{2,3}(.+)$/.exec(w);
      if (range && this.resolve(range[1]) && this.resolve(range[2])) revs.push(this.resolve(range[1]), this.resolve(range[2]));
      else if (!paths.length && this.resolve(w) && !(w in this.files)) revs.push(this.resolve(w));
      else paths.push(w.replace(/^\.\//, ''));
    }
    const tracked = Object.fromEntries(Object.keys(r.index).filter((p) => p in this.files).map((p) => [p, this.files[p]]));
    let a = r.index;
    let b = tracked;
    if (revs.length >= 2) [a, b] = [this.tree(revs[0]), this.tree(revs[1])];
    else if (staged) [a, b] = [this.tree(revs[0] || this.headId()), r.index];
    else if (revs.length === 1) a = this.tree(revs[0]);
    for (const p of union(a, b)) {
      if (a[p] === b[p]) continue;
      if (paths.length && !paths.some((s) => p === s || p.startsWith(`${s}/`))) continue;
      this.out(...unified(p, a[p], b[p]));
    }
    return true;
  }

  git_reflog() {
    const r = this.repo;
    r.reflog.forEach((e, i) => this.out(`${yellow(this.short(e.id))}${i === 0 ? this.decoration(e.id) : ''} HEAD@{${i}}: ${e.msg}`));
    this.emit('reflog');
    return true;
  }

  /* ----- branches ----- */

  git_branch(args) {
    const r = this.repo;
    const flags = args.filter((a) => a.startsWith('-'));
    const names = args.filter((a) => !a.startsWith('-'));
    const has = (...f) => flags.some((a) => f.includes(a));
    const head = this.headId();
    if (has('--show-current')) {
      if (r.head.branch) this.out(r.head.branch);
      return true;
    }
    const up = flags.find((a) => a.startsWith('--set-upstream-to=')) || (has('-u', '--set-upstream-to') ? `=${names.shift()}` : null);
    if (up) {
      const target = up.split('=')[1];
      const branch = names[0] || r.head.branch;
      if (!target.startsWith('origin/') || !r.rtrack[target.slice(7)]) return this.fail(`fatal: the requested upstream branch '${target}' does not exist`);
      r.upstream[branch] = target;
      this.out(`branch '${branch}' set up to track '${target}'.`);
      return true;
    }
    if (has('-d', '-D', '--delete')) {
      if (!names.length) return this.fail('fatal: branch name required');
      for (const n of names) {
        if (!r.branches[n]) return this.fail(`error: branch '${n}' not found`);
        if (r.head.branch === n || (r.op && r.op.branch === n)) return this.fail(`error: cannot delete branch '${n}' used by worktree at '/home/you/${this.dir}'`);
        const upstream = this.upstreamOf(n);
        const merged = this.isAncestor(r.branches[n], head) || (upstream && upstream.tip && this.isAncestor(r.branches[n], upstream.tip));
        if (!has('-D') && !merged) return this.fail(`error: the branch '${n}' is not fully merged`, `hint: If you are sure you want to delete it, run 'git branch -D ${n}'`);
        this.out(`Deleted branch ${n} (was ${this.short(r.branches[n])}).`);
        delete r.branches[n];
        delete r.upstream[n];
        this.emit('branch-delete', { name: n });
      }
      return true;
    }
    if (has('-m', '-M', '--move')) {
      const to = names.pop();
      const from = names[0] || r.head.branch;
      if (!to || !from) return this.fail('fatal: branch name required');
      if (r.branches[to]) return this.fail(`fatal: a branch named '${to}' already exists`);
      if (r.branches[from]) {
        r.branches[to] = r.branches[from];
        delete r.branches[from];
      } else if (r.head.branch !== from) return this.fail(`fatal: no branch named '${from}'`);
      if (r.upstream[from]) {
        r.upstream[to] = r.upstream[from];
        delete r.upstream[from];
      }
      if (r.head.branch === from) r.head.branch = to;
      return true;
    }
    if (names.length) {
      const [n, startRev] = names;
      if (r.branches[n]) return this.fail(`fatal: a branch named '${n}' already exists`);
      if (!/^[\w./-]+$/.test(n) || n.startsWith('-')) return this.fail(`fatal: '${n}' is not a valid branch name`);
      const start = this.resolve(startRev || 'HEAD');
      if (!start) return this.fail(`fatal: not a valid object name: '${startRev || r.head.branch}'`);
      r.branches[n] = start;
      return true;
    }
    const verbose = has('-v', '-vv');
    const width = Math.max(0, ...Object.keys(r.branches).map((b) => b.length));
    if (!r.head.branch && head) this.out(`* ${green(`(HEAD detached at ${this.short(head)})`)}`);
    if (!has('-r')) {
      for (const b of Object.keys(r.branches).sort()) {
        const cur = b === r.head.branch;
        const extra = verbose ? ` ${this.short(r.branches[b])} ${subject(r.commits[r.branches[b]].msg)}` : '';
        this.out(`${cur ? '* ' : '  '}${cur ? green(b.padEnd(verbose ? width : 0)) : b.padEnd(verbose ? width : 0)}${extra}`);
      }
    }
    if (has('-a', '-r')) for (const b of Object.keys(r.rtrack).sort()) this.out(`  ${red(`${has('-r') ? '' : 'remotes/'}origin/${b}`)}`);
    return true;
  }

  goTo(target, { created = false, verb = 'checkout' } = {}) {
    const r = this.repo;
    const from = this.headId();
    const to = target.branch ? r.branches[target.branch] || null : target.id;
    const stuck = this.blockers(this.tree(from), this.tree(to));
    if (stuck.length) return this.refuse(stuck, verb, 'switch branches');
    this.applyChange(this.tree(from), this.tree(to));
    const was = r.head.branch || this.short(r.head.id);
    r.prev = { ...r.head };
    r.head = target.branch ? { branch: target.branch } : { id: target.id };
    if (to) r.reflog.unshift({ id: to, msg: `checkout: moving from ${was} to ${target.branch || this.short(target.id)}` });
    if (target.branch) {
      this.out(created ? `Switched to a new branch '${target.branch}'` : `Switched to branch '${target.branch}'`);
      if (!created) this.out(...this.trackingLines(target.branch));
    }
    this.emit('switch', { branch: target.branch || null });
    return true;
  }

  createBranch(name, startRev, force) {
    const r = this.repo;
    if (!name) return this.fail('fatal: branch name required');
    if (!/^[\w./-]+$/.test(name)) return this.fail(`fatal: '${name}' is not a valid branch name`);
    if (r.branches[name] && !force) return this.fail(`fatal: a branch named '${name}' already exists`);
    if (!this.headId() && !startRev) {
      r.head = { branch: name };
      this.out(`Switched to a new branch '${name}'`);
      return true;
    }
    const start = this.resolve(startRev || 'HEAD');
    if (!start) return this.fail(`fatal: invalid reference: ${startRev}`);
    const stuck = this.blockers(this.tree(this.headId()), this.tree(start));
    if (stuck.length) return this.refuse(stuck, 'checkout', 'switch branches');
    r.branches[name] = start;
    if (startRev && startRev.startsWith('origin/') && r.rtrack[startRev.slice(7)]) r.upstream[name] = startRev;
    return this.goTo({ branch: name }, { created: true });
  }

  busy() {
    const r = this.repo;
    if (!r.op) return false;
    this.out(`fatal: a ${r.op.kind} is in progress.`, `hint: finish it, or run "git ${r.op.kind} --abort".`);
    return true;
  }

  git_switch(args) {
    const r = this.repo;
    if (this.busy()) return false;
    const flags = args.filter((a) => a.startsWith('-') && a !== '-');
    const names = args.filter((a) => !a.startsWith('-') || a === '-');
    if (flags.some((f) => ['-c', '-C', '--create'].includes(f))) return this.createBranch(names[0], names[1], flags.includes('-C'));
    let name = names[0];
    if (!name) return this.fail('fatal: missing branch or commit argument');
    if (name === '-') {
      if (!r.prev) return this.fail('fatal: invalid reference: @{-1}');
      if (!r.prev.branch) return this.detach(r.prev.id);
      name = r.prev.branch;
    }
    if (flags.includes('--detach') || flags.includes('-d')) {
      const id = this.resolve(name);
      return id ? this.detach(id) : this.fail(`fatal: invalid reference: ${name}`);
    }
    if (r.branches[name]) {
      if (r.head.branch === name) {
        this.out(`Already on '${name}'`, ...this.trackingLines(name));
        return true;
      }
      return this.goTo({ branch: name });
    }
    if (r.rtrack[name]) {
      const stuck = this.blockers(this.tree(this.headId()), this.tree(r.rtrack[name]));
      if (stuck.length) return this.refuse(stuck, 'checkout', 'switch branches');
      r.branches[name] = r.rtrack[name];
      r.upstream[name] = `origin/${name}`;
      this.out(`branch '${name}' set up to track 'origin/${name}'.`);
      return this.goTo({ branch: name }, { created: true });
    }
    if (this.resolve(name)) return this.fail(`fatal: a branch is expected, got commit '${name}'`, 'hint: If you want to detach HEAD at the commit, try again with the --detach option.');
    return this.fail(`fatal: invalid reference: ${name}`);
  }

  detach(id) {
    const ok = this.goTo({ id });
    if (!ok) return false;
    this.out(
      `Note: switching to '${this.short(id)}'.`,
      '',
      "You are in 'detached HEAD' state. You can look around, make experimental",
      'changes and commit them, and you can discard any commits you make in this',
      'state without impacting any branches by switching back to a branch.',
      '',
      `HEAD is now at ${this.short(id)} ${subject(this.repo.commits[id].msg)}`,
    );
    return true;
  }

  git_checkout(args) {
    const r = this.repo;
    const side = args.includes('--ours') ? 'ours' : args.includes('--theirs') ? 'theirs' : null;
    const dashes = args.indexOf('--');
    const words = args.filter((a) => !a.startsWith('-'));
    if (side) {
      for (const p of words) {
        const c = r.conflicts[p.replace(/^\.\//, '')];
        if (!c) return this.fail(`error: path '${p}' does not have ${side === 'ours' ? 'our' : 'their'} version`);
        if (c[side] === undefined) delete this.files[p];
        else this.files[p] = c[side];
      }
      this.out(`Updated ${plural(words.length, 'path')} from the index`);
      return true;
    }
    if (args.includes('-b') || args.includes('-B')) {
      if (this.busy()) return false;
      return this.createBranch(words[0], words[1], args.includes('-B'));
    }
    if (dashes >= 0) return this.git_restore(args.slice(dashes + 1));
    const name = words[0];
    if (!name) return this.fail('fatal: missing branch or commit argument');
    if (name === '-' || r.branches[name] || (r.rtrack[name] && !(name in r.index))) return this.git_switch([name]);
    if (words.every((w) => w === '.' || Object.keys(r.index).some((p) => p === w || p.startsWith(`${w}/`)))) return this.git_restore(words);
    const id = this.resolve(name);
    if (!id) return this.fail(`error: pathspec '${name}' did not match any file(s) known to git`);
    if (this.busy()) return false;
    return this.detach(id);
  }

  git_restore(args) {
    const r = this.repo;
    let staged = false;
    let worktree = false;
    let source = null;
    const specs = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === '--staged' || a === '-S') staged = true;
      else if (a === '--worktree' || a === '-W') worktree = true;
      else if (a === '-SW' || a === '-WS') staged = worktree = true;
      else if (a === '--source' || a === '-s') source = args[++i];
      else if (a.startsWith('--source=')) source = a.slice(9);
      else if (!a.startsWith('-')) specs.push(a);
    }
    if (!specs.length) return this.fail('fatal: you must specify path(s) to restore');
    if (!staged) worktree = true;
    const srcId = source ? this.resolve(source) : this.headId();
    if (source && !srcId) return this.fail(`fatal: could not resolve ${source}`);
    const from = staged || source ? this.tree(srcId) : r.index;
    const paths = this.expand(specs, union(from, r.index));
    if (!paths) return false;
    for (const p of paths) {
      if (staged) {
        if (from[p] === undefined) delete r.index[p];
        else r.index[p] = from[p];
      }
      if (worktree) {
        if (from[p] !== undefined) this.files[p] = from[p];
        else if (source) delete this.files[p];
      }
    }
    this.emit('restore', { staged, worktree });
    return true;
  }

  /* ----- combining history ----- */

  git_merge(args) {
    const r = this.repo;
    if (args.includes('--abort')) {
      if (!r.op || r.op.kind !== 'merge') return this.fail('fatal: There is no merge to abort (MERGE_HEAD missing).');
      this.hardReset(r.op.orig);
      r.op = null;
      return true;
    }
    if (args.includes('--continue')) return r.op && r.op.kind === 'merge' ? this.git_commit([]) : this.fail('fatal: There is no merge in progress (MERGE_HEAD missing).');
    if (this.busy()) return false;
    const name = args.find((a) => !a.startsWith('-'));
    if (!name) return this.fail('fatal: No commit specified and merge.defaultToUpstream not set.');
    const theirs = this.resolve(name);
    if (!theirs) return this.fail(`merge: ${name} - not something we can merge`);
    return this.mergeIn(theirs, name, { noff: args.includes('--no-ff'), ffOnly: args.includes('--ff-only') });
  }

  mergeIn(theirs, name, { noff = false, ffOnly = false } = {}) {
    const r = this.repo;
    const head = this.headId();
    if (!head) return this.fail('fatal: the current branch has no commits yet, so there is nothing to merge into.');
    if (this.isAncestor(theirs, head)) {
      this.out('Already up to date.');
      return true;
    }
    const ours = this.tree(head);
    if (this.isAncestor(head, theirs) && !noff) {
      const stuck = this.blockers(ours, this.tree(theirs));
      if (stuck.length) return this.refuse(stuck, 'merge', 'merge');
      const stat = this.statLines(ours, this.tree(theirs));
      this.applyChange(ours, this.tree(theirs));
      this.moveHead(theirs, `merge ${name}: Fast-forward`);
      this.out(`Updating ${this.short(head)}..${this.short(theirs)}`, 'Fast-forward', ...stat.rows, stat.summary, ...stat.created);
      this.emit('merge', { ff: true });
      return true;
    }
    if (ffOnly) return this.fail('fatal: Not possible to fast-forward, aborting.');
    const base = this.mergeBase(head, theirs);
    const m = this.mergeTrees(this.tree(base), ours, this.tree(theirs), 'HEAD', name);
    const touched = Object.fromEntries(union(ours, m.work).map((p) => [p, m.work[p]]));
    const stuck = this.blockers(ours, touched);
    if (stuck.length) return this.refuse(stuck, 'merge', 'merge');
    const kind = name.startsWith('origin/') ? 'remote-tracking branch' : r.branches[name] ? 'branch' : 'commit';
    const msg = `Merge ${kind} '${name}'${r.head.branch && r.head.branch !== 'main' ? ` into ${r.head.branch}` : ''}`;
    this.applyChange(ours, m.tree, m.work);
    if (Object.keys(m.conflicts).length) {
      r.conflicts = m.conflicts;
      r.op = { kind: 'merge', theirs, msg, orig: head };
      this.reportConflicts(m);
      this.out('Automatic merge failed; fix conflicts and then commit the result.');
      this.emit('conflict', { op: 'merge' });
      return false;
    }
    for (const p of m.merged) this.out(`Auto-merging ${p}`);
    const id = this.mkCommit({ ...m.tree }, [head, theirs], msg);
    this.moveHead(id, `merge ${name}: Merge made by the 'ort' strategy.`);
    const stat = this.statLines(ours, m.tree);
    this.out("Merge made by the 'ort' strategy.", ...stat.rows, stat.summary, ...stat.created);
    this.emit('merge', { ff: false });
    return true;
  }

  git_rebase(args) {
    const r = this.repo;
    if (args.includes('--abort')) {
      if (!r.op || r.op.kind !== 'rebase') return this.fail('fatal: no rebase in progress');
      this.hardReset(r.op.orig);
      r.head = { branch: r.op.branch };
      r.op = null;
      return true;
    }
    if (args.includes('--continue')) {
      if (!r.op || r.op.kind !== 'rebase') return this.fail('fatal: no rebase in progress');
      if (Object.keys(r.conflicts).length) return this.fail('error: you must edit all merge conflicts and then', 'mark them as resolved using git add');
      const c = r.commits[r.op.todo.shift()];
      const head = this.headId();
      if (union(this.tree(head), r.index).some((p) => this.tree(head)[p] !== r.index[p])) {
        const id = this.mkCommit({ ...r.index }, [head], c.msg, { author: c.author });
        r.head.id = id;
        this.out(`[detached HEAD ${this.short(id)}] ${subject(c.msg)}`);
      }
      return this.rebaseStep();
    }
    if (args.includes('-i') || args.includes('--interactive')) return this.fail('Interactive rebase needs a text editor, which the lab does not have.', 'Plain "git rebase <branch>" works here.');
    if (this.busy()) return false;
    const name = args.find((a) => !a.startsWith('-'));
    if (!name) return this.fail('fatal: please name the branch to rebase onto, for example: git rebase main');
    const onto = this.resolve(name);
    if (!onto) return this.fail(`fatal: invalid upstream '${name}'`);
    if (!r.head.branch) return this.fail('The lab only rebases branches. Switch to one first.');
    return this.rebaseOnto(onto);
  }

  rebaseOnto(onto) {
    const r = this.repo;
    const head = this.headId();
    const branch = r.head.branch;
    const s = this.status();
    if (s.unstaged.length) return this.fail('error: cannot rebase: You have unstaged changes.', 'error: Please commit or stash them.');
    if (s.staged.length) return this.fail('error: cannot rebase: Your index contains uncommitted changes.', 'error: Please commit or stash them.');
    if (this.isAncestor(onto, head)) {
      this.out(`Current branch ${branch} is up to date.`);
      return true;
    }
    const stuck = this.blockers(this.tree(head), this.tree(onto));
    if (stuck.length) return this.refuse(stuck, 'checkout', 'rebase');
    const base = this.ancestors(onto);
    const todo = [...this.ancestors(head)].filter((c) => !base.has(c) && r.commits[c].parents.length < 2).sort((a, b) => r.commits[a].seq - r.commits[b].seq);
    this.applyChange(this.tree(head), this.tree(onto));
    r.op = { kind: 'rebase', branch, orig: head, onto, todo };
    r.head = { id: onto };
    return this.rebaseStep();
  }

  rebaseStep() {
    const r = this.repo;
    const op = r.op;
    while (op.todo.length) {
      const c = r.commits[op.todo[0]];
      const head = this.headId();
      const ours = this.tree(head);
      const m = this.mergeTrees(this.tree(c.parents[0]), ours, c.tree, 'HEAD', `${this.short(c.id)} (${subject(c.msg)})`);
      this.applyChange(ours, m.tree, m.work);
      if (Object.keys(m.conflicts).length) {
        r.conflicts = m.conflicts;
        this.reportConflicts(m);
        this.out(
          `error: could not apply ${this.short(c.id)}... ${subject(c.msg)}`,
          'hint: Resolve all conflicts manually, mark them as resolved with',
          'hint: "git add <pathspec>", then run "git rebase --continue".',
          'hint: To abort and get back to the state before "git rebase", run "git rebase --abort".',
        );
        this.emit('conflict', { op: 'rebase' });
        return false;
      }
      op.todo.shift();
      if (union(ours, m.tree).some((p) => ours[p] !== m.tree[p])) r.head.id = this.mkCommit({ ...m.tree }, [head], c.msg, { author: c.author });
    }
    const tip = this.headId();
    r.branches[op.branch] = tip;
    r.head = { branch: op.branch };
    r.reflog.unshift({ id: tip, msg: `rebase (finish): returning to refs/heads/${op.branch}` });
    r.op = null;
    this.out(`Successfully rebased and updated refs/heads/${op.branch}.`);
    this.emit('rebase');
    return true;
  }

  /* cherry-pick and revert are the same three-way merge with the roles swapped */
  replay(kind, args) {
    const r = this.repo;
    if (args.includes('--abort')) {
      if (!r.op || r.op.kind !== kind) return this.fail(`error: no ${kind} in progress`);
      this.hardReset(r.op.orig);
      r.op = null;
      return true;
    }
    if (args.includes('--continue')) return r.op && r.op.kind === kind ? this.git_commit([]) : this.fail(`error: no ${kind} in progress`);
    if (this.busy()) return false;
    const rev = args.find((a) => !a.startsWith('-'));
    if (!rev) return this.fail(`usage: git ${kind} <commit>`);
    const id = this.resolve(rev);
    if (!id) return this.fail(`fatal: bad revision '${rev}'`);
    const c = r.commits[id];
    if (c.parents.length > 1) return this.fail(`error: commit ${this.short(id)} is a merge but no -m option was given.`);
    const head = this.headId();
    const ours = this.tree(head);
    const parent = this.tree(c.parents[0]);
    const pick = kind === 'cherry-pick';
    const m = pick ? this.mergeTrees(parent, ours, c.tree, 'HEAD', `${this.short(id)} (${subject(c.msg)})`) : this.mergeTrees(c.tree, ours, parent, 'HEAD', `parent of ${this.short(id)} (${subject(c.msg)})`);
    const touched = Object.fromEntries(union(ours, m.work).map((p) => [p, m.work[p]]));
    const stuck = this.blockers(ours, touched);
    if (stuck.length) return this.refuse(stuck, kind, kind);
    const msg = pick ? c.msg : `Revert "${subject(c.msg)}"\n\nThis reverts commit ${id}.`;
    this.applyChange(ours, m.tree, m.work);
    if (Object.keys(m.conflicts).length) {
      r.conflicts = m.conflicts;
      r.op = { kind, msg, orig: head, author: pick ? c.author : undefined };
      this.reportConflicts(m);
      this.out(`error: could not ${pick ? 'apply' : 'revert'} ${this.short(id)}... ${subject(c.msg)}`, `hint: After resolving the conflicts, mark them with "git add <pathspec>"`, `hint: and run "git ${kind} --continue", or "git ${kind} --abort" to give up.`);
      this.emit('conflict', { op: kind });
      return false;
    }
    if (!union(ours, m.tree).some((p) => ours[p] !== m.tree[p])) return this.fail(`The change is already present on this branch, so there is nothing to ${pick ? 'pick' : 'revert'}.`);
    const made = this.mkCommit({ ...m.tree }, [head], msg, { author: pick ? c.author : undefined });
    this.moveHead(made, `${kind}: ${subject(msg)}`);
    const stat = this.statLines(ours, m.tree);
    this.out(`[${r.head.branch || 'detached HEAD'} ${this.short(made)}] ${subject(msg)}`, stat.summary, ...stat.created);
    this.emit(kind, { id: made });
    return true;
  }

  git_cherry_pick(args) {
    return this.replay('cherry-pick', args);
  }

  git_revert(args) {
    return this.replay('revert', args);
  }

  /* ----- undo ----- */

  git_reset(args) {
    const r = this.repo;
    const mode = args.includes('--hard') ? 'hard' : args.includes('--soft') ? 'soft' : 'mixed';
    const words = args.filter((a) => !a.startsWith('-'));
    let rev = 'HEAD';
    if (words.length && this.resolve(words[0]) && !(words[0] in r.index)) rev = words.shift();
    const target = this.resolve(rev);
    const head = this.headId();
    const unstagedReport = () => {
      const left = this.status().unstaged;
      if (left.length) this.out('Unstaged changes after reset:', ...left.map((f) => `${f.kind === 'deleted' ? 'D' : 'M'}\t${f.path}`));
    };
    if (words.length) {
      const tree = this.tree(target);
      const paths = this.expand(words, union(r.index, tree));
      if (!paths) return false;
      for (const p of paths) {
        if (tree[p] === undefined) delete r.index[p];
        else r.index[p] = tree[p];
      }
      unstagedReport();
      this.emit('restore', { staged: true, worktree: false });
      return true;
    }
    if (!target && !head) {
      r.index = {};
      return true;
    }
    if (!target) return this.fail(`fatal: ambiguous argument '${rev}': unknown revision or path not in the working tree.`);
    if (r.op && r.op.kind === 'rebase') return this.fail('A rebase is in progress. Use git rebase --abort to leave it.');
    if (mode === 'hard') this.hardReset(target);
    else if (mode === 'mixed') {
      r.index = { ...this.tree(target) };
      r.conflicts = {};
    }
    if (mode !== 'soft') r.op = null;
    this.moveHead(target, `reset: moving to ${rev}`);
    if (mode === 'hard') this.out(`HEAD is now at ${this.short(target)} ${subject(r.commits[target].msg)}`);
    if (mode === 'mixed') unstagedReport();
    this.emit('reset', { mode, from: head, to: target });
    return true;
  }

  git_clean(args) {
    const flags = args.filter((a) => a.startsWith('-')).join('');
    const { untracked } = this.status();
    if (flags.includes('n')) {
      for (const p of untracked) this.out(`Would remove ${p}`);
      return true;
    }
    if (!flags.includes('f')) return this.fail('fatal: clean.requireForce is true and -f not given: refusing to clean');
    for (const p of untracked) {
      delete this.files[p];
      this.out(`Removing ${p}`);
    }
    return true;
  }

  git_stash(args) {
    const r = this.repo;
    const head = this.headId();
    const words = args.filter((a) => !a.startsWith('-'));
    const sub = ['list', 'pop', 'apply', 'drop', 'clear', 'push', 'save', 'show'].includes(words[0]) ? words.shift() : 'push';
    const pickIndex = () => {
      const m = /(\d+)/.exec(words[0] || '0');
      return m ? +m[1] : 0;
    };
    if (sub === 'list') {
      r.stash.forEach((s, i) => this.out(`stash@{${i}}: ${s.msg}`));
      this.emit('stash', { action: 'list' });
      return true;
    }
    if (sub === 'clear') {
      r.stash = [];
      return true;
    }
    if (sub === 'push' || sub === 'save') {
      if (!head) return this.fail('You do not have the initial commit yet');
      const s = this.status();
      const untracked = args.some((a) => /^-\w*u/.test(a) || a === '--include-untracked') ? s.untracked : [];
      if (!s.staged.length && !s.unstaged.length && !untracked.length) {
        this.out('No local changes to save');
        return true;
      }
      if (s.unmerged.length) return this.fail('error: could not write index: you have unmerged files');
      const paths = [...new Set([...s.staged, ...s.unstaged].map((f) => f.path).concat(untracked))];
      const where = r.head.branch || '(no branch)';
      const label = `${this.short(head)} ${subject(r.commits[head].msg)}`;
      const mi = args.findIndex((a) => a === '-m' || a === '--message');
      r.stash.unshift({
        msg: mi >= 0 ? `On ${where}: ${args[mi + 1]}` : `WIP on ${where}: ${label}`,
        id: this.hash(),
        base: { ...this.tree(head) },
        files: Object.fromEntries(paths.map((p) => [p, this.files[p]])),
        added: paths.filter((p) => !(p in this.tree(head)) && p in r.index),
      });
      this.hardReset(head);
      for (const p of untracked) delete this.files[p];
      this.out(`Saved working directory and index state ${r.stash[0].msg}`);
      this.emit('stash', { action: 'push' });
      return true;
    }
    const n = pickIndex();
    const entry = r.stash[n];
    if (!entry) return this.fail(r.stash.length ? `error: stash@{${n}} is not a valid reference` : 'No stash entries found.');
    if (sub === 'show') {
      for (const [p, text] of Object.entries(entry.files)) this.out(...unified(p, entry.base[p], text));
      return true;
    }
    if (sub === 'drop') {
      r.stash.splice(n, 1);
      this.out(`Dropped stash@{${n}} (${entry.id})`);
      return true;
    }
    const now = this.tree(head);
    const stuck = Object.keys(entry.files).filter((p) => (this.files[p] !== now[p] || r.index[p] !== now[p]) && this.files[p] !== entry.files[p]);
    if (stuck.length) {
      this.out('error: Your local changes to the following files would be overwritten by merge:', ...stuck.map((p) => `\t${p}`), 'Please commit your changes or stash them before you merge.', 'Aborting', 'The stash entry is kept in case you need it again.');
      return false;
    }
    const conflicts = {};
    for (const [p, text] of Object.entries(entry.files)) {
      if (entry.base[p] === now[p] || text === now[p]) {
        if (text === undefined) delete this.files[p];
        else this.files[p] = text;
        if (entry.added.includes(p)) r.index[p] = text;
        continue;
      }
      const m = merge3(toLines(entry.base[p]), toLines(now[p]), toLines(text), 'Updated upstream', 'Stashed changes');
      this.files[p] = m.text;
      if (m.conflict) conflicts[p] = { ours: now[p], theirs: text, kind: 'content' };
    }
    if (Object.keys(conflicts).length) {
      Object.assign(r.conflicts, conflicts);
      for (const p of Object.keys(conflicts)) this.out(`Auto-merging ${p}`, `CONFLICT (content): Merge conflict in ${p}`);
      this.out('The stash entry is kept in case you need it again.');
      return false;
    }
    this.git_status([]);
    if (sub === 'pop') {
      r.stash.splice(n, 1);
      this.out(`Dropped stash@{${n}} (${entry.id})`);
    }
    this.emit('stash', { action: sub });
    return true;
  }

  git_tag(args) {
    const r = this.repo;
    const words = args.filter((a) => !a.startsWith('-'));
    if (args.includes('-d')) {
      if (!r.tags[words[0]]) return this.fail(`error: tag '${words[0]}' not found.`);
      this.out(`Deleted tag '${words[0]}' (was ${this.short(r.tags[words[0]])})`);
      delete r.tags[words[0]];
      return true;
    }
    if (!words.length) {
      for (const t of Object.keys(r.tags).sort()) this.out(t);
      return true;
    }
    if (r.tags[words[0]]) return this.fail(`fatal: tag '${words[0]}' already exists`);
    const id = this.resolve(words[1] || 'HEAD');
    if (!id) return this.fail(`fatal: Failed to resolve '${words[1] || 'HEAD'}' as a valid ref.`);
    r.tags[words[0]] = id;
    return true;
  }

  git_config(args) {
    const r = this.repo;
    const words = args.filter((a) => !a.startsWith('-'));
    if (args.includes('--list') || args.includes('-l')) {
      for (const [k, v] of Object.entries(r.config)) this.out(`${k}=${v}`);
      return true;
    }
    if (!words.length) return this.fail('usage: git config [--global] <name> [<value>]');
    const real = Object.keys(r.config).find((k) => k.toLowerCase() === words[0].toLowerCase()) || words[0];
    if (words.length === 1) {
      if (r.config[real] === undefined) return false;
      this.out(r.config[real]);
      return true;
    }
    r.config[real] = words.slice(1).join(' ');
    return true;
  }

  /* ----- the remote ----- */

  git_remote(args) {
    const r = this.repo;
    const words = args.filter((a) => !a.startsWith('-'));
    if (words[0] === 'add') {
      if (words[1] !== 'origin') return this.fail('The lab has room for one remote, and it has to be called origin.');
      if (r.origin) return this.fail('error: remote origin already exists.');
      r.origin = { url: words[2] || REMOTE_URL, branches: {} };
      return true;
    }
    if (words[0] === 'remove' || words[0] === 'rm') {
      if (!r.origin || words[1] !== 'origin') return this.fail(`error: No such remote: '${words[1] || ''}'`);
      r.origin = null;
      r.rtrack = {};
      r.upstream = {};
      return true;
    }
    if (!r.origin) return true;
    if (args.includes('-v') || args.includes('--verbose')) this.out(`origin\tgit@${r.origin.url} (fetch)`, `origin\tgit@${r.origin.url} (push)`);
    else this.out('origin');
    return true;
  }

  noRemote() {
    return this.fail('fatal: No remote repository is configured.', 'hint: Add one with: git remote add origin <url>');
  }

  fetch(prune) {
    const r = this.repo;
    const lines = [];
    for (const [b, tip] of Object.entries(r.origin.branches)) {
      const old = r.rtrack[b];
      if (old === tip) continue;
      for (const c of this.ancestors(tip)) r.have.add(c);
      r.rtrack[b] = tip;
      if (!old) lines.push(` * [new branch]      ${b.padEnd(10)} -> origin/${b}`);
      else if (this.isAncestor(old, tip)) lines.push(`   ${this.short(old)}..${this.short(tip)}  ${b.padEnd(10)} -> origin/${b}`);
      else lines.push(` + ${this.short(old)}...${this.short(tip)} ${b.padEnd(10)} -> origin/${b}  (forced update)`);
    }
    if (prune) {
      for (const b of Object.keys(r.rtrack)) {
        if (b in r.origin.branches) continue;
        delete r.rtrack[b];
        lines.push(` - [deleted]         (none)     -> origin/${b}`);
      }
    }
    if (lines.length) this.out(`From ${r.origin.url.replace(/\.git$/, '')}`, ...lines);
    return lines.length;
  }

  git_fetch(args) {
    const r = this.repo;
    if (!r.origin) return this.noRemote();
    const count = this.fetch(args.includes('--prune') || args.includes('-p') || r.config['fetch.prune'] === 'true');
    this.emit('fetch', { count });
    return true;
  }

  git_pull(args) {
    const r = this.repo;
    if (!r.origin) return this.noRemote();
    if (this.busy()) return false;
    const branch = r.head.branch;
    if (!branch) return this.fail('You are not currently on a branch.', 'Please specify which branch you want to merge with.');
    const words = args.filter((a) => !a.startsWith('-'));
    this.fetch(r.config['fetch.prune'] === 'true');
    const up = words[1] ? { name: `origin/${words[1]}`, tip: r.rtrack[words[1]] } : this.upstreamOf(branch);
    if (!up) {
      return this.fail(
        'There is no tracking information for the current branch.',
        'Please specify which branch you want to merge with.',
        '',
        '    git pull <remote> <branch>',
        '',
        'If you wish to set tracking information for this branch you can do so with:',
        '',
        `    git branch --set-upstream-to=origin/<branch> ${branch}`,
      );
    }
    if (!up.tip) return this.fail(`fatal: couldn't find remote ref ${up.name.slice(7)}`);
    const head = this.headId();
    if (!head || this.isAncestor(head, up.tip) || this.isAncestor(up.tip, head)) {
      if (!head) {
        r.branches[branch] = up.tip;
        this.hardReset(up.tip);
        return true;
      }
      return this.mergeIn(up.tip, up.name);
    }
    const setting = r.config['pull.rebase'];
    const rebase = args.includes('--rebase') || args.includes('-r') || (setting === 'true' && !args.includes('--no-rebase'));
    if (rebase) return this.rebaseOnto(up.tip);
    if (args.includes('--ff-only') || r.config['pull.ff'] === 'only') return this.fail('fatal: Not possible to fast-forward, aborting.');
    if (!args.includes('--no-rebase') && setting === undefined) {
      return this.fail(
        'hint: You have divergent branches and need to specify how to reconcile them.',
        'hint: You can do so by running one of the following commands sometime before',
        'hint: your next pull:',
        'hint:',
        'hint:   git config pull.rebase false  # merge',
        'hint:   git config pull.rebase true   # rebase',
        'hint:   git config pull.ff only       # fast-forward only',
        'hint:',
        'hint: Or pass --rebase, --no-rebase, or --ff-only on the command line',
        'hint: to choose for this one pull only.',
        'fatal: Need to specify how to reconcile divergent branches.',
      );
    }
    return this.mergeIn(up.tip, up.name);
  }

  git_push(args) {
    const r = this.repo;
    if (!r.origin) return this.fail('fatal: No configured push destination.', 'Either specify the URL from the command-line or configure a remote repository using', '', '    git remote add <name> <url>');
    const has = (...f) => args.some((a) => f.includes(a));
    const words = args.filter((a) => !a.startsWith('-'));
    if (words[0] && words[0] !== 'origin') return this.fail(`fatal: '${words[0]}' does not appear to be a git repository`);
    const url = r.origin.url;
    if (has('--delete', '-d')) {
      const b = words[1];
      if (!(b in r.origin.branches)) return this.fail(`error: unable to delete '${b}': remote ref does not exist`);
      delete r.origin.branches[b];
      delete r.rtrack[b];
      this.out(`To ${url}`, ` - [deleted]         ${b}`);
      return true;
    }
    const src = words[1] || r.head.branch;
    if (!src) return this.fail('fatal: You are not currently on a branch.');
    const local = r.branches[src];
    if (!local) return this.fail(`error: src refspec ${src} does not match any`, `error: failed to push some refs to '${url}'`);
    const setUp = has('-u', '--set-upstream');
    const tracked = r.upstream[src];
    if (!words[1] && !tracked && !setUp && r.config['push.autoSetupRemote'] !== 'true') {
      return this.fail(`fatal: The current branch ${src} has no upstream branch.`, 'To push the current branch and set the remote as upstream, use', '', `    git push --set-upstream origin ${src}`, '', 'To have this happen automatically for branches without a tracking', "upstream, see 'push.autoSetupRemote' in 'git help config'.");
    }
    const dst = !words[1] && tracked ? tracked.slice(7) : src;
    const remote = r.origin.branches[dst];
    const track = () => {
      if (setUp || (!tracked && r.config['push.autoSetupRemote'] === 'true')) {
        r.upstream[src] = `origin/${dst}`;
        this.out(`branch '${src}' set up to track 'origin/${dst}'.`);
      }
    };
    if (remote === local) {
      this.out('Everything up-to-date');
      track();
      return true;
    }
    let line;
    if (!remote) line = ` * [new branch]      ${src} -> ${dst}`;
    else if (this.isAncestor(remote, local)) line = `   ${this.short(remote)}..${this.short(local)}  ${src} -> ${dst}`;
    else {
      const lease = args.some((a) => a.startsWith('--force-with-lease'));
      const stale = remote !== r.rtrack[dst];
      if (lease && stale) {
        this.emit('push-rejected', { reason: 'stale' });
        return this.fail(`To ${url}`, ` ${red('! [rejected]')}        ${src} -> ${dst} (stale info)`, red(`error: failed to push some refs to '${url}'`));
      }
      if (!lease && !has('--force', '-f')) {
        this.emit('push-rejected', { reason: stale ? 'fetch first' : 'non-fast-forward' });
        return this.fail(
          `To ${url}`,
          ` ${red('! [rejected]')}        ${src} -> ${dst} (${stale ? 'fetch first' : 'non-fast-forward'})`,
          red(`error: failed to push some refs to '${url}'`),
          ...(stale
            ? ['hint: Updates were rejected because the remote contains work that you do not', 'hint: have locally. This is usually caused by another repository pushing to', 'hint: the same ref. If you want to integrate the remote changes, use', "hint: 'git pull' before pushing again."]
            : ['hint: Updates were rejected because the tip of your current branch is behind', "hint: its remote counterpart. If you want to integrate the remote changes,", "hint: use 'git pull' before pushing again."]),
          "hint: See the 'Note about fast-forwards' in 'git push --help' for details.",
        );
      }
      line = ` + ${this.short(remote)}...${this.short(local)} ${src} -> ${dst} (forced update)`;
    }
    r.origin.branches[dst] = local;
    r.rtrack[dst] = local;
    this.out(`To ${url}`, line);
    track();
    this.emit('push', { branch: dst });
    return true;
  }

  /* ----- what the page draws ----- */

  view() {
    const r = this.repo;
    if (!r) return { repo: false, untracked: Object.keys(this.files).sort() };
    const s = this.status();
    const head = this.headId();
    const names = Object.keys(r.branches);
    names.sort((a, b) => (b === 'main' || b === 'master') - (a === 'main' || a === 'master'));
    const tips = [...names.map((b) => r.branches[b]), head, ...Object.values(r.rtrack), ...Object.values(r.tags)].filter(Boolean);
    const live = new Set();
    for (const t of tips) for (const c of this.ancestors(t)) live.add(c);
    /* Commits no branch reaches any more, but the reflog still remembers. */
    const ghosts = new Set();
    for (const e of r.reflog.slice(0, 12)) if (!live.has(e.id)) for (const c of this.ancestors(e.id)) if (!live.has(c)) ghosts.add(c);
    if (r.op && r.op.kind === 'rebase') for (const c of this.ancestors(r.op.orig)) if (!live.has(c)) ghosts.add(c);

    const all = [...live, ...ghosts].sort((a, b) => r.commits[b].seq - r.commits[a].seq);
    const row = new Map(all.map((id, i) => [id, i]));
    const kids = new Map(all.map((id) => [id, []]));
    for (const id of all) for (const p of r.commits[id].parents) if (kids.has(p)) kids.get(p).push(id);

    /* Each ref claims the first-parent chain below it that nobody claimed yet. */
    const owner = new Map();
    const chains = [];
    for (const tip of [...tips, ...all]) {
      const chain = [];
      for (let c = tip; c && row.has(c) && !owner.has(c); c = r.commits[c].parents[0]) {
        owner.set(c, chains.length);
        chain.push(c);
      }
      if (chain.length) chains.push(chain);
    }
    /* Pack the chains into as few columns as their vertical extents allow. */
    const columns = [];
    const lane = [];
    chains.forEach((chain, n) => {
      const last = chain[chain.length - 1];
      const parent = r.commits[last].parents.find((p) => row.has(p));
      /* A merge reaches its second parent down that parent's column. */
      let top = row.get(chain[0]);
      for (const c of chain) for (const k of kids.get(c)) if (r.commits[k].parents[0] !== c) top = Math.min(top, row.get(k));
      const bottom = parent ? row.get(parent) : row.get(last);
      let col = 0;
      for (; ; col++) {
        const taken = columns[col] || [];
        const reach = parent && lane[owner.get(parent)] === col ? bottom - 1 : bottom;
        if (!taken.some(([t, b]) => t <= reach && top <= b)) break;
      }
      (columns[col] = columns[col] || []).push([top, bottom]);
      lane[n] = col;
    });

    const refsOf = (id) => {
      const refs = [];
      if (!r.head.branch && head === id) refs.push({ name: 'HEAD', kind: 'head' });
      for (const b of names) if (r.branches[b] === id) refs.push({ name: b, kind: 'branch', current: b === r.head.branch });
      for (const [b, c] of Object.entries(r.rtrack)) if (c === id) refs.push({ name: `origin/${b}`, kind: 'remote' });
      for (const [t, c] of Object.entries(r.tags)) if (c === id) refs.push({ name: t, kind: 'tag' });
      return refs;
    };
    return {
      repo: true,
      where: this.where(),
      unborn: !head,
      staged: s.staged,
      unstaged: s.unstaged,
      untracked: s.untracked,
      unmerged: s.unmerged,
      stash: r.stash.length,
      lanes: columns.length,
      rows: all.map((id) => ({
        id,
        short: this.short(id),
        subject: subject(r.commits[id].msg),
        lane: lane[owner.get(id)],
        ghost: ghosts.has(id),
        head: id === head,
        refs: refsOf(id),
        parents: r.commits[id].parents.filter((p) => row.has(p)).map((p, i) => ({ row: row.get(p), lane: lane[owner.get(p)], first: i === 0 })),
      })),
    };
  }
}

/* =====================================================================
 * Exercises
 * ===================================================================== */

const C = (text) => `<code>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`;
const isGit = (e, sub, ...flags) => e.type === 'git' && e.sub === sub && flags.every((f) => e.args.includes(f));
const dirty = (s) => !!s.repo && !s.isClean();
const tip = (s, b) => s.repo.branches[b];

export const LABS = {
  first: {
    title: 'Your first commits',
    setup: 'empty',
    tasks: [
      { text: 'Turn this empty folder into a repository.', hint: `Type ${C('git init')} and press Enter.`, check: (s) => !!s.repo },
      { text: 'Create a file.', hint: C('echo "# Git playground" > README.md'), check: (s) => Object.keys(s.files).length > 0 },
      { text: 'Ask Git what it sees. The file is listed as untracked.', hint: C('git status'), check: (s, e) => isGit(e, 'status') },
      { text: 'Stage the file.', hint: C('git add README.md'), check: (s) => !!s.repo && Object.keys(s.repo.index).length > 0 },
      { text: 'Commit it. Watch the first commit appear in the graph.', hint: C('git commit -m "Add README"'), check: (s) => !!s.repo && !!s.headId() },
      { text: 'Add a line to the file, then look at the difference.', hint: `${C('echo "Learning Git." >> README.md')} then ${C('git diff')}`, check: (s, e) => isGit(e, 'diff') && s.status().unstaged.length > 0 },
      { text: 'Stage and commit that change.', hint: `${C('git add README.md')} then ${C('git commit -m "Describe the project"')}`, check: (s) => !!s.headId() && s.repo.commits[s.headId()].parents.length > 0 && s.isClean() },
      { text: 'Show the history, one line per commit.', hint: C('git log --oneline'), check: (s, e) => isGit(e, 'log', '--oneline') },
    ],
  },
  branches: {
    title: 'Branch and merge',
    setup: 'project',
    tasks: [
      { text: `Create a branch called ${C('feature')} and switch to it.`, hint: C('git switch -c feature'), check: (s) => s.repo.head.branch === 'feature' },
      {
        text: 'Change a file and commit it. Only the <code>feature</code> label moves.',
        hint: `${C('echo "export const debug = true;" >> config.js')} then ${C('git commit -am "Add debug flag"')}`,
        check: (s) => s.repo.head.branch === 'feature' && tip(s, 'feature') !== tip(s, 'main') && s.isAncestor(tip(s, 'main'), tip(s, 'feature')),
      },
      { text: `Switch back to ${C('main')}. Your change is gone from the files: ${C('cat config.js')} shows the old version.`, hint: C('git switch main'), check: (s) => s.repo.head.branch === 'main' },
      { text: `Merge ${C('feature')} into ${C('main')}. Nothing else happened on main, so it fast-forwards.`, hint: C('git merge feature'), check: (s) => !!tip(s, 'feature') && tip(s, 'main') === tip(s, 'feature') },
      { text: 'The branch has done its job. Delete it.', hint: C('git branch -d feature'), check: (s) => !tip(s, 'feature') },
    ],
  },
  conflict: {
    title: 'Resolve a conflict',
    setup: 'conflict',
    tasks: [
      { text: `Both ${C('main')} and ${C('feature')} changed the same line. Draw the history to see them split.`, hint: C('git log --oneline --graph --all'), check: (s, e) => isGit(e, 'log', '--all') },
      { text: `Merge ${C('feature')} into ${C('main')}. Git stops and reports a conflict.`, hint: C('git merge feature'), check: (s) => !!s.repo.op && s.repo.op.kind === 'merge' },
      { text: 'Look at the conflict markers in the file.', hint: C('cat config.js'), check: (s, e) => e.type === 'shell' && e.cmd === 'cat' && e.args.includes('config.js') },
      {
        text: 'Decide what the file should contain, then stage it to mark the conflict as resolved.',
        hint: `${C('git checkout --theirs config.js')} takes the version from <code>feature</code> (<code>--ours</code> keeps main's). Then ${C('git add config.js')}.`,
        check: (s) => !!s.repo.op && !Object.keys(s.repo.conflicts).length && !/^(<<<<<<<|=======|>>>>>>>)/m.test(s.files['config.js'] || ''),
      },
      { text: 'Finish the merge with a commit. It has two parents.', hint: C('git commit'), check: (s) => !s.repo.op && s.repo.commits[s.headId()].parents.length === 2 },
    ],
  },
  remotes: {
    title: 'Push and pull',
    setup: 'remote',
    tasks: [
      { text: `Make a commit on ${C('main')}.`, hint: `${C('echo "// TODO: handle errors" >> app.js')} then ${C('git commit -am "Note missing error handling"')}`, check: (s) => s.repo.head.branch === 'main' && s.aheadBehind(tip(s, 'main'), s.repo.rtrack.main)[0] > 0 },
      { text: 'Push it. A colleague pushed first, so the server says no.', hint: C('git push'), check: (s, e) => e.type === 'push-rejected' },
      { text: 'Bring their commit in and replay yours on top of it.', hint: C('git pull --rebase'), check: (s) => !s.repo.op && s.isAncestor(s.repo.origin.branches.main, tip(s, 'main')) },
      { text: 'Push again. This time it goes through.', hint: C('git push'), check: (s) => s.repo.origin.branches.main === tip(s, 'main') },
      {
        text: `Start a branch called ${C('docs')} and commit something on it.`,
        hint: `${C('git switch -c docs')}, ${C('echo "See CONTRIBUTING.md." >> README.md')}, ${C('git commit -am "Link the contributing guide"')}`,
        check: (s) => s.repo.head.branch === 'docs' && tip(s, 'docs') !== tip(s, 'main'),
      },
      { text: 'Publish the branch and link it to the remote.', hint: C('git push -u origin docs'), check: (s) => !!tip(s, 'docs') && s.repo.origin.branches.docs === tip(s, 'docs') && !!s.repo.upstream.docs },
    ],
  },
  undo: {
    title: 'Undo and recover',
    setup: 'project',
    tasks: [
      {
        text: 'Wreck a file, then throw the edit away.',
        hint: `${C('echo "oops" > app.js')}, look with ${C('git status')}, then ${C('git restore app.js')}`,
        check: (s, e, m) => {
          if (s.status().unstaged.length) m.broke = true;
          return !!m.broke && s.isClean() && e.type === 'restore';
        },
      },
      {
        text: 'Make a change, stage it, then take it back out of the staging area.',
        hint: `${C('echo "// todo" >> app.js')}, ${C('git add app.js')}, then ${C('git restore --staged app.js')}`,
        check: (s, e, m) => {
          const st = s.status();
          if (st.staged.length) m.staged = true;
          return !!m.staged && !st.staged.length && st.unstaged.length > 0;
        },
      },
      { text: 'Commit the change with a typo in the message, then fix the message.', hint: `${C('git commit -am "Add tdoo"')} then ${C('git commit --amend -m "Add todo note"')}`, check: (s, e) => e.type === 'amend' },
      {
        text: 'Delete that commit completely.',
        hint: C('git reset --hard HEAD~1'),
        check: (s, e, m) => {
          if (e.type !== 'reset' || e.mode !== 'hard' || e.from === e.to) return false;
          m.lost = e.from;
          return true;
        },
      },
      { text: 'It is gone from the branch (and faded in the graph), but Git still remembers it. Find it.', hint: C('git reflog'), check: (s, e) => e.type === 'reflog' },
      { text: 'Bring the lost commit back.', hint: `${C('git reset --hard HEAD@{1}')}, or use the commit ID from the reflog.`, check: (s, e, m) => s.headId() === m.lost },
      { text: 'Now undo it the way that is safe for shared history: with a new commit.', hint: C('git revert HEAD'), check: (s, e) => e.type === 'revert' },
    ],
  },
  stash: {
    title: 'Stash',
    setup: 'project',
    tasks: [
      { text: 'Start some work you are not ready to commit.', hint: C('echo "// half-finished" >> app.js'), check: (s) => dirty(s) },
      { text: 'Put it aside.', hint: C('git stash'), check: (s) => s.repo.stash.length > 0 && s.isClean() },
      { text: 'The working directory is clean again. List what is stashed.', hint: C('git stash list'), check: (s, e) => e.type === 'stash' && e.action === 'list' },
      { text: 'Bring the work back.', hint: C('git stash pop'), check: (s) => !s.repo.stash.length && dirty(s) },
    ],
  },
  rebase: {
    title: 'Rebase',
    setup: 'diverged',
    tasks: [
      { text: `${C('feature')} branched off before the latest commit on ${C('main')}. Switch to it.`, hint: C('git switch feature'), check: (s) => s.repo.head.branch === 'feature' },
      { text: `Replay its commits on top of ${C('main')}. The originals fade in the graph and new copies take their place.`, hint: C('git rebase main'), check: (s) => !s.repo.op && s.repo.head.branch === 'feature' && s.isAncestor(tip(s, 'main'), tip(s, 'feature')) },
      { text: 'Compare the commit IDs with the faded ones: same changes, new commits.', hint: C('git log --oneline'), check: (s, e) => isGit(e, 'log') },
      { text: `Switch to ${C('main')} and merge. History is a straight line, so it fast-forwards.`, hint: `${C('git switch main')} then ${C('git merge feature')}`, check: (s) => s.repo.head.branch === 'main' && tip(s, 'main') === tip(s, 'feature') },
    ],
  },
};

/* =====================================================================
 * UI
 * ===================================================================== */

const STORE_KEY = 'git-lab-progress';
const LANE_COLORS = ['#58a6ff', '#7ee787', '#ffa657', '#d2a8ff', '#ff9bce', '#e3c14a'];
const ROW = 26;
const STEP = 18;

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function colourise(line) {
  return esc(line)
    .replace(/(.)/g, '<span class="gl-c-$1">')
    .replace(//g, '</span>');
}

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveProgress(p) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(p));
  } catch {
    /* progress just won't survive a reload */
  }
}

function initLab() {
  const slot = document.getElementById('git-lab');
  if (!slot) return;

  slot.innerHTML = `
    <div class="gl-frame">
      <div class="gl-bar">
        <div class="gl-task" aria-live="polite"></div>
        <div class="gl-actions">
          <button type="button" class="gl-btn" data-act="hint">Hint</button>
          <button type="button" class="gl-btn" data-act="reset">Reset</button>
          <button type="button" class="gl-btn" data-act="dock" aria-pressed="false">Dock</button>
        </div>
      </div>
      <div class="gl-hint" hidden></div>
      <div class="gl-body">
        <div class="gl-side">
          <div class="gl-areas"></div>
          <div class="gl-graph" tabindex="0" role="img"></div>
        </div>
        <div class="gl-term">
          <div class="gl-out" aria-live="polite"></div>
          <label class="gl-line"><span class="gl-prompt"></span><input class="gl-input" type="text" aria-label="Simulated terminal. Type a command and press Enter." autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></label>
        </div>
      </div>
    </div>
    <p class="gl-docked-note" hidden>The terminal is docked so it stays in view while you read. <button type="button" class="gl-link" data-act="undock">Bring it back here</button></p>`;

  const frame = slot.querySelector('.gl-frame');
  const term = slot.querySelector('.gl-term');
  const outEl = slot.querySelector('.gl-out');
  const promptEl = slot.querySelector('.gl-prompt');
  const input = slot.querySelector('.gl-input');
  const areasEl = slot.querySelector('.gl-areas');
  const graphEl = slot.querySelector('.gl-graph');
  const taskEl = slot.querySelector('.gl-task');
  const hintEl = slot.querySelector('.gl-hint');
  const hintBtn = slot.querySelector('[data-act="hint"]');
  const dockBtn = slot.querySelector('[data-act="dock"]');
  const dockedNote = slot.querySelector('.gl-docked-note');

  const progress = loadProgress();
  let active = null; /* { id, step, memo } */
  let docked = false;
  let cursor = 0; /* position in the command history, counted from the end */
  let draft = '';
  let lastGraph = '';
  const sideQuery = window.matchMedia('(min-width: 1200px)');

  const sim = new GitSim({ onEvent: (e) => check(e) });
  sim.out(dim('A practice repository with three commits. Try: git status, git log --oneline, help'));

  /* ----- drawing ----- */

  function chips(list, cls, empty) {
    if (!list.length) return `<span class="gl-none">${empty}</span>`;
    return list.map((f) => `<span class="gl-chip ${cls}">${esc(f)}</span>`).join('');
  }

  function renderAreas(v) {
    if (!v.repo) {
      areasEl.innerHTML = `<div class="gl-area"><span class="gl-area-name">Folder</span>${chips(v.untracked, '', 'empty')}</div><div class="gl-area gl-area-off"><span class="gl-area-name">No repository yet</span><span class="gl-none">run git init</span></div>`;
      return;
    }
    const work = [...v.unmerged.map((p) => `! ${p}`), ...v.unstaged.map((f) => `${f.kind === 'deleted' ? 'D' : 'M'} ${f.path}`), ...v.untracked.map((p) => `? ${p}`)];
    const staged = v.staged.map((f) => `${{ 'new file': 'A', modified: 'M', deleted: 'D' }[f.kind]} ${f.path}`);
    areasEl.innerHTML = `
      <div class="gl-area"><span class="gl-area-name">Working directory</span>${chips(work, v.unmerged.length ? 'gl-chip-bad' : 'gl-chip-work', 'no changes')}</div>
      <div class="gl-area"><span class="gl-area-name">Staging area</span>${chips(staged, 'gl-chip-staged', 'empty')}</div>
      ${v.stash ? `<div class="gl-area"><span class="gl-area-name">Stash</span><span class="gl-chip">${v.stash} saved</span></div>` : ''}`;
  }

  function renderGraph(v) {
    if (!v.repo || !v.rows.length) {
      graphEl.innerHTML = `<p class="gl-empty">${v.repo ? 'No commits yet. The graph appears with your first commit.' : 'Commits will be drawn here.'}</p>`;
      graphEl.setAttribute('aria-label', 'Commit graph: no commits yet');
      lastGraph = '';
      return;
    }
    const x = (lane) => 12 + lane * STEP;
    const y = (row) => ROW / 2 + row * ROW;
    const colour = (lane) => LANE_COLORS[lane % LANE_COLORS.length];
    const width = 24 + (v.lanes - 1) * STEP;
    const edges = [];
    const dots = [];
    v.rows.forEach((c, i) => {
      for (const p of c.parents) {
        const [x1, y1, x2, y2] = [x(c.lane), y(i), x(p.lane), y(p.row)];
        let d;
        let lane = c.lane;
        if (x1 === x2) d = `M${x1} ${y1}V${y2}`;
        else if (p.first) d = `M${x1} ${y1}V${y2 - ROW}C${x1} ${y2 - ROW * 0.4} ${x2} ${y2 - ROW * 0.6} ${x2} ${y2}`;
        else {
          d = `M${x1} ${y1}C${x1} ${y1 + ROW * 0.6} ${x2} ${y1 + ROW * 0.4} ${x2} ${y1 + ROW}V${y2}`;
          lane = p.lane;
        }
        edges.push(`<path d="${d}" stroke="${colour(lane)}" class="${c.ghost ? 'gl-edge gl-ghost' : 'gl-edge'}"/>`);
      }
      const fill = c.ghost ? 'none' : colour(c.lane);
      if (c.head) dots.push(`<circle cx="${x(c.lane)}" cy="${y(i)}" r="8" class="gl-ring" stroke="${colour(c.lane)}"/>`);
      dots.push(`<circle cx="${x(c.lane)}" cy="${y(i)}" r="4.5" fill="${fill}" stroke="${colour(c.lane)}" class="${c.ghost ? 'gl-dot gl-ghost' : 'gl-dot'}"/>`);
    });
    const rows = v.rows
      .map((c) => {
        const refs = c.refs
          .map((ref) => {
            if (ref.kind === 'branch') return `<span class="gl-ref gl-ref-branch${ref.current ? ' gl-ref-current' : ''}" style="--lane:${colour(c.lane)}">${ref.current ? 'HEAD → ' : ''}${esc(ref.name)}</span>`;
            return `<span class="gl-ref gl-ref-${ref.kind}">${esc(ref.name)}</span>`;
          })
          .join('');
        return `<div class="gl-commit${c.ghost ? ' gl-commit-ghost' : ''}">${refs}<span class="gl-hash">${c.short}</span><span class="gl-subject">${esc(c.subject)}</span>${c.ghost ? '<span class="gl-lost">unreachable</span>' : ''}</div>`;
      })
      .join('');
    graphEl.innerHTML = `<div class="gl-graph-inner"><svg width="${width}" height="${v.rows.length * ROW}" aria-hidden="true">${edges.join('')}${dots.join('')}</svg><div class="gl-commits">${rows}</div></div>`;
    const top = v.rows.find((c) => c.head);
    graphEl.setAttribute('aria-label', `Commit graph: ${v.rows.filter((c) => !c.ghost).length} commits, HEAD at ${top ? `${top.short} ${top.subject}` : 'nothing'}${v.where ? `, on ${v.where}` : ''}`);
    /* Keep the commit you are on in view when the history changes. */
    const key = v.rows.map((c) => c.id + (c.head ? '*' : '')).join();
    if (key !== lastGraph) {
      lastGraph = key;
      const at = v.rows.findIndex((c) => c.head);
      if (at >= 0) graphEl.scrollTop = Math.max(0, at * ROW - graphEl.clientHeight / 2 + ROW);
    }
  }

  function render() {
    outEl.innerHTML = sim.lines.map((l) => `<div class="gl-row">${colourise(l) || ' '}</div>`).join('');
    promptEl.textContent = sim.prompt();
    const v = sim.view();
    renderAreas(v);
    renderGraph(v);
    term.scrollTop = term.scrollHeight;
  }

  /* ----- exercises ----- */

  const cards = [...document.querySelectorAll('.git-exercise')].filter((el) => LABS[el.dataset.lab]);

  function renderCards() {
    for (const el of cards) {
      const id = el.dataset.lab;
      const lab = LABS[id];
      const isActive = active && active.id === id;
      const done = isActive ? active.step : progress[id] || 0;
      const total = lab.tasks.length;
      const finished = done >= total;
      const items = lab.tasks
        .map((t, i) => {
          const state = i < done ? 'done' : isActive && i === done ? 'current' : 'todo';
          const mark = state === 'done' ? '<span class="gx-mark" aria-label="Done">✓</span>' : `<span class="gx-mark" aria-hidden="true">${i + 1}</span>`;
          return `<li class="gx-${state}">${mark}<span>${t.text}</span></li>`;
        })
        .join('');
      const label = isActive && !finished ? 'Restart' : done ? 'Practise again' : 'Start practising';
      el.innerHTML = `
        <div class="gx-head">
          <span class="gx-title">Practice: ${lab.title}</span>
          <span class="gx-count">${finished ? 'Complete' : `${done} of ${total}`}</span>
        </div>
        <ol class="gx-tasks">${items}</ol>
        <button type="button" class="gl-btn gx-start">${label}</button>`;
      el.classList.toggle('gx-active', !!isActive);
      el.querySelector('.gx-start').addEventListener('click', () => startLab(id));
    }
  }

  function renderTask() {
    hintEl.hidden = true;
    if (!active) {
      taskEl.innerHTML = '<span class="gl-task-label">Free play</span> A small repository to experiment in. Type <code>help</code> for the commands.';
      hintBtn.hidden = true;
      return;
    }
    const lab = LABS[active.id];
    const total = lab.tasks.length;
    if (active.step >= total) {
      taskEl.innerHTML = `<span class="gl-task-label">${lab.title}</span> <span class="gl-task-done">All ${total} done.</span> Keep playing, or pick another exercise.`;
      hintBtn.hidden = true;
      return;
    }
    taskEl.innerHTML = `<span class="gl-task-label">${lab.title} ${active.step + 1}/${total}</span> ${lab.tasks[active.step].text}`;
    hintBtn.hidden = false;
  }

  function check(e) {
    if (!active) return;
    const lab = LABS[active.id];
    const task = lab.tasks[active.step];
    let passed = false;
    try {
      passed = !!task && !!task.check(sim, e, active.memo);
    } catch {
      /* a check that reads a repository which is not there yet */
    }
    if (!passed) return;
    active.step++;
    progress[active.id] = Math.max(progress[active.id] || 0, active.step);
    saveProgress(progress);
    renderTask();
    renderCards();
    if (docked) layout();
  }

  function startLab(id) {
    active = { id, step: 0, memo: {} };
    sim.reset(LABS[id].setup);
    lastGraph = '';
    if (!docked) setDocked(true, cards.find((el) => el.dataset.lab === id));
    renderTask();
    renderCards();
    layout();
    render();
    focus();
  }

  /* ----- dock ----- */

  /* Docked, the lab is a column on the right of a wide window and a strip
     along the bottom of a narrow one. The page makes room either way. */
  function layout() {
    const side = docked && sideQuery.matches;
    document.body.style.paddingRight = side ? `${frame.offsetWidth}px` : '';
    document.body.style.paddingBottom = docked && !side ? `${frame.offsetHeight}px` : '';
  }

  /* Docking reflows the article, so keep `anchor` where the reader left it. */
  function setDocked(on, anchor = slot) {
    const before = anchor.getBoundingClientRect().top;
    docked = on;
    frame.classList.toggle('gl-docked', on);
    dockBtn.textContent = on ? 'Undock' : 'Dock';
    dockBtn.setAttribute('aria-pressed', String(on));
    dockedNote.hidden = !on;
    layout();
    term.scrollTop = term.scrollHeight;
    window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
  }

  /* ----- input ----- */

  function focus() {
    input.focus({ preventScroll: true });
  }

  function submit() {
    const line = input.value;
    input.value = '';
    cursor = 0;
    draft = '';
    sim.run(line);
    check({ type: 'tick' });
    render();
  }

  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (cursor === 0) draft = input.value;
      cursor = Math.min(sim.history.length, Math.max(0, cursor + (e.key === 'ArrowUp' ? 1 : -1)));
      input.value = cursor ? sim.history[sim.history.length - cursor] : draft;
      input.setSelectionRange(input.value.length, input.value.length);
    } else if (e.key === 'Tab' && !e.shiftKey && input.value.trim()) {
      e.preventDefault();
      const res = sim.complete(input.value);
      input.value = res.line;
      if (res.options.length) {
        sim.out(`p${sim.prompt()}${res.line}`, res.options.join('  '));
        render();
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      sim.lines = [];
      render();
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c' && input.selectionStart === input.selectionEnd) {
      e.preventDefault();
      sim.out(`p${sim.prompt()}${input.value}^C`);
      input.value = '';
      render();
    }
  });

  input.addEventListener('focus', () => frame.classList.add('gl-focused'));
  input.addEventListener('blur', () => frame.classList.remove('gl-focused'));

  /* A click anywhere in the terminal types into it, unless it selected text. */
  term.addEventListener('click', () => {
    if (!String(window.getSelection())) focus();
  });

  frame.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === 'dock') {
      setDocked(!docked);
      focus();
    } else if (act === 'reset') {
      sim.reset(active ? LABS[active.id].setup : 'project');
      if (active) active = { id: active.id, step: 0, memo: {} };
      lastGraph = '';
      renderTask();
      renderCards();
      render();
      focus();
    } else if (act === 'hint' && active) {
      const task = LABS[active.id].tasks[active.step];
      if (task) {
        hintEl.innerHTML = task.hint;
        hintEl.hidden = !hintEl.hidden;
        layout();
      }
      focus();
    }
  });

  /* Clicking a command in a hint types it for you. */
  hintEl.addEventListener('click', (e) => {
    const code = e.target.closest('code');
    if (!code) return;
    input.value = code.textContent;
    focus();
  });

  dockedNote.querySelector('[data-act="undock"]').addEventListener('click', () => {
    setDocked(false);
    slot.scrollIntoView({ block: 'center' });
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 100);
  });
  sideQuery.addEventListener('change', layout);

  renderTask();
  renderCards();
  render();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initLab);
  else initLab();
}
