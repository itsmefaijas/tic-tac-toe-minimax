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
