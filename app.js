const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const graph = $('#graph'), svg = graph.querySelector('svg'), cols = [];

const list = x => x || [];
const isLink = o => /^(https?:\/\/|assets\/)/.test(o);
function line(tag, o) {
  const p = el(tag), mail = /^\S+@\S+\.\S+$/.test(o);
  if (!isLink(o) && !mail) { p.textContent = o; return p; }
  const a = el('a', '', o); a.href = mail ? 'mailto:' + o : o; p.append(a); return p;
}

function column(label, nodes) {
  const col = el('div', 'col');
  col.append(el('h2', '', label));
  cols.push(nodes.map(n => { col.append(n); return n.querySelector('.dot'); }));
  graph.append(col);
}
function node(label, cls, onClick) {
  const n = el(onClick ? 'button' : 'div', 'node');
  n.append(el('span', 'dot ' + cls, cls === 'done' ? '✓' : ''), el('span', '', label));
  if (onClick) n.onclick = () => { graph.querySelectorAll('.node').forEach(x => x.setAttribute('aria-pressed', x === n)); onClick(); };
  return n;
}
function show(stage, branch) {
  const box = $('#console');
  box.replaceChildren(el('h2', '', `Steps: ${stage.name} / ${branch.name}`));
  list(branch.steps).forEach((s, i) => {
    const d = el('details'), sum = el('summary'), pre = el('div', 'out');
    d.open = i === 0;
    sum.append(el('span', s.current ? 'run' : 'ok', s.current ? '●' : '✓'), el('span', '', s.title), el('time', '', s.date || ''));
    if (s.cmd) pre.append(el('p', 'cmd', '$ ' + s.cmd));
    list(s.out).forEach(o => {
      const p = line('p', o);
      if (!s.prose) p.prepend('• ');
      pre.append(p);
    });
    if (s.photos) {
      const gallery = el('div', 'photos');
      s.photos.forEach(src => {
        const a = el('a'), img = el('img');
        a.href = src; a.target = '_blank';
        img.src = src; img.alt = s.title; img.loading = 'lazy';
        a.append(img); gallery.append(a);
      });
      pre.append(gallery);
    }
    d.append(sum, pre); box.append(d);
  });
}

function render(DATA) {
  const stages = list(DATA.stages);
  document.title = [DATA.name, DATA.role].filter(Boolean).join(' | ');
  if (DATA.color) document.documentElement.style.setProperty('--green', DATA.color);
  $('#name').textContent = DATA.name;
  [['Branch', DATA.branch || 'main'], ['Commit', DATA.commit || 'HEAD'], ['Role', DATA.role], ['Location', DATA.location]].forEach(([k, v]) => {
    const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); $('#meta').append(d);
  });

  column('Start', [node('', 'end')]);
  stages.forEach(s => column(s.name, list(s.branches).map(b =>
    node(b.name, list(b.steps).some(x => x.current) ? 'current' : 'done', () => show(s, b)))));
  column('End', [node('', 'end')]);

  const text = $('#text'), head = el('div', 'print-head');
  head.append(el('h1', '', DATA.name), el('p', '', [DATA.role, DATA.location].filter(Boolean).join(', ')));
  text.append(head);
  stages.forEach(s => {
    const sec = el('section', s.pdf === false ? 'no-pdf' : ''); sec.append(el('h2', '', s.name));
    list(s.branches).flatMap(b => list(b.steps)).forEach(t => {
      const h = el('h3', '', t.title); if (t.date) h.append(' ', el('span', '', t.date));
      const body = el(t.prose ? 'div' : 'ul');
      list(t.out).forEach(o => body.append(line(t.prose ? 'p' : 'li', o)));
      sec.append(h, body);
    });
    text.append(sec);
  });
  jenkinsfile(stages);
}

// Jenkinsfile view: a stage with several branches becomes a parallel block.
function jenkinsfile(stages) {
  const q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ') + "'";
  const block = (name, steps, p) => {
    const body = list(steps).flatMap(t => [`${p}    // ${[t.title, t.date].filter(Boolean).join(' | ')}`,
      ...list(t.out).map(o => `${p}    echo ${q(o)}`)]);
    return [`${p}stage(${q(name)}) {`, `${p}  steps {`, ...body, `${p}  }`, `${p}}`];
  };
  const lines = ['pipeline {', '  agent any', '  stages {', ...stages.flatMap(s => list(s.branches).length > 1
    ? [`    stage(${q(s.name)}) {`, '      parallel {', ...s.branches.flatMap(b => block(b.name, b.steps, '        ')), '      }', '    }']
    : block(s.name, list(s.branches)[0]?.steps, '    ')), '  }', '}'];
  const code = $('#jenkinsfile code');
  lines.forEach(l => {
    if (l.trim().startsWith('//')) return code.append(el('i', '', l), '\n');
    l.split(/('(?:\\.|[^'\\])*')/).forEach((part, i) => {
      if (i % 2) return code.append(el('b', '', part));
      part.split(/\b(pipeline|agent|any|stages|stage|steps|parallel|echo)\b/).forEach((w, j) => code.append(j % 2 ? el('em', '', w) : w));
    });
    code.append('\n');
  });
}

// Parallel nodes fork from, and merge into, a junction on the main line.
function draw() {
  const g = graph.getBoundingClientRect();
  if (!g.width) return;
  const at = d => { const r = d.getBoundingClientRect(); return [r.x + r.width / 2 - g.x, r.y + r.height / 2 - g.y]; };
  const curve = (a, b) => { const m = (a[0] + b[0]) / 2; return `M${a} C${m},${a[1]} ${m},${b[1]} ${b}`; };
  let paths = '';
  for (let i = 0; i < cols.length - 1; i++) {
    const from = cols[i].map(at), to = cols[i + 1].map(at);
    const mid = [(from[0][0] + to[0][0]) / 2, from[0][1]];
    paths += [...from.map(a => curve(a, mid)), ...to.map(b => curve(mid, b))].map(d => `<path d="${d}"/>`).join('');
  }
  svg.innerHTML = paths;
}
new ResizeObserver(draw).observe(graph);
document.fonts.ready.then(draw);

// Highlight the tab of the section currently on screen.
function spy() {
  const views = [...document.querySelectorAll('.view')];
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const current = atEnd ? views.at(-1) : views.filter(v => v.getBoundingClientRect().top <= innerHeight / 3).at(-1) || views[0];
  document.querySelectorAll('nav a').forEach(x => x.toggleAttribute('aria-current', x.hash === '#' + current.id));
}
// Let the header scroll away until only the tabs remain at the top.
const header = document.querySelector('header'), nav = header.querySelector('nav');
new ResizeObserver(() => header.style.setProperty('--stick', `${nav.offsetHeight - header.offsetHeight}px`)).observe(header);
addEventListener('scroll', spy, { passive: true });
addEventListener('resize', spy);
$('#pdf').onclick = () => print();

fetch('resume.json', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
  .then(data => {
    render(data);
    draw();
    // Sections only get their height after rendering, so re-apply a #link.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    spy();
    const buttons = [...graph.querySelectorAll('button')];
    (buttons.find(b => b.querySelector('.current')) || buttons[0])?.click();
  })
  .catch(e => $('#console').replaceChildren(el('p', '', 'Could not load resume.json: ' + e.message)));
