"use client";

import { useState } from "react";

type Mark = "X" | "O";
type Cell = Mark | null;

const wins = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function getWinner(board: Cell[]) {
  for (const line of wins) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { mark: board[a] as Mark, line };
    }
  }
  return null;
}

export default function Home() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<Mark>("X");
  const [score, setScore] = useState({ X: 0, draws: 0, O: 0 });
  const winner = getWinner(board);
  const isDraw = !winner && board.every(Boolean);
  const roundOver = Boolean(winner || isDraw);

  function play(index: number) {
    if (board[index] || roundOver) return;
    const next = [...board];
    next[index] = turn;
    const result = getWinner(next);
    const draw = !result && next.every(Boolean);
    setBoard(next);
    if (result) setScore((current) => ({ ...current, [result.mark]: current[result.mark] + 1 }));
    else if (draw) setScore((current) => ({ ...current, draws: current.draws + 1 }));
    else setTurn(turn === "X" ? "O" : "X");
  }

  function newRound() {
    setBoard(Array(9).fill(null));
    setTurn(winner?.mark === "X" ? "O" : "X");
  }

  function resetMatch() {
    setBoard(Array(9).fill(null));
    setScore({ X: 0, draws: 0, O: 0 });
    setTurn("X");
  }

  const status = winner
    ? `${winner.mark} wins the round!`
    : isDraw
      ? "That’s a draw. Good game!"
      : `${turn}’s turn`;

  return (
    <main className="page-shell">
      <section className="game-card" aria-labelledby="game-title">
        <header className="game-header">
          <div className="eyebrow"><span className="pulse" /> Two-player game</div>
          <h1 id="game-title">Tic <span>Tac</span> Toe</h1>
          <p>Take turns. Claim three. Settle the score.</p>
        </header>

        <div className="scoreboard" aria-label="Match score">
          <div className={`score x-score ${turn === "X" && !roundOver ? "active" : ""}`}>
            <span>Player X</span><strong>{score.X}</strong>
          </div>
          <div className="score draws"><span>Draws</span><strong>{score.draws}</strong></div>
          <div className={`score o-score ${turn === "O" && !roundOver ? "active" : ""}`}>
            <span>Player O</span><strong>{score.O}</strong>
          </div>
        </div>

        <div className={`status ${winner ? "won" : ""}`} role="status" aria-live="polite">
          {!roundOver && <span className={`mini-mark ${turn.toLowerCase()}`}>{turn}</span>}
          {status}
        </div>

        <div className="board" aria-label="Tic-tac-toe board">
          {board.map((cell, index) => (
            <button
              className={`cell ${cell ? cell.toLowerCase() : ""} ${winner?.line.includes(index) ? "winning" : ""}`}
              key={index}
              onClick={() => play(index)}
              disabled={Boolean(cell) || roundOver}
              aria-label={cell ? `Square ${index + 1}: ${cell}` : `Square ${index + 1}: empty`}
            >
              {cell}
            </button>
          ))}
        </div>

        <div className="actions">
          <button className="primary-action" onClick={newRound}>New round <span aria-hidden="true">↗</span></button>
          <button className="text-action" onClick={resetMatch}>Reset score</button>
        </div>

        <footer><span>First to three in a row wins</span><span className="footer-marks"><b>X</b><i>×</i><b>O</b></span></footer>
      </section>
    </main>
  );
}
