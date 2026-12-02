#!/usr/bin/env node
/* Prints the effect coefficients (fx) of a setup page's model.js as Markdown tables.
   Usage: node tools/fx_table.js Xray-XP10/js/data/model.js
   Used to (re)generate the tables of docs/modele-des-effets.md. */
const fs = require('fs'), vm = require('vm');

const file = process.argv[2];
if (!file) { console.error('usage: node tools/fx_table.js <model.js>'); process.exit(1); }
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(file, 'utf8') + ';this.SECTIONS=SECTIONS;this.METRICS=METRICS;', ctx);

const KEYS = ctx.METRICS.map(m => m.k);
const fmt = v => v == null ? '' : (v > 0 ? '+' : '') + String(v).replace('.', ',');
const esc = s => String(s).replace(/\|/g, '\\|');

function unit(f) {
  if (f.t === 'oil') return 'par doublement de viscosité';
  if (f.t === 'multi') return 'par vis ajoutée';
  if (f.t === 'bands') return 'de nulle à totale';
  if (f.t === 'num') return 'pour ' + String(f.per || 1).replace('.', ',') + (f.unit ? ' ' + f.unit : '');
  if (f.t === 'opt' && f.ord) return 'par cran';
  return 'par option';
}
const source = f => f.src === 'manual' ? 'Manuel' + (f.ref != null ? ' p.' + f.ref : '') : f.src === 'general' ? 'Général' : '—';

const head = '| Réglage | `id` | Variation | Source | ' + KEYS.join(' | ') + ' |\n|---|---|---|---|' + KEYS.map(() => '--:').join('|') + '|';
for (const s of ctx.SECTIONS) {
  const rows = [];
  for (const f of s.fields) {
    if (f.fx) rows.push([f.l, f.id, unit(f), source(f), f.fx]);
    if (f.opts) for (const o of f.opts) if (o.fx)
      rows.push([f.l + ' — ' + (o.l || o.v), f.id + '=' + o.v, 'option (écart avec une option sans effet)', source(f), o.fx]);
  }
  if (!rows.length) continue;
  console.log('\n#### ' + s.title + '\n\n' + head);
  for (const [l, id, u, src, fx] of rows)
    console.log(`| ${esc(l)} | \`${id}\` | ${u} | ${src} | ` + KEYS.map(k => fmt(fx[k])).join(' | ') + ' |');
}
