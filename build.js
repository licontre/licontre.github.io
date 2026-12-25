// Usage: node build.js  (reads resume.json, writes index.html)
const fs = require('fs'), {execSync} = require('child_process');
const r = JSON.parse(fs.readFileSync('resume.json','utf8'));
const git = (c,d) => { try { return execSync('git '+c,{stdio:['ignore','pipe','ignore']}).toString().trim(); } catch { return d; } };
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const link = s => /^(https|assets\/)/.test(s) ? `<a href="${esc(s)}">${esc(s)}</a>` : /^\S+@\S+$/.test(s) ? `<a href="mailto:${esc(s)}">${esc(s)}</a>` : esc(s);
const q = s => "'" + String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'") + "'";

const text = r.stages.map(s => `<section><h2>${esc(s.name)}</h2>${s.branches.flatMap(b=>b.steps).map(t =>
  `<h3>${esc(t.title)}${t.date?` <span>${esc(t.date)}</span>`:''}</h3><ul>${t.out.map(o=>`<li>${link(o)}</li>`).join('')}</ul>`).join('')}</section>`).join('');

const stage = (name,steps,p) => [`${p}stage(${q(name)}) {`, `${p}  steps {`,
  ...steps.flatMap(t => [`${p}    // ${t.title}${t.date?' | '+t.date:''}`, ...t.out.map(o=>`${p}    echo ${q(o)}`)]), `${p}  }`, `${p}}`];
const jf = ['pipeline {','  agent any','  stages {', ...r.stages.flatMap(s => s.branches.length < 2
  ? stage(s.name, s.branches[0].steps, '    ')
  : [`    stage(${q(s.name)}) {`,'      parallel {', ...s.branches.flatMap(b=>stage(b.name,b.steps,'        ')),'      }','    }']),
  '  }','}'].join('\n');
const hl = jf.split('\n').map(l => /^\s*\/\//.test(l) ? `<i>${esc(l)}</i>` :
  l.split(/('(?:\\.|[^'\\])*')/).map((x,i) => i%2 ? `<b>${esc(x)}</b>` : esc(x).replace(/\b(pipeline|agent|any|stages|stage|steps|parallel|echo)\b/g,'<em>$1</em>')).join('')).join('\n');

const tabs = [['pipeline','Pipeline'],['text','Text Mode'],['jenkinsfile','Jenkinsfile']];
fs.writeFileSync('index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(r.name)} | ${esc(r.role)}</title><link rel="stylesheet" href="style.css"></head><body>
<header><div class="id"><span class="ok" aria-label="Passing">✓</span><h1>${esc(r.name)}</h1></div>
<dl>${[['Branch',git('rev-parse --abbrev-ref HEAD','main')],['Commit',git('rev-parse --short HEAD','local')],['Role',r.role],['Location',r.location]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
<nav>${tabs.map(([id,n])=>`<a href="#${id}">${n}</a>`).join('')}<button id="pdf">Artifacts (PDF)</button></nav></header>
<main>
<div id="pipeline" class="view"><div class="scroll"><div id="graph"><svg aria-hidden="true"></svg></div></div><div id="console" aria-live="polite"></div></div>
<article id="text" class="view"><div class="print-head"><h1>${esc(r.name)}</h1><p>${esc(r.role)}, ${esc(r.location)}</p></div>${text}</article>
<pre id="jenkinsfile" class="view"><code>${hl}</code></pre>
</main>
<script>const DATA=${JSON.stringify(r).replace(/</g,'\\u003c')};</script><script src="app.js"></script></body></html>`);
console.log('index.html written');
