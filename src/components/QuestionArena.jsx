import React from "react";
import { ROUND_TYPES } from "../game/config.js";
import { formatAnswer } from "../game/engine.js";
import { QuestionVisual } from "../questions/QuestionRenderer.jsx";

export default function QuestionArena({ game }) {
  const special = game.roundType !== ROUND_TYPES.NORMAL;
  return (
    <section className={`question-arena ${special ? "special-arena" : ""} ${game.roundType.toLowerCase()}`} aria-label="公共题目竞技场">
      <div className="arena-topline">
        <span className="arena-line" />
        <span>{game.roundType === ROUND_TYPES.BOSS ? "FINAL ROUND" : "QUESTION ARENA"}</span>
        <span className="arena-line" />
      </div>
      <QuestionVisual question={game.question} />
      <div className="arena-scoreboard">
        <div className="arena-score left-score"><span>{game.players.left.name}</span><strong>{game.players.left.score}</strong></div>
        <div className={`versus-core ${game.feedback ? "pulse" : ""}`}><span>⚔</span><b>VS</b><span>⚔</span></div>
        <div className="arena-score right-score"><strong>{game.players.right.score}</strong><span>{game.players.right.name}</span></div>
      </div>
      {game.phase === "ROUND_RESULT" && (
        <div className="round-answer-summary" aria-live="polite">
          <strong>{game.question.explanation}</strong>
          <span>正确答案：{formatAnswer(game.question)}</span>
        </div>
      )}
    </section>
  );
}

