import { finds } from './finds.js';

export function record(run, id) {
  const entry = { ...finds[id], id, sol: run.sol, star: run.sector.byId[run.at].name };
  run.log.push(entry);
  return entry;
}

export function census(run) {
  const possible = new Set(run.sector.stars.flatMap(star => star.sites.flatMap(site => site.finds)));
  return {
    possible,
    found: new Set(run.log.map(entry => entry.id)),
    total: possible.size,
    chart: Math.floor(100 * run.surveyed.size / (run.sector.stars.length - 1)),
  };
}
