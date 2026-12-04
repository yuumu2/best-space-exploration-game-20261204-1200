import { chartDecision, command, discoveryRescue, gardenArrival, inspect } from './replays.js';

export function stageShot(name) {
  if (name === 'chart') return chartDecision();
  if (name === 'scan') return gardenArrival();
  if (name === 'ledger') return discoveryRescue();
  if (name === 'derelict') {
    const run = chartDecision();
    command(run, 'wait');
    command(run, 'system');
    inspect(run, 'wreck');
    return run;
  }
  return null;
}
