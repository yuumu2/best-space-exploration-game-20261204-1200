import { advance } from './charter.js';
import { capacity, jettison, slots } from './cargo.js';
import { finds } from './finds.js';
import { record } from './log.js';

const typeLabel = {
  rock: 'SAMPLE', ice: 'SAMPLE', gas: 'SCOOP', wreck: 'SALVAGE',
  garden: 'LAND', signal: 'INTERPRET', volcanic: 'CORE', station: 'DOCK',
};

export function siteActions(run, site, emergency = false) {
  if (!site) return [];
  const surveyed = run.scanned.has(site.id);
  if (!surveyed && !(emergency && ['gas', 'wreck'].includes(site.type))) return [];
  const done = id => run.worked.has(site.id + '/' + id);
  if (site.id === 'wreck') {
    const ore = run.hold.some(item => item.id === 'ore');
    const full = slots(run) === capacity;
    const actions = [];
    if (surveyed && !done('core') && (!full || ore)) actions.push({
      id: 'core', label: full ? 'SWAP ORE FOR CORE' : 'TAKE CORE +90',
      yields: ['core'], drop: full ? 'ore' : null, sols: 0,
    });
    if (!done('tanks') && (!done('core') || emergency)) actions.push({ id: 'tanks', label: 'DRAIN +6 · 1 SOL', yields: ['tanks'], sols: 1 });
    if (surveyed && full && ore && !done('core') && !done('tanks')) actions.push({
      id: 'both', label: 'JETTISON ORE · BOTH', yields: ['core', 'tanks'], drop: 'ore', sols: 1,
    });
    return actions;
  }
  if (!surveyed && site.type !== 'gas') return [];
  if (done(site.finds[0])) return [];
  const needsSlot = site.finds.some(id => finds[id].value);
  const full = needsSlot && slots(run) >= capacity;
  const reward = finds[site.finds[0]];
  const price = [reward.value ? '+' + reward.value : reward.fuel ? '+' + reward.fuel + ' FUEL' : '', '1 SOL'];
  if (reward.charges) price.unshift('+'+reward.charges+' SCANS');
  if (site.type === 'gas') price.push('−5 HULL');
  return [{
    id: 'work', label: full ? 'HOLD FULL · OPEN LOG TO JETTISON' : [typeLabel[site.type], ...price].filter(Boolean).join(' · '),
    disabled: full, yields: site.finds, sols: 1, hull: site.type === 'gas' ? 5 : 0,
  }];
}

export function workSite(run, site, id, emergency) {
  const action = siteActions(run, site, emergency).find(option => option.id === id && !option.disabled);
  if (!action) return false;
  if (action.drop) jettison(run, action.drop);
  if (action.sols) advance(run);
  run.hull -= action.hull ?? 0;
  for (const id of action.yields) {
    const entry = record(run, id);
    run.worked.add(site.id + '/' + id);
    if (entry.value) run.hold.push(entry);
    if (entry.reveal) run.visible.add(entry.reveal);
    run.fuel = Math.min(36, run.fuel + (entry.fuel ?? 0));
    run.charges = Math.min(6, run.charges + (entry.charges ?? 0));
    run.message = entry.name;
  }
  return true;
}
