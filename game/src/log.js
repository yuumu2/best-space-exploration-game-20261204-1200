import { finds } from './finds.js';
import { byId, stars } from './sector.js';

export function record(run, id) {
  const entry = { ...finds[id], id, sol: run.sol, star: byId[run.at].name };
  run.log.push(entry);
  return entry;
}

export function census(run) {
  return {
    found: new Set(run.log.map(entry => entry.id)),
    total: Object.keys(finds).length,
    chart: Math.floor(100 * run.surveyed.size / (stars.length - 1)),
  };
}
