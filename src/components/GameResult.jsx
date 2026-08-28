import React from "react";
import { ROUND_TYPE_LABELS } from "../game/config.js";
import { formatAnswer, playerSummary, winnerOf } from "../game/engine.js";
import { knowledgePointDisplayName, resolveKnowledgePointId } from "../questions/knowledgePoints.js";

function seconds(milliseconds) {
  return milliseconds ? `${(milliseconds / 1000).toFixed(1)}s` : "—";
}

function accuracy(player) {
  return `${Math.round(player.accuracy * 100)}%`;
}

function KnowledgeTable({ game }) {
  const knowledgePoints = [...new Map(game.history.map((record) => {
    const id = resolveKnowledgePointId(record.primaryKnowledgePointId ?? record.knowledgePoint);
    return [id, id];
  })).values()];
  return (
    <section className="result-section knowledge-section">
      <div className="result-section-heading"><span>CLASSROOM REVIEW</span><h2>本局知识点表现</h2></div>
      <div className="knowledge-table">
        <div className="knowledge-head"><span>知识点</span><b>{game.players.left.name}</b><b>{game.players.right.name}</b></div>
        {knowledgePoints.map((knowledgePointId) => {
          const left = game.players.left.knowledgeStats[knowledgePointId] ?? { correct: 0, attempts: 0 };
          const right = game.players.right.knowledgeStats[knowledgePointId] ?? { correct: 0, attempts: 0 };
          return (
            <div className="knowledge-row" key={knowledgePointId}>
              <span>{knowledgePointDisplayName(knowledgePointId)}</span>
              <b className={left.correct === left.attempts ? "all-correct" : "needs-review"}>{left.correct} / {left.attempts}</b>
              <b className={right.correct === right.attempts ? "all-correct" : "needs-review"}>{right.correct} / {right.attempts}</b>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function WrongAnswers({ game }) {
  const mistakes = [];
  for (const record of game.history) {
    for (const side of ["left", "right"]) {
      const answer = record.answers[side];
      if (answer && !answer.correct) mistakes.push({ record, side, answer });
    }
  }
  return (
    <section className="result-section wrong-section">
      <div className="result-section-heading"><span>REVIEW LOG</span><h2>本局错题回顾</h2></div>
      {!mistakes.length && <p className="empty-review">漂亮！本局没有错题。</p>}
      {mistakes.map(({ record, side, answer }) => (
        <article className="wrong-item" key={`${record.questionId}-${side}`}>
          <div><span className="wrong-side">{game.players[side].name}</span><b>{record.question.prompt}</b></div>
          <p>你的答案：<em>{answer.answerLabel}</em> · 正确答案：<strong>{formatAnswer(record.question)}</strong></p>
          <small>{record.question.explanation ?? "暂无解析"}</small>
        </article>
      ))}
    </section>
  );
}

export default function GameResult({ game, onRestart, onSetup }) {
  const winner = winnerOf(game.players);
  const left = playerSummary(game.players.left);
  const right = playerSummary(game.players.right);
  const winnerName = winner === "draw" ? "平局" : game.players[winner].name;

  return (
    <main className="result-screen math-motif">
      <div className="result-hero">
        <span className="result-kicker">MATCH RESULT / {game.rounds.length} ROUNDS</span>
        <h1>{winner === "draw" ? "势均力敌！" : `${winnerName} 获胜！`}</h1>
        <p>{winner === "draw" ? "再来一局，用最后一题分出胜负。" : "一场精彩的数学竞技，继续保持专注。"}</p>
      </div>
      <section className="result-scoreboard">
        <div className={`result-player result-player-left ${winner === "left" ? "winner" : ""}`}>
          <span className="result-player-label">PLAYER A {winner === "left" && "· WINNER"}</span>
          <strong>{left.score}</strong>
          <h2>{left.name}</h2>
        </div>
        <div className="result-vs">{winner === "draw" ? "DRAW" : "VS"}</div>
        <div className={`result-player result-player-right ${winner === "right" ? "winner" : ""}`}>
          <span className="result-player-label">{winner === "right" && "WINNER · "}PLAYER B</span>
          <strong>{right.score}</strong>
          <h2>{right.name}</h2>
        </div>
      </section>
      <section className="result-stats-grid">
        {[{ key: "left", data: left }, { key: "right", data: right }].map(({ key, data }) => (
          <article key={key}>
            <div><span>正确率</span><strong>{accuracy(data)}</strong></div>
            <div><span>平均答题</span><strong>{seconds(data.averageTimeMs)}</strong></div>
            <div><span>最快答题</span><strong>{seconds(data.fastestAnswerMs)}</strong></div>
            <div><span>最高连击</span><strong>×{data.maxCombo}</strong></div>
          </article>
        ))}
      </section>
      <KnowledgeTable game={game} />
      <WrongAnswers game={game} />
      <div className="result-actions">
        <button className="primary-action" type="button" onClick={onRestart}>⚔ 再来一局</button>
        <button type="button" onClick={onSetup}>换一组题</button>
      </div>
      <p className="result-footnote">回合类型：{game.history.map((record) => ROUND_TYPE_LABELS[record.roundType]).join(" · ")}</p>
    </main>
  );
}

