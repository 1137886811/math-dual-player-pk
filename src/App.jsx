import React, { useEffect, useReducer, useState } from "react";
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY } from "./game/config.js";
import { createInitialGame, gameReducer } from "./game/engine.js";
import { normalizeSettings } from "./questions/knowledgePoints.js";
import GameHeader from "./components/GameHeader.jsx";
import GameResult from "./components/GameResult.jsx";
import PlayerPanel from "./components/PlayerPanel.jsx";
import QuestionArena from "./components/QuestionArena.jsx";
import RoundOverlay from "./components/RoundOverlay.jsx";
import QuestionAudit from "./components/QuestionAudit.jsx";
import QuestionFigureAudit from "./components/QuestionFigureAudit.jsx";
import SetupScreen from "./components/SetupScreen.jsx";
import "./styles.css";

function loadSettings() {
  try {
    return normalizeSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) ?? "{}") });
  } catch {
    return normalizeSettings(DEFAULT_SETTINGS);
  }
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [game, dispatch] = useReducer(gameReducer, settings, createInitialGame);

  useEffect(() => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (game.phase === "READY" || game.phase === "BOSS_INTRO") {
      const actionType = game.phase === "READY" ? "READY_TICK" : "BOSS_TICK";
      const timeoutId = window.setTimeout(() => dispatch({ type: actionType }), 700);
      return () => window.clearTimeout(timeoutId);
    }
    if (game.phase === "QUESTION") {
      const intervalId = window.setInterval(() => dispatch({ type: "TICK", deltaMs: 100 }), 100);
      return () => window.clearInterval(intervalId);
    }
    if (game.phase === "ROUND_RESULT") {
      const timeoutId = window.setTimeout(() => dispatch({ type: "NEXT_ROUND" }), 950);
      return () => window.clearTimeout(timeoutId);
    }
    return undefined;
  }, [game.phase, game.readyCount, game.roundIndex]);

  const resetScrollPosition = () => window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  const startMatch = () => {
    resetScrollPosition();
    dispatch({ type: "START_MATCH", settings });
  };
  const returnToSetup = () => {
    resetScrollPosition();
    dispatch({ type: "RETURN_SETUP", settings });
  };

  const debugMode = new URLSearchParams(window.location.search).get("debug");
  if (debugMode === "questions") {
    return <QuestionAudit />;
  }
  if (debugMode === "figures") {
    return <QuestionFigureAudit />;
  }

  if (game.phase === "SETUP") {
    return <SetupScreen settings={settings} onChange={setSettings} onStart={startMatch} />;
  }

  if (game.phase === "FINISHED") {
    return <GameResult game={game} onRestart={startMatch} onSetup={returnToSetup} />;
  }

  return (
    <main className="game-page math-motif">
      <GameHeader game={game} onPause={() => dispatch({ type: "PAUSE_TOGGLE" })} onSetup={returnToSetup} />
      {game.question ? (
        <div className="battle-layout">
          <PlayerPanel
            side="left"
            player={game.players.left}
            question={game.question}
            answerRecord={game.answers.left}
            feedback={game.feedback}
            onSubmit={(answer) => dispatch({ type: "SUBMIT_ANSWER", side: "left", answer })}
          />
          <QuestionArena game={game} />
          <PlayerPanel
            side="right"
            player={game.players.right}
            question={game.question}
            answerRecord={game.answers.right}
            feedback={game.feedback}
            onSubmit={(answer) => dispatch({ type: "SUBMIT_ANSWER", side: "right", answer })}
          />
        </div>
      ) : (
        <div className="pre-match-stage"><span>LOADING MATCH</span><strong>数学竞技场即将开始</strong></div>
      )}
      <RoundOverlay game={game} />
    </main>
  );
}

