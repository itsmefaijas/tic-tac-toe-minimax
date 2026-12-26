(function () {
  'use strict';
  var T = window.TTT, $ = function (id) { return document.getElementById(id); }, b, turn, over, history, KEY = 'ttt-score', score = { X: 0, O: 0, draw: 0 }, thinking = null;
  try { score = JSON.parse(localStorage.getItem(KEY)) || score; } catch (e) {}
  for (var i = 0; i < 9; i++) { var c = document.createElement('button'); c.type = 'button'; c.dataset.i = i; c.setAttribute('aria-label', 'Square ' + (i + 1)); $('board').appendChild(c); }
  var cells = $('board').children;
  function vsComputer() { return $('level').value !== 'human'; }
  function ai() { return T.other($('side').value); }
  function render(lastScores) {
    var r = T.result(b), sc = $('show').checked && !over ? (lastScores || T.scores(b, turn)) : null;
    for (var i = 0; i < 9; i++) {
      var c = cells[i]; c.textContent = b[i]; c.className = b[i] + (r.line && r.line.indexOf(i) >= 0 ? ' win' : ''); c.disabled = !!b[i] || over || (vsComputer() && turn === ai());
      if (!b[i] && sc && sc.scores[i] !== undefined) { var s = document.createElement('small'), v = sc.scores[i]; s.textContent = (v > 0 ? '+' : '') + v; s.className = v > 0 ? 'pos' : v < 0 ? 'neg' : ''; s.title = turn + ' would ' + T.explain(v); c.appendChild(s); }
    }
    if (sc) $('nodes').textContent = 'Positions checked for this turn: ' + sc.nodes + '.';
    $('sX').textContent = score.X; $('sO').textContent = score.O; $('sD').textContent = score.draw; $('undo').disabled = !history.length;
  }
  function finish(r) {
    over = true; score[r.winner === 'draw' ? 'draw' : r.winner]++; try { localStorage.setItem(KEY, JSON.stringify(score)); } catch (e) {}
    $('msg').textContent = r.winner === 'draw' ? "It's a draw. With perfect play, tic-tac-toe always is." : vsComputer() ? (r.winner === $('side').value ? 'You won!' : 'The computer won.') : r.winner + ' wins!';
  }
  function play(i) {
    if (over || b[i]) return; history.push(b.slice()); b[i] = turn; turn = T.other(turn);
    var r = T.result(b); if (r.winner) { finish(r); render(); return; }
    $('msg').textContent = vsComputer() ? (turn === ai() ? 'Computer is thinking…' : 'Your turn (' + turn + ').') : turn + ' to play.';
    render();
    if (vsComputer() && turn === ai()) thinking = setTimeout(function () { var c = T.choose(b, ai(), $('level').value); turn === ai() && playAI(c); }, 350);
  }
  function playAI(c) { b[c.move] = turn; turn = T.other(turn); var r = T.result(b); if (r.winner) finish(r); else $('msg').textContent = 'Your turn (' + turn + '). The computer expects to ' + T.explain(c.best) + '.'; render(); }
  function newGame() {
    clearTimeout(thinking); b = Array(9).fill(''); turn = 'X'; over = false; history = []; $('msg').textContent = vsComputer() ? ($('side').value === 'X' ? 'Your turn (X).' : 'Computer is thinking…') : 'X to play.';
    render(); if (vsComputer() && ai() === 'X') thinking = setTimeout(function () { playAI(T.choose(b, 'X', $('level').value)); }, 350);
  }
  $('board').addEventListener('click', function (e) { var c = e.target.closest('button'); if (c) play(+c.dataset.i); });
  $('again').onclick = newGame; ['level', 'side'].forEach(function (k) { $(k).onchange = newGame; }); $('show').onchange = function () { render(); };
  $('undo').onclick = function () { clearTimeout(thinking); if (!history.length) return; b = history.pop(); turn = b.filter(Boolean).length % 2 ? 'O' : 'X'; if (vsComputer() && turn === ai() && history.length) { b = history.pop(); turn = b.filter(Boolean).length % 2 ? 'O' : 'X'; } over = false; $('msg').textContent = 'Move taken back.'; render(); };
  $('reset').onclick = function () { score = { X: 0, O: 0, draw: 0 }; try { localStorage.setItem(KEY, JSON.stringify(score)); } catch (e) {} render(); };
  newGame();
})();
