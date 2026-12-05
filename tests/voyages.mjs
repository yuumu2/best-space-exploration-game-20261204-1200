import assert from 'node:assert/strict';
import { lanePrice, quote } from '../game/src/rules.js';
import { exits } from '../game/src/sector.js';
import { act, canFly, createRun } from '../game/src/world.js';
import { chartDecision, command, discoveryRescue, jump, laneClosure, safeReturn, shoalRelay, shoalSurvey } from '../game/src/replays.js';

const cover = chartDecision();
const bet = quote(cover, 'quiet');
assert.deepEqual([cover.fuel, bet.maximum, bet.arrival, bet.home.fuel, bet.short], [13, 6, 7, 10, 3]);
assert.equal(act(cover, 'jump'), false, 'An unconfirmed reserve burn must be refused');
assert.equal(cover.broken, false);
assert.equal(cover.flight, null);

const safe = safeReturn();
assert.equal(safe.result.kind, 'banked');
assert.equal(safe.result.score, 35);
assert.equal(safe.fuel, 9);
assert.equal(safe.broken, false);
console.log('Safe return: sol 3, 9 fuel, intact seal, 20 finds + 15 survey = 35.');

const rescued = discoveryRescue();
assert.equal(rescued.result.kind, 'banked');
assert.equal(rescued.result.score, 150);
assert.equal(rescued.broken, true);
assert.equal(rescued.fuel, 11);
assert.equal(rescued.hull, 21, 'Scoop and storm crossing both take hull');
assert.ok(rescued.log.some(entry => entry.id === 'scoop'));
const returnLane = exits('quiet', rescued.visible).find(exit => exit.to === 'home').lane;
assert.ok(lanePrice(returnLane, 5).minimum > bet.arrival, 'The return requires the discovery');
console.log('Discovery rescue: sol 6, 11 fuel, broken seal, 120 finds + 30 survey = 150.');

const stranded = laneClosure();
assert.equal(stranded.result.kind, 'drifting');
assert.equal(stranded.sol, 6);
assert.equal(stranded.fuel, 4);
assert.equal(stranded.result.tow, 18);
assert.equal(stranded.result.score, 18);
const finalLane = exits(stranded.at, stranded.visible).find(exit => exit.to === 'morrow').lane;
assert.ok(lanePrice(finalLane, 5).minimum <= stranded.fuel);
assert.ok(!canFly(stranded));
console.log('Forecast failure: sol 6 at Bight, 4 fuel, 36 finds − 18 tow = 18.');

const pod = createRun();
command(pod, 'launch', 'pod');
jump(pod, 'carrow');
command(pod, 'scan');
assert.equal(act(pod, 'work', 'work'), false);
command(pod, 'log');
assert.equal(act(pod, 'jettison', 'pod'), false);
console.log('Cargo: a charter pod occupies the last berth for the voyage.');

const shoal = shoalSurvey();
assert.equal(shoal.sector.id, 'shoal');
assert.equal(shoal.result.kind, 'banked');
assert.equal(shoal.result.score, 51);
assert.equal(shoal.broken, false);
assert.deepEqual(shoal.log.map(entry => entry.id), ['glass']);
const bightExits = exits('bight', shoal.visible, shoal.sector).map(exit => exit.to);
assert.deepEqual(bightExits, ['home', 'sere']);
command(shoal, 'restart');
assert.equal(shoal.sector.id, 'shoal');

const relay = shoalRelay();
assert.equal(relay.at, 'vesper');
assert.equal(relay.sol, 3);
assert.equal(relay.charges, 6);
assert.deepEqual(relay.log.map(entry => entry.id), ['relay']);
assert.equal(act(relay, 'work', 'work'), false);
console.log('Sable Shoal: banked 51 from a volcanic core; docked at the relay and restored two scans.');
