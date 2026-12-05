import { forecast, homeRoute } from './rules.js';
import { capacity, slots } from './cargo.js';
import { siteActions } from './operations.js';
import { canFly } from './world.js';
import { cutter, relay, wreck } from './entities.js';
import { planet } from './planets.js';
import { corona, discoveryBanner, sweepRing, wake } from './effects.js';
import { gauge, sealEmblem } from './gauge.js';
import { brass, button, ellipse, label, line, muted, panel } from './ink.js';

const classes = {
  rock: 'ROCKY WORLD', ice: 'ICE WORLD', gas: 'GAS GIANT',
  garden: 'GARDEN WORLD', wreck: 'DERELICT', signal: 'ANOMALY', volcanic: 'VOLCANIC WORLD', station: 'RELAY STATION',
};

export function drawSystem(c, run, targets, compact) {
  const system = run.sector.byId[run.at];
  const site = system.sites.find(entry => entry.id === run.site);
  const seen = run.scanned.has(site.id);
  const actions = siteActions(run, site, !canFly(run));
  const salvage = compact && site.id === 'wreck';
  const garden = compact && site.type === 'garden';
  const home = homeRoute(run.at, run.sol, run.visible, run.sector).fuel;

  corona(c,47,151,20);
  for (const [i, other] of system.sites.filter(entry => entry !== site).entries()) {
    if (salvage) break;
    const eye = run.scanned.has(other.id);
    if (other.type === 'wreck') wreck(c, 651, 120+i*64, .28, eye);
    else if (other.type === 'station') relay(c,651,120+i*64,28,eye);
    else planet(c, other.type, 651, 120+i*64, 25, eye);
  }
  if (site.type === 'wreck') wreck(c, 417, 210, salvage ? 1.78 : 1.44, seen);
  else if (site.type === 'station') relay(c,446,205,139,seen);
  else {
    const radius = garden ? 142 : 119;
    const resolving = seen && run.sweep?.site === site.id && !run.sweep.ping && run.sweep.age < 1.55;
    planet(c, site.type, 446, 205, radius, seen && !resolving);
    if (resolving) {
      c.save();
      const sweep = 42+run.sweep.age*196;
      ellipse(c, 211, 260, sweep, sweep*.64, '#0000', -.21);
      c.clip();
      planet(c, site.type, 446, 205, radius, true);
      c.restore();
    }
  }
  wake(c, 211, 268, run.parkingAU ? 125 : 75, false);
  if (run.sweep?.site === site.id) sweepRing(c, 211, 260, run.sweep.age, run.sweep.staticBurst, run.sweep.ping);
  cutter(c, 211, 259, 1.18, -.18);
  sealEmblem(c, 732, 75, run.broken);

  if (garden) {
    discoveryBanner(c, 'FOUND · A GARDEN WORLD', 384, 44);
    label(c, 'VESK PRIME', 43, 109, 39, brass, 'left', 'serif');
    label(c, 'PARKING −1 FUEL · '+run.parkingAU.toFixed(1)+' AU DRIFT', 27, 326, 23, muted);
    panel(c, 27, 348, 714, 43);
    label(c, 'LAND · 1 SOL · 1 SLOT · +120', 384, 369, 30, brass, 'center');
    gauge(c, { fuel:run.fuel, home, broken:run.broken }, 431, 397, 310);
    return;
  }
  if (salvage) {
    label(c, 'THE DRIFT · '+forecast(run), 384, 36, 28, '#e1d2fe', 'center');
    label(c, 'THE CARROW', 36, 103, 46, brass, 'left', 'serif');
    label(c, 'CORE +90 · 1 SLOT / TANKS +6 · 1 SOL', 384, 349, 28, brass, 'center');
    for (let i = 0; i < capacity; i++) {
      const x = 282+i*36;
      line(c, [[x,304],[x+23,304],[x+23,325],[x,325],[x,304]], brass, 2);
      if (i < slots(run)) {
        c.fillStyle = i === capacity-1 ? '#e5b957' : '#8b7653';
        c.fillRect(x+4,308,15,13);
      }
    }
    const labels = { core:'SWAP ORE', tanks:'DRAIN TANKS', both:'JETTISON · BOTH' };
    actions.forEach((action,i) => button(c, targets, labels[action.id], 25+i*242, 393, 234, 'work', action.id, { size:24, height:55 }));
    return;
  }
  label(c, system.name.toUpperCase()+' · SOL '+run.sol+'/12', 26, 31, 27, brass, 'left', 'serif');
  label(c, 'THE DRIFT · '+forecast(run), 744, 31, 18, '#e1d2fe', 'right');
  label(c, (seen ? site.name : 'UNRESOLVED · '+site.au+' AU').toUpperCase(), 26, 85, 27, brass);
  const detail = seen ? classes[site.type] : 'POSSIBLE '+classes[site.type]+' · PING OR SCAN';
  label(c, detail+'  ·  '+slots(run)+'/6 HOLD', 26, 114, 18, muted);
  if (seen && site.type === 'garden' && !run.sweep?.ping && run.sweep?.age < 1.55) {
    discoveryBanner(c, run.message.toUpperCase(), 384, 316);
  } else label(c, run.message.toUpperCase(), 26, 329, 18);
  system.sites.forEach((entry, i) => button(c, targets, entry.id === site.id ? 'BODY '+(i+1)+' ◆' : 'BODY '+(i+1), 26+i*117, 345, 110, 'site', entry.id));
  if (!seen) {
    button(c, targets, 'PING', 26, 388, 75, 'ping');
    button(c, targets, 'SCAN · '+run.charges+' LEFT', 108, 388, 162, 'scan', undefined, { disabled: !run.charges });
  }
  actions.forEach((action,i) => {
    const width = actions.length > 1 ? 233 : 398;
    const y = actions.length > 1 || seen ? 387 : 429;
    button(c, targets, action.label, actions.length > 1 || seen ? 26+i*239 : 299, y, width, 'work', action.id, {
      size:16, disabled:action.disabled || run.sol >= 12,
    });
  });
  gauge(c, { fuel:run.fuel, home, broken:run.broken }, 434, actions.length > 1 ? 303 : 348, 309);
  button(c, targets, 'CHART  ESC', 26, 432, 137, 'chart');
  button(c, targets, 'LOG  L', 171, 432, 110, 'log');
}
