import { exits, HOME } from './sector.js';
import { forecast, homeRoute, quote } from './rules.js';
import { front } from './drift.js';
import { cutter } from './entities.js';
import { corona, wake } from './effects.js';
import { planet } from './planets.js';
import { sealEmblem, gauge } from './gauge.js';
import { brass, button, ellipse, glow, green, label, line, muted, panel, polygon } from './ink.js';
import { charter } from './charter.js';
import { holdValue } from './cargo.js';

function storm(c, sol) {
  if (front(sol) < 0) return;
  const lane = front(sol);
  const x = 58 + lane*110;
  const tail = Math.max(0, x-330);
  const edge = [[x,62],[x+26,117],[x+6,160],[x+29,200],[x+8,245],[x+34,293]];
  c.save();
  const haze = c.createLinearGradient(tail,0,x+34,0);
  haze.addColorStop(0,'#62409a30');
  haze.addColorStop(1,'#a986ef97');
  polygon(c, [[tail,62], ...edge, [tail,293]], haze);
  c.clip();
  for (let i = -250; i < x+260; i += 14) line(c, [[i,293],[i+225,62]], '#b59bed68', 2);
  for (let col = tail+12; col < x; col += 23) {
    line(c,[[col,62],[col,293]],'#d6c2fa42',1);
  }
  c.restore();
  c.save();
  c.shadowColor = '#b491f4';
  c.shadowBlur = 13;
  line(c, edge, '#c8adff', 3);
  c.restore();
  for (let y = 96; y < 284; y += 43) {
    const p = x+36;
    line(c, [[p,y-7],[p+7,y],[p,y+7]], '#c8adff', 2);
  }
}

function map(c, run, leg, route, targets, compact) {
  const { byId, lanes, stars } = run.sector;
  const coordinates = id => {
    const star = byId[id];
    return [star.x, 58+star.y*.73];
  };
  c.save();
  if (compact) {
    c.translate(326,31);
    c.scale(.59,.78);
  }
  for (const r of [83,152,234]) ellipse(c, 360, 194, r*1.42, r*.59, '#a6aad92d', -.16, 1);
  for (const lane of lanes) {
    if (run.visible.has(lane.a) && run.visible.has(lane.b)) {
      line(c, [coordinates(lane.a), coordinates(lane.b)], '#a3a3cf49', 1.3);
    }
  }
  storm(c, run.sol);
  c.setLineDash([9,7]);
  for (const hop of route.path) {
    const from = coordinates(hop.from);
    const to = coordinates(hop.to);
    const midpoint = [(from[0]+to[0])/2, (from[1]+to[1])/2-15];
    line(c, [from, midpoint, to], brass, 2.6);
  }
  c.setLineDash([]);
  if (leg) line(c, [coordinates(run.at), coordinates(leg.to)], brass, 3.2);
  const neighbors = new Set(exits(run.at, run.visible, run.sector).map(exit => exit.to));
  for (const star of stars) {
    if (!run.visible.has(star.id)) continue;
    const [x,y] = coordinates(star.id);
    const important = star.id === HOME || star.id === run.target;
    glow(c, x,y,important ? 36 : 17, important ? '#e5b95760' : '#a6c1ff52');
    ellipse(c,x,y,important ? 6 : 3,important ? 6 : 3,important ? '#fff0ce' : '#ccc6e5');
    if (important || star.hidden) {
      ellipse(c,x,y,star.hidden ? 22 : 12,star.hidden ? 10 : 12, star.hidden ? green : brass, -.27, 1.8);
    }
    if (!compact && (neighbors.has(star.id) || important)) {
      const right = x > 600;
      label(c, star.name, x+(right ? -11 : 10), y-14, 16, important ? brass : muted, right ? 'right' : 'left');
    }
    if (!compact && neighbors.has(star.id)) targets.push({ text: 'Plot ' + star.name, x:x-15,y:y-15,w:32,h:32,action:'plot',value:star.id });
  }
  const [x,y] = coordinates(run.at);
  if (compact) ellipse(c,x,y,8,8,brass,0,2.5);
  else cutter(c,x-28,y+13,.66,-.33);
  c.restore();
}

export function drawChart(c, run, targets, compact) {
  const leg = quote(run, run.target);
  const route = homeRoute(run.at, run.sol, run.visible, run.sector);
  if (!compact) label(c, run.sector.name.toUpperCase(), 25, 31, 34, brass, 'left', 'serif');
  else label(c, 'FARLEDGER', 25, 31, 34, brass, 'left', 'serif');
  label(c, 'THE DRIFT · '+forecast(run), 744, 30, 18, '#e1d2fe', 'right');
  line(c, [[25,57],[744,57]], '#bda66b80');
  map(c, run, leg, leg ? leg.home : route, targets, compact);
  if (compact && leg) {
    corona(c,64,114,14);
    planet(c,'rock',139,210,115);
    c.save();
    c.translate(237,254);
    c.rotate(-.17);
    c.scale(1.49,1.49);
    wake(c,0,0,98,true);
    cutter(c,0,0,1);
    c.restore();

    const receipt = run.log.at(-1);
    label(c, 'LOG '+receipt.sol+' · CAIRN → QUIET STAR', 28, 348, 18, green);
    panel(c, 357, 251, 387, 107);
    label(c, run.sector.byId[leg.to].name.toUpperCase()+' · SHORT '+leg.short, 371, 270, 28, brass);
    label(c, run.fuel+' − '+leg.maximum+' = '+leg.arrival+' / HOME '+leg.home.fuel, 371, 297, 28);
    button(c, targets, 'BREAK THE SEAL', 368, 315, 170, 'jump', 'break');
    button(c, targets, 'TURN BACK · +' + (holdValue(run)+run.surveyed.size*charter.perSystem), 544, 315, 192, 'plot', HOME);
    gauge(c, { fuel:run.fuel, home:leg.home.fuel, broken:run.broken }, 207, 362, 354);
    label(c, 'HOME FUEL IS SEALED · THE NEXT STAR MUST PAY OR YOU DRIFT', 384, 452, 18, brass, 'center');
    return;
  }
  label(c, 'SOL '+run.sol+'/12    HULL '+run.hull+'    SCANS '+run.charges+'    HOLD '+holdValue(run), 26, 316, 18);
  gauge(c, { fuel:run.fuel, home:leg?.home.fuel ?? route.fuel, broken:run.broken }, 26, 337, 306);
  if (leg) {
    panel(c, 348, 330, 396, 84);
    label(c, run.sector.byId[leg.to].name.toUpperCase()+' · '+leg.lane.ly+' LY · '+leg.minimum+'–'+leg.maximum+' FUEL', 359, 349, 18, brass);
    label(c, leg.short ? 'GUARANTEED RETURN SHORT '+leg.short : 'ARRIVAL '+leg.arrival+' · HOME '+leg.home.fuel, 359, 374, 17);
    label(c, leg.hull ? 'STORM CROSSING · −4 HULL' : 'SPACE THROTTLES DURING BURN', 359, 397, 16, muted);
  } else {
    label(c, run.message || 'PLOT A STAR CONNECTED BY A LANE', 351, 360, 18);
    label(c, 'LAST SLOT · POD OR DISCOVERY', 351, 390, 16, muted);
  }
  button(c, targets, 'LOG  L', 26, 431, 91, 'log');
  if (run.at !== HOME) button(c, targets, 'SITES', 125, 431, 89, 'system');
  if (run.sol < 12) button(c, targets, 'WAIT +1 SOL', 221, 431, 142, 'wait');
  if (run.at === HOME && run.sol > 0) button(c, targets, 'BANK SURVEY', 370, 431, 146, 'bank');
  if (leg) button(c, targets, leg.sealed ? 'BREAK SEAL + JUMP' : 'BEGIN BURN', 523, 431, 221, 'jump', leg.sealed ? 'break' : undefined, {
    disabled: run.sol >= 12 || leg.minimum > run.fuel,
  });
  sealEmblem(c, 738, 75, run.broken);
}
