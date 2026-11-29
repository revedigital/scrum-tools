import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPokerSummaryMarkdown,
  calculatePokerResults,
  findNearestFibonacci,
  formatPokerCard,
  sanitizeSessionCode,
} from '../src/poker-logic.js';

test('sanitizeSessionCode normalizes uppercase and strips unsafe characters', () => {
  assert.equal(sanitizeSessionCode(' sprint-14! / test '), 'SPRINT-14TEST');
  assert.equal(sanitizeSessionCode(''), '');
});

test('calculatePokerResults computes Fibonacci average, median, nearest, and consensus', () => {
  const res = calculatePokerResults(
    [
      { userId: 'u1', value: 5 },
      { userId: 'u2', value: 8 },
      { userId: 'u3', value: 5 },
      { userId: 'u4', value: 'coffee' },
    ],
    'fibonacci'
  );
  assert.equal(res.average, 6);
  assert.equal(res.median, 5);
  assert.equal(res.recommended, '5');
  assert.equal(res.consensus, 'close');
  assert.equal(res.totalVotes, 4);

  const unanimous = calculatePokerResults(
    [
      { userId: 'u1', value: 3 },
      { userId: 'u2', value: 3 },
    ],
    'fibonacci'
  );
  assert.equal(unanimous.consensus, 'unanimous');

  const divergent = calculatePokerResults(
    [
      { userId: 'u1', value: 2 },
      { userId: 'u2', value: 13 },
    ],
    'fibonacci'
  );
  assert.equal(divergent.consensus, 'divergent');
  assert.equal(findNearestFibonacci(6.5), 8);
});

test('calculatePokerResults computes T-Shirt majority consensus and distribution', () => {
  const res = calculatePokerResults(
    [
      { userId: 'u1', value: 'M' },
      { userId: 'u2', value: 'M' },
      { userId: 'u3', value: 'L' },
    ],
    'tshirt'
  );
  assert.equal(res.recommended, 'M');
  assert.equal(res.consensus, 'close');
  assert.equal(res.distribution[0].count, 2);
  assert.equal(formatPokerCard('infinity'), '∞');
});

test('buildPokerSummaryMarkdown formats recorded estimates cleanly', () => {
  const md = buildPokerSummaryMarkdown('SPRINT-14', [
    {
      story: 'SCR-142 Paiement 1 clic',
      estimate: '5 pts',
      mode: 'fibonacci',
      votesCount: 4,
      time: '10:15',
    },
  ]);
  assert.ok(md.includes('# Planning Poker — SPRINT-14'));
  assert.ok(md.includes('SCR-142 Paiement 1 clic'));
  assert.ok(md.includes('5 pts'));
});
