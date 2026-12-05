import { holdValue } from './cargo.js';
import { finds } from './finds.js';
import { census } from './log.js';
import { cutter } from './entities.js';
import { sealEmblem } from './gauge.js';
import { brass, button, ellipse, green, label, line, muted, panel, polygon } from './ink.js';

const verdict = {
  banked: 'BANKED AT HOME', drifting: 'TOWED BY THE GUILD',
  broken: 'LEDGER LOST', expired: 'CHARTER EXPIRED',
};

function stamp(c, x, y, family, lit) {
  const color = lit ? green : '#626582';
  if (family === 'Worlds') ellipse(c, x, y, 15, 15, color, 0, 3);
  else if (family === 'Signals') {
    ellipse(c, x, y, 16, 9, color, -.48, 3);
    ellipse(c, x, y, 5, 5, color);
  } else if (family === 'Charts') {
    line(c, [[x-15,y-11],[x,y-16],[x+15,y-11],[x+15,y+13],[x,y+8],[x-15,y+13],[x-15,y-11],[x,y-16],[x,y+8]], color, 3);
  } else if (family === 'Salvage') {
    line(c, [[x-15,y-13],[x+15,y-13],[x+15,y+13],[x-15,y+13],[x-15,y-13],[x+15,y+13]], color, 3);
  } else polygon(c, [[x,y-16],[x+15,y-6],[x+10,y+13],[x-10,y+13],[x-15,y-6]], color);
}

function receiptGrid(c, run, x, y) {
  const { found, total, chart, possible } = census(run);
  label(c, 'FINDS '+found.size+'/'+total+' · CHART '+chart+'%', x, y, 24, brass);
  const families = Map.groupBy(Object.entries(finds).filter(([id]) => possible.has(id)), ([, entry]) => entry.family);
  [...families].forEach(([family, entries], row) => {
    const centre = y+43+36*row;
    line(c, [[x,centre+17],[x+234,centre+17]], '#696582');
    entries.forEach(([id], i) => stamp(c,x+28+i*58,centre,family,found.has(id)));
  });
}

export function drawLedger(c, run, targets, compact) {
  const end = run.result;
  panel(c, 22, 24, 724, 432);
  for (let x = 38; x <= 730; x += 16) line(c, [[x,31],[x,36]], '#bdab75');
  sealEmblem(c, 714, 61, run.broken);
  if (run.view === 'log') {
    label(c, 'DISCOVERY LEDGER', 47, 63, 36, brass, 'left', 'serif');
    const entries = run.log.slice().reverse().slice(run.logPage*4, run.logPage*4+4);
    if (!entries.length) label(c, 'No finds recorded yet.', 47, 118, 21, muted);
    entries.forEach((entry, i) => {
      const y = 111+i*65;
      label(c, 'SOL '+entry.sol+' · '+entry.star+' · '+entry.name, 47, y, 19, green);
      label(c, entry.story, 47, y+23, 17);
      line(c, [[47,y+39],[714,y+39]], '#686485');
    });
    label(c, 'HOLD VALUE '+holdValue(run), 47, 381, 24, brass);
    if (!end) run.hold.filter(entry => entry.value).forEach((entry, i) => {
      button(c, targets, 'JETTISON '+entry.name.toUpperCase(), 350+i*185, 359, 340, 'jettison', entry.id, {size:16});
    });
    button(c, targets, 'BACK', 47, 405, 101, 'chart');
    if (run.logPage) button(c, targets, 'PREV', 484, 405, 101, 'page', -1);
    if ((run.logPage+1)*4 < run.log.length) button(c, targets, 'NEXT', 600, 405, 101, 'page', 1);
    return;
  }
  label(c, verdict[end.kind], 42, 79, 51, end.kind === 'banked' ? green : brass, 'left', 'serif');
  line(c, [[44,121],[721,121]], '#bda66b');
  label(c, 'FINDS '+end.finds+' + SURVEY '+end.bonus+' − TOW '+end.tow, 44, 150, 24);
  label(c, '= '+end.score, 713, 151, 42, end.kind === 'banked' ? green : brass, 'right');
  line(c, [[44,181],[721,181]], '#bda66b');
  const best = run.log.reduce((first, item) => (item.value ?? 0) > (first?.value ?? 0) ? item : first, run.log[0]);
  if (best) {
    const receipt = compact ? 'GARDEN CORE +'+best.value : 'Sol '+best.sol+' · '+best.name+' '+(best.value ?? '');
    label(c, receipt.toUpperCase(), 44, 222, compact ? 28 : 23, green);
    label(c, compact ? 'Vesk Prime · '+best.story : best.story, 44, 259, 23, muted, 'left', 'serif');
  }
  cutter(c, 220, 345, 1.15, -.19);
  receiptGrid(c, run, 429, 219);
  if (!compact) {
    if (end.kind !== 'banked') {
      label(c, end.cause, 44, 292, 16);
      label(c, end.tip, 44, 313, 16, muted);
    }
    button(c, targets, 'SAME SECTOR', 45, 401, 149, 'restart');
    button(c, targets, 'OPEN LOG', 205, 401, 128, 'log');
  }
}
