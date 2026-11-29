import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateSpinEasing,
  evaluateSpinVelocity,
  parseParticipants,
  pickWinnerIndex,
  shuffleList,
} from '../src/roulette-logic.js';

test('parseParticipants handles Outlook/Gmail wrapped lists and deduplicates', () => {
  const input =
    '(CAMILLE LAURENT <camille.laurent@equipe.fr>, Lucas MOREAU <lucas.moreau@equipe.fr>, Lucas MOREAU <lucas.moreau@equipe.fr>)';
  const list = parseParticipants(input);
  assert.equal(list.length, 2);
  assert.equal(list[0].label, 'Camille');
  assert.equal(list[1].label, 'Lucas');
});

test('parseParticipants disambiguates identical first names using last-name initial', () => {
  const input =
    'Alice Martin <alice.m@corp.fr>, Alice Bernard <alice.b@corp.fr>, jean-luc.picard@corp.fr';
  const list = parseParticipants(input);
  assert.deepEqual(
    list.map((p) => p.label),
    ['Alice M.', 'Alice B.', 'Jean-Luc']
  );
});

test('parseParticipants handles Last, First <email> and external tags', () => {
  const input =
    'Girard, Thomas (Externe) <thomas.girard@corp.fr>\nBenali, Inès [Guest] <ines.benali@corp.fr>';
  const list = parseParticipants(input);
  assert.deepEqual(
    list.map((p) => p.label),
    ['Thomas', 'Inès']
  );
});

test('pickWinnerIndex maps 12 o-clock pointer accurately across rotations', () => {
  // With 4 slices (each PI/2), pointer sits at 3PI/2 (12 o'clock):
  // rotation = 0 -> slice 3 covers [3PI/2, 2PI]
  assert.equal(pickWinnerIndex(0, 4), 3);
  // Rotating clockwise by +PI/4 shifts slice 2 [5PI/4, 7PI/4] over 3PI/2
  assert.equal(pickWinnerIndex(Math.PI / 4, 4), 2);
  // Rotating clockwise by +3PI/4 shifts slice 1 [3PI/4, 5PI/4]? Wait: [PI/2+3PI/4=5PI/4, 7PI/4] -> slice 1
  assert.equal(pickWinnerIndex(0.75 * Math.PI, 4), 1);
  // Rotating clockwise by +1.25*PI shifts slice 0 [1.25*PI, 1.75*PI] directly under 1.5*PI
  assert.equal(pickWinnerIndex(1.25 * Math.PI, 4), 0);
  // Multi-turn consistency (10 full turns - 0.1 rad -> slice 3 covers [1.5PI-0.1, 2PI-0.1])
  assert.equal(pickWinnerIndex(Math.PI * 20 - 0.1, 4), 3);
  // Empty and single-item edge cases
  assert.equal(pickWinnerIndex(1.2, 0), -1);
  assert.equal(pickWinnerIndex(5.7, 1), 0);
});

test('shuffleList preserves all elements without mutating source', () => {
  const src = ['A', 'B', 'C', 'D'];
  let seed = 0.25;
  const rng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const out = shuffleList(src, rng);
  assert.deepEqual(src, ['A', 'B', 'C', 'D']);
  assert.deepEqual([...out].sort(), ['A', 'B', 'C', 'D']);
});

test('evaluateSpinEasing accelerates progressively at start and decelerates smoothly at stop', () => {
  assert.equal(evaluateSpinEasing(0), 0);
  assert.equal(evaluateSpinEasing(1), 1);

  // Strictly monotonic across 0..1
  let prev = 0;
  for (let i = 1; i <= 40; i += 1) {
    const val = evaluateSpinEasing(i / 40);
    assert.ok(val > prev, `Expected easing to increase at step ${i}`);
    prev = val;
  }

  // Progressive ramp-up: velocity near start is much slower than peak velocity
  const vStart = evaluateSpinVelocity(0.03);
  const vPeak = evaluateSpinVelocity(0.25);
  assert.ok(
    vStart < vPeak * 0.5,
    `Expected progressive acceleration (${vStart} < ${vPeak * 0.5})`
  );

  // Natural deceleration: velocity near end drops smoothly toward zero
  const vMid = evaluateSpinVelocity(0.5);
  const vLate = evaluateSpinVelocity(0.92);
  assert.ok(
    vLate < vMid * 0.35,
    `Expected natural deceleration (${vLate} < ${vMid * 0.35})`
  );
});

 test('same first name and initial remain distinguishable',()=>{
 const list=parseParticipants('Alice Martin <alice.m@corp.fr>, Alice Moreau <alice.mo@corp.fr>');
 assert.equal(list.length,2);
 assert.equal(new Set(list.map(p=>p.label)).size,2);
 });
