import React, { useEffect, useState } from "react";
import {
  DEFAULT_SETTINGS,
  GAME_DATA,
  ITEM_MAP,
  ITEMS,
  SETTINGS_STORAGE_KEY,
} from "./gameData";

const SIDES = ["left", "right"];

function loadSettings() {
  try {
    return {
      ...DEFAULT_SETTINGS,
      ...JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) ?? "{}"),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function isTargetItem(item, target) {
  return typeof item?.value === "number" && item.value === target;
}

function deal(remaining, active) {
  const nextActive = [...active];
  const nextRemaining = [...remaining];
  while (
    nextActive.length < GAME_DATA.meta.activeCardsPerSide &&
    nextRemaining.length
  ) {
    nextActive.push(nextRemaining.shift());
  }
  return { activeIds: nextActive, remainingIds: nextRemaining };
}

function createPlayer(order) {
  return {
    score: 0,
    correctCount: 0,
    wrongCount: 0,
    combo: 0,
    maxCombo: 0,
    ...deal(order, []),
    lockedIds: [],
    answerLog: [],
  };
}

function createGame(settings, startedAt = 0, random = Math.random) {
  const itemIds = ITEMS.map((item) => item.id);
  const leftOrder = shuffle(itemIds, random);
  const rightOrder = settings.independentShuffle
    ? shuffle(itemIds, random)
    : [...leftOrder];

  return {
    phase: "countdown",
    players: {
      left: createPlayer(leftOrder),
      right: createPlayer(rightOrder),
    },
    settings,
    startedAt,
    elapsedBeforePause: 0,
  };
}

function applyScore(player, isCorrect, settings) {
  const deltaScore = isCorrect ? settings.correctPoints : -settings.wrongPoints;
  const score = Math.min(
    settings.maxScore,
    Math.max(settings.minScore, player.score + deltaScore),
  );
  const combo = isCorrect ? player.combo + 1 : 0;

  return {
    score,
    correctCount: player.correctCount + Number(isCorrect),
    wrongCount: player.wrongCount + Number(!isCorrect),
    combo,
    maxCombo: Math.max(player.maxCombo, combo),
    deltaScore,
  };
}

function resolveItem(game, side, itemId, timestamp) {
  if (game.phase !== "playing") return game;

  const player = game.players[side];
  if (!player.activeIds.includes(itemId) || player.lockedIds.includes(itemId)) {
    return game;
  }

  const item = ITEM_MAP.get(itemId);
  if (!item) return game;

  const isCorrect = isTargetItem(item, game.settings.target);
  const scoreChange = applyScore(player, isCorrect, game.settings);
  const nextPlayer = {
    ...player,
    ...scoreChange,
    lockedIds: [...player.lockedIds, itemId],
    answerLog: [
      ...player.answerLog,
      {
        itemId,
        label: item.label,
        isCorrect,
        value: item.value,
        topic: item.topic,
        answeredAtMs:
          timestamp - game.startedAt + game.elapsedBeforePause,
        deltaScore: scoreChange.deltaScore,
        scoreAfter: scoreChange.score,
      },
    ],
  };

  return {
    ...game,
    players: { ...game.players, [side]: nextPlayer },
  };
}

function advanceItem(game, side, itemId) {
  const player = game.players[side];
  if (!player.lockedIds.includes(itemId)) return game;

  const activeIds = player.activeIds.filter((id) => id !== itemId);
  const nextPlayer = {
    ...player,
    ...deal(player.remainingIds, activeIds),
    lockedIds: player.lockedIds.filter((id) => id !== itemId),
  };
  const nextPlayers = { ...game.players, [side]: nextPlayer };
  const finished = Object.values(nextPlayers).every(
    (currentPlayer) =>
      !currentPlayer.activeIds.length && !currentPlayer.remainingIds.length,
  );

  return {
    ...game,
    phase: finished ? "result" : game.phase,
    players: nextPlayers,
  };
}

function winnerOf(left, right) {
  const comparison =
    left.score - right.score ||
    right.wrongCount - left.wrongCount ||
    left.maxCombo - right.maxCombo;
  return comparison === 0 ? "draw" : comparison > 0 ? "left" : "right";
}

function ReviewPanel({ game, onClose }) {
  const answeredItems = new Set(
    [...game.players.left.answerLog, ...game.players.right.answerLog].map(
      (log) => log.itemId,
    ),
  );

  return (
    <div className="overlay review">
      <section>
        <button className="close" onClick={onClose}>
          ×
        </button>
        <h1>答案复盘</h1>
        <div className="review-grid">
          <article>
            <h2>题目答案</h2>
            {ITEMS.map((item) => {
              const isCorrect = isTargetItem(item, game.settings.target);
              return (
                <p className={isCorrect ? "yes" : "no"} key={item.id}>
                  {isCorrect ? "✓" : "✕"} {item.label}{" "}
                  {!answeredItems.has(item.id) && <small>未作答</small>}
                  <small> · {item.topic}</small>
                </p>
              );
            })}
          </article>
          {SIDES.map((side) => (
            <article key={side}>
              <h2>{game.settings[`${side}Name`]}作答结果</h2>
              {game.players[side].answerLog.map((log) => (
                <p
                  className={log.isCorrect ? "yes" : "no"}
                  key={`${log.itemId}-${log.answeredAtMs}`}
                >
                  {log.isCorrect ? "✓" : "✕"} {log.label}{" "}
                  <b>{log.deltaScore > 0 ? "+" : ""}{log.deltaScore}</b>{" "}
                  <small>
                    {(log.answeredAtMs / 1000).toFixed(1)}秒 · {log.topic}
                  </small>
                </p>
              ))}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function Countdown({ value }) {
  return (
    <div className="overlay countdown">
      <div>{value > 0 ? value : "开始！"}</div>
    </div>
  );
}

function getExpressionSize(label) {
  const length = [...label].length;
  if (length >= 13) return "compact";
  if (length >= 11) return "medium";
  return "large";
}

function AnswerCard({ item, locked, isCorrect, onResolve }) {
  return (
    <button
      className={`answer-card ${getExpressionSize(item.label)} ${locked ? (isCorrect ? "correct" : "wrong") : ""}`}
      disabled={locked}
      onPointerDown={(event) => {
        event.preventDefault();
        onResolve(item.id);
      }}
    >
      <span>{item.label}</span>
      {locked && <b>{isCorrect ? "✓" : "✕"}</b>}
    </button>
  );
}

function Mascot({ side, name }) {
  return (
    <div className={`mascot ${side}`}>
      <div className="mascot-face">
        <i />
        <i />
        <b>{side === "left" ? "★" : "✦"}</b>
      </div>
      <span>{name}加油！</span>
    </div>
  );
}

function ScoreBadge({ name, score, combo, tone }) {
  return (
    <div className={`score-badge ${tone}`}>
      <span>{name}</span>
      <strong>{score}</strong>
      {combo >= 3 && <em>{combo} 连击!</em>}
    </div>
  );
}

function Arena({ side, name, player, target, showCombo, onResolve }) {
  const tone = side === "left" ? "red" : "blue";

  return (
    <section className={`arena ${side}`}>
      <ScoreBadge
        name={name}
        score={player.score}
        combo={showCombo ? player.combo : 0}
        tone={tone}
      />
      <Mascot side={side} name={name} />
      <div className="cards">
        {player.activeIds.map((itemId) => {
          const item = ITEM_MAP.get(itemId);
          return (
            <AnswerCard
              item={item}
              locked={player.lockedIds.includes(itemId)}
              isCorrect={isTargetItem(item, target)}
              onResolve={onResolve}
              key={itemId}
            />
          );
        })}
        {!player.activeIds.length && (
          <p className="finished">已完成，等待对方</p>
        )}
      </div>
    </section>
  );
}

function ResultPanel({ game, onReview, onRestart }) {
  const winner = winnerOf(game.players.left, game.players.right);

  return (
    <div className="overlay result">
      <div className="result-card">
        <h1>
          {winner === "draw"
            ? "平局，你们都很棒！"
            : `${game.settings[`${winner}Name`]} 获胜！`}
        </h1>
        <div className="result-columns">
          {SIDES.map((side) => {
            const player = game.players[side];
            return (
              <article className={side} key={side}>
                <h2>{game.settings[`${side}Name`]}</h2>
                <strong>{player.score} 分</strong>
                <p>答对 {player.correctCount} · 答错 {player.wrongCount}</p>
                <p>最高连击 {player.maxCombo}</p>
              </article>
            );
          })}
        </div>
        <button onClick={onReview}>查看答案</button>
        <button onClick={onRestart}>重新开始</button>
      </div>
    </div>
  );
}

function Timer({ remaining }) {
  return (
    <div className="timer" aria-label="剩余时间">
      <small>剩余时间</small>
      <strong>
        {Math.ceil(remaining)}
        <i>秒</i>
      </strong>
    </div>
  );
}

function SettingsDrawer({ settings, onChange, onClose, onDefaults }) {
  const update = (key, value) => onChange({ ...settings, [key]: value });

  return (
    <aside className="drawer">
      <h2>教师设置</h2>
      <label>
        比赛时长
        <select
          value={settings.duration}
          onChange={(event) => update("duration", Number(event.target.value))}
        >
          {[15, 20, 30, 45, 60].map((duration) => (
            <option key={duration}>{duration}</option>
          ))}
        </select>{" "}
        秒
      </label>
      <label>
        目标值
        <input
          type="number"
          value={settings.target}
          onChange={(event) => update("target", Number(event.target.value))}
        />
      </label>
      <label>
        答对得分
        <input
          type="number"
          value={settings.correctPoints}
          onChange={(event) => update("correctPoints", Number(event.target.value))}
        />
      </label>
      <label>
        答错扣分
        <input
          type="number"
          value={settings.wrongPoints}
          onChange={(event) => update("wrongPoints", Number(event.target.value))}
        />
      </label>
      <label>
        红队名
        <input
          value={settings.leftName}
          onChange={(event) => update("leftName", event.target.value)}
        />
      </label>
      <label>
        蓝队名
        <input
          value={settings.rightName}
          onChange={(event) => update("rightName", event.target.value)}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={settings.showCombo}
          onChange={(event) => update("showCombo", event.target.checked)}
        />
        显示连击
      </label>
      <label>
        <input
          type="checkbox"
          checked={settings.independentShuffle}
          onChange={(event) => update("independentShuffle", event.target.checked)}
        />
        独立洗牌
      </label>
      <div>
        <button onClick={onDefaults}>恢复默认</button>
        <button onClick={onClose}>完成</button>
      </div>
    </aside>
  );
}

function Controls({ phase, onStart, onPause, onSettings }) {
  return (
    <nav className="controls">
      <button onClick={onStart}>{phase === "setup" ? "开始比赛" : "再来一局"}</button>
      {(phase === "playing" || phase === "paused") && (
        <button onClick={onPause}>{phase === "paused" ? "继续" : "暂停"}</button>
      )}
      <button onClick={onSettings}>教师设置</button>
    </nav>
  );
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [game, setGame] = useState(() => ({
    ...createGame(loadSettings()),
    phase: "setup",
  }));
  const [remaining, setRemaining] = useState(settings.duration);
  const [countdown, setCountdown] = useState(
    GAME_DATA.meta.countdownSeconds,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const timeoutIds = React.useRef([]);
  const animationFrame = React.useRef(0);

  const startGame = () => {
    timeoutIds.current.forEach(clearTimeout);
    setRemaining(settings.duration);
    setCountdown(GAME_DATA.meta.countdownSeconds);
    setGame(createGame(settings, performance.now()));
  };

  useEffect(() => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (game.phase !== "countdown") return undefined;

    const intervalId = window.setInterval(
      () => setCountdown((value) => value - 1),
      1000,
    );
    const timeoutId = window.setTimeout(() => {
      setGame((current) => ({
        ...current,
        phase: "playing",
        startedAt: performance.now(),
      }));
    }, GAME_DATA.meta.countdownSeconds * 1000);

    return () => {
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    };
  }, [game.phase]);

  useEffect(() => {
    if (game.phase !== "playing") return undefined;

    const tick = () => {
      const elapsed =
        (performance.now() - game.startedAt + game.elapsedBeforePause) / 1000;
      const nextRemaining = Math.max(0, settings.duration - elapsed);
      setRemaining(nextRemaining);
      if (nextRemaining <= 0) {
        setGame((current) => ({ ...current, phase: "result" }));
      } else {
        animationFrame.current = requestAnimationFrame(tick);
      }
    };

    animationFrame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame.current);
  }, [game.phase, game.startedAt, game.elapsedBeforePause, settings.duration]);

  const resolveAnswer = (side, itemId) => {
    const timestamp = performance.now();
    setGame((current) => resolveItem(current, side, itemId, timestamp));
    const timeoutId = window.setTimeout(
      () => setGame((current) => advanceItem(current, side, itemId)),
      330,
    );
    timeoutIds.current.push(timeoutId);
  };

  const togglePause = () => {
    setGame((current) =>
      current.phase === "playing"
        ? {
            ...current,
            phase: "paused",
            elapsedBeforePause:
              current.elapsedBeforePause + performance.now() - current.startedAt,
          }
        : {
            ...current,
            phase: "playing",
            startedAt: performance.now(),
          },
    );
  };

  return (
    <main className="game-shell">
      <header>
        <div className="banner">
          {GAME_DATA.meta.prompt.replace("{target}", String(settings.target))}
        </div>
        <Timer remaining={remaining} />
        <Controls
          phase={game.phase}
          onStart={startGame}
          onPause={togglePause}
          onSettings={() => setSettingsOpen(true)}
        />
      </header>

      <div className="arenas">
        <Arena
          side="left"
          name={settings.leftName}
          player={game.players.left}
          target={settings.target}
          showCombo={settings.showCombo}
          onResolve={(itemId) => resolveAnswer("left", itemId)}
        />
        <div className="divider">VS</div>
        <Arena
          side="right"
          name={settings.rightName}
          player={game.players.right}
          target={settings.target}
          showCombo={settings.showCombo}
          onResolve={(itemId) => resolveAnswer("right", itemId)}
        />
      </div>

      {game.phase === "countdown" && <Countdown value={countdown} />}
      {game.phase === "paused" && <div className="pause">已暂停</div>}
      {game.phase === "result" && (
        <ResultPanel
          game={game}
          onReview={() => setGame((current) => ({ ...current, phase: "review" }))}
          onRestart={startGame}
        />
      )}
      {game.phase === "review" && (
        <ReviewPanel
          game={game}
          onClose={() => setGame((current) => ({ ...current, phase: "result" }))}
        />
      )}
      {settingsOpen && (
        <SettingsDrawer
          settings={settings}
          onChange={setSettings}
          onClose={() => setSettingsOpen(false)}
          onDefaults={() => setSettings(DEFAULT_SETTINGS)}
        />
      )}
    </main>
  );
}

