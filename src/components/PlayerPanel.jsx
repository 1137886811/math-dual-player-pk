import React from "react";
import { QuestionControls } from "../questions/QuestionRenderer.jsx";

function percentage(correct, incorrect) {
  const total = correct + incorrect;
  return total ? `${Math.round((correct / total) * 100)}%` : "—";
}

export default function PlayerPanel({ side, player, question, answerRecord, feedback, onSubmit }) {
  const isLeft = side === "left";
  const panelFeedback = feedback?.side === side ? feedback : null;
  const panelClass = [
    "player-panel",
    isLeft ? "player-a" : "player-b",
    panelFeedback?.correct ? "is-hit" : "",
    panelFeedback && !panelFeedback.correct ? "is-miss" : "",
  ].filter(Boolean).join(" ");

  return (
    <section className={panelClass} aria-label={`${player.name}答题区`}>
      <div className="player-panel-header">
        <div className="player-identity">
          <span className="player-avatar">{player.avatar}</span>
          <div>
            <span className="player-code">{isLeft ? "PLAYER A" : "PLAYER B"}</span>
            <h2>{player.name}</h2>
          </div>
        </div>
        <div className="player-score">
          <small>SCORE</small>
          <strong>{player.score}</strong>
        </div>
      </div>
      <div className="player-stats-row">
        <span>正确率 <b>{percentage(player.correct, player.incorrect)}</b></span>
        <span>最高连击 <b>×{player.maxCombo}</b></span>
        <span>答题数 <b>{player.correct + player.incorrect}</b></span>
      </div>
      <div className="hp-line">
        <div className="hp-label"><span>战斗能量</span><b>{player.hp}%</b></div>
        <div className="hp-track"><span style={{ width: `${player.hp}%` }} /></div>
      </div>
      <div className="combo-strip">
        <span className={player.currentCombo >= 2 ? "combo-active" : ""}>COMBO ×{player.currentCombo}</span>
        <span>{answerRecord ? (answerRecord.timedOut ? "超时" : answerRecord.correct ? "已命中" : "Combo Break") : "等待出手"}</span>
      </div>
      <div className="player-answer-zone">
        <QuestionControls question={question} answerRecord={answerRecord} onSubmit={onSubmit} />
      </div>
      {panelFeedback && (
        <div className={`player-feedback ${panelFeedback.correct ? "feedback-correct" : "feedback-wrong"}`} aria-live="polite">
          <strong>{panelFeedback.title}</strong>
          <span>{panelFeedback.correct ? `+${panelFeedback.points} · HIT -${panelFeedback.damage}` : panelFeedback.timedOut ? "本题未作答" : "连击中断"}</span>
        </div>
      )}
    </section>
  );
}

