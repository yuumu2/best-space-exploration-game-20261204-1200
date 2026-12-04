import { byId } from './sector.js';
import { inBand } from './drift.js';

export function scanSystem(run, site, ping = false) {
  if (!site) return false;
  if (!ping && (run.charges === 0 || run.scanned.has(site.id))) return false;
  const staticBurst = !ping && inBand(byId[run.at].lane, run.sol);
  if (!ping) run.charges -= 1;
  run.sweep = { age: 0, site: site.id, staticBurst, ping };
  if (staticBurst) run.message = 'STATIC · WAIT FOR THE DRIFT TO PASS';
  else if (ping) run.message = 'ECHO · ' + site.au + ' AU';
  else {
    run.scanned.add(site.id);
    run.surveyed.add(run.at);
    if (site.type === 'garden') run.message = 'FOUND · A GARDEN WORLD';
    else run.message = site.name + ' resolved';
  }
  return true;
}
