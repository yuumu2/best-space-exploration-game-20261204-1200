import { exits, HOME, sectors } from './sector.js';
import { advance, charter } from './charter.js';
import { lanePrice, quote } from './rules.js';
import { beginBurn, burnResult, steerBurn } from './burn.js';
import { scanSystem } from './scan.js';
import { workSite } from './operations.js';
import { jettison, loadPod } from './cargo.js';
import { closeLedger } from './debrief.js';

export function createRun(sector = sectors[0]) {
  return {
    sector, at: HOME, sol: 0, fuel: 19, hull: 30, charges: 6, broken: false,
    visible: new Set(sector.stars.filter(star => !star.hidden).map(star => star.id)),
    surveyed: new Set(), scanned: new Set(), worked: new Set(), hold: [], log: [],
    view: 'launch', target: null, site: null, message: '', flight: null,
    time: 0, sweep: null, parkingAU: 0, clean: false, result: null, logPage: 0,
  };
}

export function localRescue(run) {
  return run.sector.byId[run.at].sites.find(site => site.finds.some(id =>
    (id === 'scoop' || id === 'tanks') && !run.worked.has(site.id + '/' + id)));
}

export function canFly(run) {
  return exits(run.at, run.visible, run.sector).some(({ lane }) => lanePrice(lane, run.sol).minimum <= run.fuel);
}

function checkEnd(run, cause) {
  if (run.hull <= 0) closeLedger(run, 'broken', cause, 'Keep hull in hand for storm crossings.');
  else if (run.at !== HOME && run.sol >= charter.deadline) {
    closeLedger(run, 'expired', 'SURVEY charter expired away from home.', 'Leave at least one sol for each return hop.');
  } else if (run.at !== HOME && !canFly(run)) {
    const rescue = localRescue(run);
    if (rescue) {
      run.view = 'system';
      run.site = rescue.id;
      run.message = 'NO JUMP · LOCAL FUEL AVAILABLE';
    } else closeLedger(run, 'drifting', cause, 'Leave before the Drift closes the lane.');
  }
}

export function tick(run, dt, thrust = false) {
  run.time += dt;
  if (run.sweep) run.sweep.age += dt;
  if (!run.flight || !steerBurn(run.flight, dt, thrust)) return;
  const { quote: leg } = run.flight;
  const burn = burnResult(run.flight);
  const cause = run.sector.byId[run.at].name + ' → ' + run.sector.byId[leg.to].name + ' · sol ' + run.sol;
  run.flight = null;
  if (burn.cost > run.fuel) {
    run.fuel = 0;
    closeLedger(run, 'drifting', 'Fuel ran out on ' + cause, 'Budget the guaranteed burn or fly centred.');
    return;
  }
  run.fuel -= burn.cost;
  run.hull -= leg.hull;
  advance(run);
  run.at = leg.to;
  run.view = run.at === HOME ? 'chart' : 'system';
  run.target = null;
  run.site = run.sector.byId[run.at].sites[0]?.id ?? null;
  run.sweep = null;
  run.parkingAU = burn.parking ? 0.4 : 0;
  run.clean = burn.clean;
  run.message = burn.parking ? 'PARKING BURN −1' : burn.clean ? 'CLEAN BURN −1' : 'STANDARD BURN';
  checkEnd(run, cause);
}

export function act(run, action, value) {
  if (action === 'restart' && run.result) {
    Object.assign(run, createRun(run.sector));
    return true;
  }
  if (action === 'log' && !run.flight && run.view !== 'launch') {
    run.view = run.view === 'log' ? (run.result ? 'debrief' : 'chart') : 'log';
    run.logPage = 0;
    return true;
  }
  if (action === 'page' && run.view === 'log') {
    run.logPage = Math.max(0, Math.min(Math.ceil(run.log.length / 4) - 1, run.logPage + value));
    return true;
  }
  if (action === 'chart' && !run.flight && run.view !== 'launch') {
    run.view = run.result ? 'debrief' : 'chart';
    run.target = null;
    return true;
  }
  if (run.flight || run.result) return false;
  if (action === 'sector' && run.view === 'launch') {
    const sector = sectors.find(entry => entry.id === value);
    if (!sector) return false;
    Object.assign(run, createRun(sector));
    return true;
  }
  if (action === 'launch' && run.view === 'launch') {
    if (value === 'pod') loadPod(run);
    run.view = 'chart';
    return true;
  }
  if (run.view === 'launch') return false;
  if (action === 'plot' && run.view === 'chart' && quote(run, value)) {
    run.target = value;
    return true;
  }
  if (action === 'jump' && run.view === 'chart' && run.sol < charter.deadline) {
    const leg = quote(run, run.target);
    if (!leg || leg.minimum > run.fuel || (leg.sealed && value !== 'break')) return false;
    if (leg.sealed) run.broken = true;
    beginBurn(run, leg);
    return true;
  }
  if (action === 'bank' && run.at === HOME && run.sol > 0) {
    closeLedger(run, 'banked', 'Returned under your own power.', '');
    return true;
  }
  if (action === 'wait' && run.sol < charter.deadline && run.view === 'chart') {
    advance(run);
    run.sweep = null;
    run.message = 'HELD ORBIT FOR 1 SOL';
    checkEnd(run, 'The Drift closed the last affordable lane at ' + run.sector.byId[run.at].name + '.');
    return true;
  }
  if (action === 'jettison' && run.view === 'log') return jettison(run, value);
  if (action === 'system' && run.sector.byId[run.at].sites.length) {
    run.view = 'system';
    return true;
  }
  if (run.view !== 'system') return false;
  const sites = run.sector.byId[run.at].sites;
  if (action === 'site' && sites.some(site => site.id === value)) {
    run.site = value;
    run.sweep = null;
    return true;
  }
  const site = sites.find(site => site.id === run.site);
  if (action === 'scan' || action === 'ping') return scanSystem(run, site, action === 'ping');
  if (action === 'work' && run.sol < charter.deadline && workSite(run, site, value, !canFly(run))) {
    checkEnd(run, 'After site work at ' + run.sector.byId[run.at].name + ', sol ' + run.sol + '.');
    return true;
  }
  return false;
}
