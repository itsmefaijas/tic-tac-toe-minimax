/* Tic-tac-toe with minimax. Browser: window.TTT. Node: require('./ttt.js'). Board: array of 9, values 'X', 'O' or ''. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TTT = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  /** {winner:'X'|'O'|'draw'|null, line} */
  function result(b) { for (var i = 0; i < LINES.length; i++) { var l = LINES[i]; if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { winner: b[l[0]], line: l }; } return { winner: b.every(Boolean) ? 'draw' : null, line: null }; }
  function other(p) { return p === 'X' ? 'O' : 'X'; }
  function free(b) { var o = []; for (var i = 0; i < 9; i++) if (!b[i]) o.push(i); return o; }
  /** score from `me`'s view: +10 - depth win, -10 + depth loss, 0 draw */
  function minimax(b, turn, me, depth, alpha, beta, stats) {
    stats.nodes++; var r = result(b);
    if (r.winner === me) return 10 - depth; if (r.winner === other(me)) return depth - 10; if (r.winner === 'draw') return 0;
    var best = turn === me ? -Infinity : Infinity, moves = free(b);
    for (var k = 0; k < moves.length; k++) {
      b[moves[k]] = turn; var s = minimax(b, other(turn), me, depth + 1, alpha, beta, stats); b[moves[k]] = '';
      if (turn === me) { if (s > best) best = s; if (best > alpha) alpha = best; } else { if (s < best) best = s; if (best < beta) beta = best; }
      if (beta <= alpha) break;
    }
    return best;
  }
  /** score every free square for player `me` (full search, no pruning at the top so every score is exact) */
  function scores(b, me) {
    var out = {}, stats = { nodes: 0 }; b = b.slice();
    free(b).forEach(function (i) { b[i] = me; out[i] = minimax(b, other(me), me, 1, -Infinity, Infinity, stats); b[i] = ''; });
    return { scores: out, nodes: stats.nodes };
  }
  /** choose a move. level: 'easy' (random), 'medium' (best move 60% of the time), 'hard' (always best) */
  function choose(b, me, level, r) {
    r = r || Math.random; var moves = free(b); if (!moves.length) return { move: -1, scores: {}, nodes: 0 };
    var sc = scores(b, me), best = Math.max.apply(null, moves.map(function (m) { return sc.scores[m]; })), top = moves.filter(function (m) { return sc.scores[m] === best; });
    var pickBest = level === 'hard' || (level === 'medium' && r() < 0.6);
    var move = pickBest ? top[Math.floor(r() * top.length)] : moves[Math.floor(r() * moves.length)];
    return { move: move, scores: sc.scores, nodes: sc.nodes, best: best };
  }
  function explain(s) { if (s > 0) return 'win in ' + (11 - s) + ' move' + (11 - s === 1 ? '' : 's'); if (s < 0) return 'lose in ' + (11 + s) + (11 + s === 1 ? ' move' : ' moves'); return 'draw'; }
  return { LINES: LINES, result: result, other: other, free: free, scores: scores, choose: choose, explain: explain };
});
