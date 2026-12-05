import { drawChart } from './chart.js';
import { drawSystem } from './system.js';
import { drawLedger } from './ledger-view.js';
import { makeSky } from './sky.js';
import { cutter } from './entities.js';
import { planet } from './planets.js';
import { sectors } from './sector.js';
import { wake } from './effects.js';
import { gauge } from './gauge.js';
import { duration } from './burn.js';
import { brass, button, ellipse, glow, label, line, muted, panel } from './ink.js';

function launch(c, run, targets) {
  const next = sectors[(sectors.indexOf(run.sector)+1)%sectors.length];
  planet(c,run.sector.id === 'reach' ? 'gas' : 'ice',555,217,137);
  glow(c, 251, 252, 115, '#8ad5e765');
  wake(c, 255, 264, 150, true);
  cutter(c, 255, 260, 1.65, -.25);
  label(c, 'FARLEDGER', 36, 80, 66, brass, 'left', 'serif');
  label(c, 'SURVEY · '+run.sector.name.toUpperCase(), 40, 137, 21);
  label(c, '12 SOLS · +15 PER SYSTEM SCANNED', 40, 169, 18, muted);
  button(c, targets, 'CHART '+next.name.toUpperCase(), 40, 189, 284, 'sector', next.id);
  panel(c, 30, 330, 708, 120);
  label(c, 'HOME FUEL IS SEALED', 48, 352, 23, brass);
  label(c, 'The last berth takes a discovery or a fuel pod.', 48, 381, 18);
  button(c, targets, 'LAUNCH · EMPTY BERTH', 48, 402, 299, 'launch');
  button(c, targets, 'LAUNCH · POD +8 FUEL', 365, 402, 346, 'launch', 'pod');
}

function burn(c, run) {
  const { flight } = run;
  const x = 232 + flight.time/duration*286;
  const y = 230 + Math.max(-1, Math.min(1, flight.drift))*59;
  for (let i = 0; i < 15; i++) {
    const sx = (i*123 - flight.time*(flight.thrust ? 211 : 94) + 1000) % 800;
    const sy = 90 + i*71 % 238;
    line(c, [[sx,sy],[sx+38+i*3,sy-6]], '#a1c9e879', 1.4);
  }
  wake(c,x,y,flight.thrust ? 158 : 96,flight.thrust);
  cutter(c,x,y,1.46,-.14);
  label(c, 'TRANSIT BURN', 34, 45, 35, brass, 'left', 'serif');
  label(c, 'HOLD SPACE TO THRUST · RELEASE TO COAST', 34, 81, 20);
  panel(c, 35, 351, 329, 87);
  label(c, 'KEEP THE NEEDLE CENTRED', 200, 375, 18, brass, 'center');
  line(c, [[63,411],[334,411]], '#8f87ab', 2);
  line(c, [[174,411],[226,411]], brass, 7);
  ellipse(c, 200+Math.max(-132,Math.min(132,flight.drift*130)),411,8,8,'#dcf4fb');
  gauge(c, { fuel:run.fuel, home:flight.quote.home.fuel, broken:run.broken }, 405, 359, 329);
}

export function makeRenderer(canvas) {
  const c = canvas.getContext('2d');
  const sky = makeSky();
  return (run, compact = false) => {
    const targets = [];
    sky(c,run.sector.seed,run.time,run.flight ? 2 : 1);
    if (run.view === 'launch') launch(c, run, targets);
    if (run.view === 'chart') drawChart(c, run, targets, compact);
    if (run.view === 'system') drawSystem(c, run, targets, compact);
    if (run.view === 'burn') burn(c, run);
    if (run.view === 'log' || run.view === 'debrief') drawLedger(c, run, targets, compact);
    return targets;
  };
}
