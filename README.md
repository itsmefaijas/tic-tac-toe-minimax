# Unbeatable Tic-Tac-Toe

Play tic-tac-toe against a computer that uses the minimax algorithm. On hard it can never lose, and the small score on every empty square shows exactly why it picks the move it does. A friendly way to learn how game AI searches ahead.

**Live demo:** https://itsmefaijas.github.io/tic-tac-toe-minimax/

## Features

- Hard (unbeatable), medium and easy computer, or two players on one device
- Bigger boards: 4 × 4 and 5 × 5 with four in a row, where the computer looks ahead and estimates open lines
- Misère rule: make a line and you lose
- A coach that tells you when your move turned a draw into a loss, and a hint that highlights the best square
- Replay the finished game move by move
- Play first as X or second as O
- Minimax score shown on every empty square (W3 = win in 3, L2 = loss in 2, 0 = draw) with the number of positions checked
- Undo, running score saved in your browser
- The tests play the hard computer against every possible sequence of opponent moves and confirm it never loses

## Use the engine

```js
const TTT = require('./ttt.js');
TTT.choose(['X', 'X', '', 'O', '', '', '', '', ''], 'O', 'hard').move; // 2 (blocks)
TTT.Game(5, 4).choose(board25, 'O', 'hard');           // 5 × 5, four in a row
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas · AutoTechServe
