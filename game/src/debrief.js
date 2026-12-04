import { holdValue } from './cargo.js';
import { charter } from './charter.js';

export function closeLedger(run, kind, cause, tip) {
  const finds = holdValue(run);
  const bonus = kind === 'banked' ? run.surveyed.size * charter.perSystem : 0;
  const kept = kind === 'banked' ? finds : Math.floor(finds / (kind === 'broken' ? 4 : 2));
  run.result = { kind, finds, bonus, tow: finds - kept, score: kept + bonus, cause, tip };
  run.view = 'debrief';
}
