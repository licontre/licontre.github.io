const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const graph = $('#graph'), svg = graph.querySelector('svg'), cols = [];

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
  branch.steps.forEach((s, i) => {
    const d = el('details'), sum = el('summary'), pre = el('div', 'out');
    d.open = i === 0;
    sum.append(el('span', s.current ? 'run' : 'ok', s.current ? '●' : '✓'), el('span', '', s.title), el('time', '', s.date || ''));
    pre.append(el('p', 'cmd', '$ ' + s.cmd));
    s.out.forEach(o => {
      const p = el('p'), isLink = /^(https|assets\/)/.test(o);
      const t = el(isLink ? 'a' : 'span', '', o);
      if (isLink) t.href = o;
      p.append('• ', t); pre.append(p);
    });
    d.append(sum, pre); box.append(d);
  });
}

column('Start', [node('', 'end')]);
DATA.stages.forEach(s => column(s.name, s.branches.map(b =>
  node(b.name, b.steps.some(x => x.current) ? 'current' : 'done', () => show(s, b)))));
column('End', [node('', 'end')]);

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

function route() {
  const id = ['text', 'jenkinsfile'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'pipeline';
  document.querySelectorAll('.view').forEach(v => v.hidden = v.id !== id);
  document.querySelectorAll('nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + id));
  draw();
}
addEventListener('hashchange', route);
route();
$('#pdf').onclick = () => print();
const start = [...graph.querySelectorAll('button')];
(start.find(b => b.querySelector('.current')) || start[0]).click();
