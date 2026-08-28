import React from "react";
import { ROUND_TYPES } from "../game/config.js";
import { formatAnswer } from "../game/engine.js";

function CountdownOverlay({ game, boss = false }) {
  const count = game.readyCount > 0 ? game.readyCount : "GO!";
  return (
    <div className={`round-overlay ${boss ? "boss-intro-overlay" : ""}`}>
      <div className="round-overlay-card">
        <span className="overlay-kicker">{boss ? "FINAL ROUND" : "READY"}</span>
        <strong>{count}</strong>
        <span>{boss ? "BOSS CHALLENGE" : "准备进入数学竞技场"}</span>
      </div>
    </div>
  );
}

export default function RoundOverlay({ game }) {
  if (game.phase === "READY") return <CountdownOverlay game={game} />;
  if (game.phase === "BOSS_INTRO") return <CountdownOverlay game={game} boss />;
  if (game.phase === "PAUSED") {
    return <div className="pause-overlay"><div><span>暂停中</span><strong>READY?</strong><small>点击顶部“继续”返回比赛</small></div></div>;
  }
  if (game.phase !== "ROUND_RESULT") return null;

  return (
    <div className={`result-toast ${game.roundType === ROUND_TYPES.BOSS ? "boss-result-toast" : ""}`} aria-live="polite">
      <span>{game.roundType === ROUND_TYPES.BOSS ? "BOSS RESULT" : "ROUND RESULT"}</span>
      <strong>{game.question.explanation}</strong>
      <small>正确答案：{formatAnswer(game.question)}</small>
    </div>
  );
}

