import React from "react";
import { ROUND_TYPE_DESCRIPTIONS, ROUND_TYPE_LABELS, ROUND_TYPES } from "../game/config.js";
import { roundLabel } from "../game/engine.js";
import { gradeLabel, knowledgePointPath } from "../questions/knowledgePoints.js";

function formatTime(remainingMs) {
  return `${(Math.max(0, remainingMs) / 1000).toFixed(1)}s`;
}

export default function GameHeader({ game, onPause, onSetup }) {
  const boss = game.roundType === ROUND_TYPES.BOSS;
  const roundText = ROUND_TYPE_LABELS[game.roundType] ?? roundLabel(game.roundType);
  const progress = game.rounds.length ? `${game.roundIndex + 1} / ${game.rounds.length}` : "—";
  const questionScope = game.question
    ? `${gradeLabel(game.question.grade)} · ${knowledgePointPath(game.question.primaryKnowledgePointId)}`
    : "";
  return (
    <header className={`game-header ${boss ? "boss-header" : ""}`}>
      <div className="header-brand">
        <span className="brand-mark small">∑</span>
        <div>
          <strong>MATH ARENA</strong>
          <small>初中数学双人 PK</small>
        </div>
      </div>
      <div className="header-round-info">
        <div className="round-line">
          <span>第 {progress} 题</span>
          <b className={`round-pill ${game.roundType.toLowerCase()}`}>{roundText}</b>
          <span title={questionScope}>{questionScope}</span>
          <span>{game.question ? [1, 2, 3].map((level) => level <= game.question.difficulty ? "★" : "☆") : ""}</span>
        </div>
        <small>{ROUND_TYPE_DESCRIPTIONS[game.roundType]}</small>
      </div>
      <div className={`header-timer ${game.remainingMs <= 5000 ? "danger" : ""}`}>
        <span>⏱</span>
        <strong>{formatTime(game.remainingMs)}</strong>
      </div>
      <div className="header-actions">
        <button type="button" onClick={onPause} disabled={game.phase !== "QUESTION" && game.phase !== "PAUSED"}>
          {game.phase === "PAUSED" ? "继续" : "暂停"}
        </button>
        <button type="button" className="subtle-action" onClick={onSetup}>退出本局</button>
      </div>
    </header>
  );
}

