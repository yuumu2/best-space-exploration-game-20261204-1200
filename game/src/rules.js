import { HOME, exits } from './sector.js';
import { charter } from './charter.js';
import { closesIn, inBand } from './drift.js';

export function lanePrice(lane, sol) {
  const storm = inBand(lane.index, sol);
  const base = Math.ceil(lane.ly / 2) * (storm ? 3 : 1);
  return { base, maximum: base + 1, minimum: Math.max(1, base - 1), hull: storm ? 4 : 0 };
}

export function homeRoute(from, sol, visible, sector) {
  const memo = new Map();
  function search(id, time) {
    if (id === HOME) return { fuel: 0, path: [] };
    // Keep pricing an eventual way home even at the charter deadline.
    if (time >= Math.max(sol + 12, charter.deadline)) return { fuel: Infinity, path: [] };
    const key = id + '/' + time;
    if (memo.has(key)) return memo.get(key);
    let best = { fuel: Infinity, path: [] };
    for (const { lane, to } of exits(id, visible, sector)) {
      const next = search(to, time + 1);
      const fuel = lanePrice(lane, time).maximum + next.fuel;
      if (fuel < best.fuel) best = { fuel, path: [{ from: id, to, lane, sol: time }, ...next.path] };
    }
    memo.set(key, best);
    return best;
  }
  return search(from, sol);
}

export function quote(run, to) {
  const leg = exits(run.at, run.visible, run.sector).find(exit => exit.to === to);
  if (!leg) return null;
  const price = lanePrice(leg.lane, run.sol);
  const home = homeRoute(to, run.sol + 1, run.visible, run.sector);
  const current = homeRoute(run.at, run.sol, run.visible, run.sector);
  const arrival = run.fuel - price.maximum;
  // The next guaranteed home hop is itself authorized by the seal.
  const homeward = current.path[0]?.to === to;
  const short = Math.max(0, home.fuel - arrival);
  return { ...leg, ...price, home, arrival, short, sealed: !run.broken && !homeward && short > 0 };
}

export function forecast(run) {
  const direct = exits(run.at, run.visible, run.sector).find(exit => exit.to === HOME);
  const home = direct ?? homeRoute(run.at, run.sol, run.visible, run.sector).path.at(-1);
  if (!home) return 'FRONT ' + Math.max(0, Math.floor(run.sol / 2)) + ' / 6';
  const left = closesIn(home.lane.index, run.sol);
  if (left > 0) return 'HOME LANE CLOSES IN ' + left + (left === 1 ? ' SOL' : ' SOLS');
  return inBand(home.lane.index, run.sol) ? 'HOME LANE CLOSED · ×3 FUEL' : 'HOME LANE CLEAR';
}
