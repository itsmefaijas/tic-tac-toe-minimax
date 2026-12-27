const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../ttt.js');
const B = s => s.split('').map(c => c === '.' ? '' : c);
test('results', () => {
  assert.deepEqual(T.result(B('XXX......')), { winner: 'X', line: [0, 1, 2] });
  assert.equal(T.result(B('XOXXOOOXX')).winner, 'draw'); assert.equal(T.result(B('.........')).winner, null);
});
test('takes wins and blocks', () => {
  assert.equal(T.choose(B('OO.XX....'), 'O', 'hard').move, 2);
  assert.equal(T.choose(B('XX.O.....'), 'O', 'hard').move, 2);
  assert.equal(T.scores(B('OO.XX....'), 'O').scores[2], 9);
  assert.equal(T.explain(9), 'win in 2 moves'); assert.equal(T.explain(10), 'win in 1 move'); assert.equal(T.explain(0), 'draw');
});
function neverLoses(ai, aiFirst) {
  let games = 0;
  (function play(b, turn) {
    const r = T.result(b); if (r.winner) { assert.notEqual(r.winner, T.other(ai), 'AI lost: ' + b.join(',')); games++; return; }
    if (turn === ai) { const m = T.choose(b, ai, 'hard', () => 0).move; b[m] = ai; play(b, T.other(turn)); b[m] = ''; }
    else for (const m of T.free(b)) { b[m] = turn; play(b, T.other(turn)); b[m] = ''; }
  })(Array(9).fill(''), aiFirst ? ai : T.other(ai));
  return games;
}
test('hard level never loses against every possible opponent', () => {
  assert.ok(neverLoses('O', false) > 100); assert.ok(neverLoses('X', true) > 20);
});
function neverLosesG(G, ai, aiFirst) {
  let games = 0;
  (function play(b, turn) {
    const r = G.result(b); if (r.winner) { assert.notEqual(r.winner, T.other(ai), 'AI lost: ' + b.join(',')); games++; return; }
    if (turn === ai) { const m = G.choose(b, ai, 'hard', () => 0).move; b[m] = ai; play(b, T.other(turn)); b[m] = ''; }
    else for (const m of G.free(b)) { b[m] = turn; play(b, T.other(turn)); b[m] = ''; }
  })(Array(9).fill(''), aiFirst ? ai : T.other(ai));
  return games;
}
test('general game on 3x3 and misère never loses', () => {
  const G = T.Game(3, 3); assert.equal(G.lines.length, 8); assert.ok(neverLosesG(G, 'O', false) > 100); assert.ok(neverLosesG(G, 'X', true) > 20);
  const M = T.Game(3, 3, true); assert.equal(M.result(B('XXX......')).winner, 'O'); assert.ok(neverLosesG(M, 'O', false) > 50); assert.ok(neverLosesG(M, 'X', true) > 10);
});
test('bigger boards take wins and block', () => {
  const G4 = T.Game(4, 4); assert.equal(G4.lines.length, 10);
  const b = Array(16).fill(''); [0, 1, 2].forEach(i => b[i] = 'O'); [4, 5, 6].forEach(i => b[i] = 'X');
  assert.equal(G4.choose(b, 'O', 'hard').move, 3); assert.equal(G4.choose(b, 'X', 'hard').move, 7); b[4] = ''; assert.equal(G4.choose(b, 'X', 'hard').move, 3);
  const G5 = T.Game(5, 4); assert.equal(G5.lines.length, 28);
  const c = Array(25).fill(''); [6, 7, 8].forEach(i => c[i] = 'X'); c[0] = 'O'; c[5] = 'O';
  assert.equal(G5.choose(c, 'O', 'hard', () => 0.3).move, 9);
});
test('meaning and judge', () => {
  assert.equal(T.meaning(99).text, 'win in 1 move'); assert.equal(T.meaning(-97).short, 'L3'); assert.equal(T.meaning(0).kind, 'even'); assert.equal(T.meaning(12).kind, 'better');
  assert.equal(T.judge({ 0: 0, 1: -96 }, 1).ok, false); assert.equal(T.judge({ 0: 0, 1: 0 }, 1).ok, true); assert.equal(T.judge({ 0: 99, 1: 97 }, 1).text, 'Fine, but a quicker or stronger move was there.');
});
