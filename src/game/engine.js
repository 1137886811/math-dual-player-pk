import {
  DEFAULT_SETTINGS,
  GAME_CONFIG,
  ROUND_TYPES,
  ROUND_TYPE_LABELS,
} from "./config.js";
import { QUESTIONS, QUESTION_TYPE_META } from "../questions/questionBank.js";

export const SIDES = ["left", "right"];

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function numericValue(value) {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return Number.NaN;
  const normalized = value.trim().replace("−", "-");
  if (normalized.includes("/")) {
    const [numerator, denominator] = normalized.split("/").map(Number);
    return denominator ? numerator / denominator : Number.NaN;
  }
  return Number(normalized);
}

export function answersEqual(question, answer) {
  if (question.type === "numeric" || question.type === "boss") {
    const expected = numericValue(question.answer);
    const actual = numericValue(answer);
    return Number.isFinite(actual) && Math.abs(expected - actual) < 0.0001;
  }

  if (question.type === "numberLine") {
    const actual = numericValue(answer);
    return Number.isFinite(actual) && Math.abs(question.answer - actual) < 0.001;
  }

  if (question.type === "ordering") {
    return (
      Array.isArray(answer) &&
      answer.length === question.answer.length &&
      answer.every((item, index) => item === question.answer[index])
    );
  }

  if (question.type === "trueFalse") {
    return answer === true || answer === "true"
      ? question.answer === true
      : question.answer === false && (answer === false || answer === "false");
  }

  return answer === question.answer;
}

export function formatAnswer(question, answer = question.answer) {
  if (answer === null || answer === undefined || answer === "") return "未作答";

  if (question.type === "ordering") {
    return answer
      .map((id) => question.steps.find((step) => step.id === id)?.text ?? id)
      .join(" → ");
  }

  if (question.type === "trueFalse") return answer ? "正确" : "错误";
  if (question.type === "choice" || question.type === "geometry" || question.type === "errorFinding") {
    return question.choices.find((choice) => choice.id === answer)?.label ?? answer;
  }

  if (answer === question.answer && question.answerDisplay) {
    return question.answerDisplay;
  }

  return String(answer).replace("-", "−");
}

function createPlayer(name, avatar) {
  return {
    name,
    avatar,
    score: 0,
    hp: 100,
    correct: 0,
    incorrect: 0,
    currentCombo: 0,
    maxCombo: 0,
    totalTimeMs: 0,
    fastestAnswerMs: null,
    knowledgeStats: {},
    lastAnswer: null,
  };
}

function getMatchingQuestions(settings) {
  const gradeMatches = (question) =>
    settings.grade === "全部" || question.grade === settings.grade;
  const topicMatches = (question) =>
    settings.topic === "全部" || question.topic === settings.topic;
  const difficultyMatches = (question) => question.difficulty <= settings.difficulty;

  const exact = QUESTIONS.filter(
    (question) => gradeMatches(question) && topicMatches(question) && difficultyMatches(question),
  );
  if (exact.length >= 2) return exact;

  const byGradeAndTopic = QUESTIONS.filter(
    (question) => gradeMatches(question) && topicMatches(question),
  );
  if (byGradeAndTopic.length >= 2) return byGradeAndTopic;

  const byGrade = QUESTIONS.filter(gradeMatches);
  return byGrade.length >= 2 ? byGrade : QUESTIONS;
}

export function buildRounds(settings, random = Math.random) {
  const pool = shuffle(getMatchingQuestions(settings), random);
  const nonBoss = pool.filter((question) => question.type !== "boss");
  const bosses = pool.filter((question) => question.type === "boss");
  const globalBosses = QUESTIONS.filter((question) => question.type === "boss");
  const questionCount = Math.min(
    Math.max(5, Number(settings.questionCount) || DEFAULT_SETTINGS.questionCount),
    GAME_CONFIG.maxQuestions,
  );
  const rounds = [];

  for (let index = 0; index < questionCount; index += 1) {
    if (index === questionCount - 1) {
      rounds.push(bosses[0] ?? globalBosses[index % globalBosses.length]);
      continue;
    }
    rounds.push(nonBoss[index % nonBoss.length] ?? pool[index % pool.length]);
  }

  return rounds;
}

export function roundTypeFor(question, index, total) {
  if (question.type === "boss" || index === total - 1) return ROUND_TYPES.BOSS;
  if (index === 2) return ROUND_TYPES.SPEED;
  if (index === 4) return ROUND_TYPES.DOUBLE_SCORE;
  if (index === 6) return ROUND_TYPES.MYSTERY;
  if (index === 7) return ROUND_TYPES.COMBO;
  if (["numberLine", "graphChoice", "geometry"].includes(question.type)) {
    return ROUND_TYPES.VISUAL;
  }
  return ROUND_TYPES.NORMAL;
}

export function roundDurationSeconds(settings, roundType) {
  if (roundType === ROUND_TYPES.SPEED || settings.mode === "speed") {
    return GAME_CONFIG.speedDurationSeconds;
  }
  if (roundType === ROUND_TYPES.BOSS) return GAME_CONFIG.bossDurationSeconds;
  return GAME_CONFIG.defaultDurationSeconds;
}

function beginRound(state, index) {
  const question = state.rounds[index];
  const roundType = roundTypeFor(question, index, state.rounds.length);
  const durationMs = roundDurationSeconds(state.settings, roundType) * 1000;

  return {
    ...state,
    phase: "QUESTION",
    roundIndex: index,
    roundType,
    question,
    durationMs,
    remainingMs: durationMs,
    answers: { left: null, right: null },
    feedback: null,
    readyCount: 0,
  };
}

export function createInitialGame(settings = DEFAULT_SETTINGS) {
  return {
    phase: "SETUP",
    settings,
    rounds: [],
    roundIndex: -1,
    roundType: ROUND_TYPES.NORMAL,
    question: null,
    durationMs: 0,
    remainingMs: 0,
    readyCount: 0,
    answers: { left: null, right: null },
    players: {
      left: createPlayer(settings.leftName, "∑"),
      right: createPlayer(settings.rightName, "π"),
    },
    history: [],
    feedback: null,
  };
}

function scoreMultiplier(state) {
  let multiplier = 1;
  if (state.roundType === ROUND_TYPES.DOUBLE_SCORE) {
    multiplier *= GAME_CONFIG.doubleScoreMultiplier;
  }
  if (state.roundType === ROUND_TYPES.COMBO) {
    multiplier *= GAME_CONFIG.comboRoundMultiplier;
  }
  if (state.roundType === ROUND_TYPES.MYSTERY) {
    multiplier *= GAME_CONFIG.mysteryRoundMultiplier;
  }
  if (state.roundType === ROUND_TYPES.BOSS) {
    multiplier *= GAME_CONFIG.bossScoreMultiplier;
  }
  if (state.roundIndex >= state.rounds.length - 3) {
    multiplier *= GAME_CONFIG.comebackMultiplier;
  }
  return multiplier;
}

function updateKnowledgeStats(player, topic, isCorrect, responseMs) {
  const current = player.knowledgeStats[topic] ?? {
    attempts: 0,
    correct: 0,
    timeMs: 0,
  };
  return {
    ...player.knowledgeStats,
    [topic]: {
      attempts: current.attempts + 1,
      correct: current.correct + Number(isCorrect),
      timeMs: current.timeMs + responseMs,
    },
  };
}

function applyPlayerAnswer(state, side, answer, responseMs, timedOut = false) {
  const question = state.question;
  const player = state.players[side];
  const isCorrect = !timedOut && answersEqual(question, answer);
  const safeResponseMs = Math.max(0, responseMs);
  const speedRatio = Math.max(0, 1 - safeResponseMs / state.durationMs);
  const speedBonus = isCorrect
    ? Math.round(speedRatio * GAME_CONFIG.speedBonusMax)
    : 0;
  const comboBonus = isCorrect
    ? Math.min(
        GAME_CONFIG.comboBonusMax,
        player.currentCombo * GAME_CONFIG.comboBonusStep,
      )
    : 0;
  const points = isCorrect
    ? Math.round(
        (GAME_CONFIG.baseScore + speedBonus) *
          (1 + comboBonus) *
          scoreMultiplier(state),
      )
    : -GAME_CONFIG.wrongPenalty;
  const score = Math.min(
    GAME_CONFIG.maxScore,
    Math.max(0, player.score + points),
  );
  const nextCombo = isCorrect ? player.currentCombo + 1 : 0;
  const damage = isCorrect
    ? Math.max(
        GAME_CONFIG.minAttackDamage,
        Math.round(Math.abs(points) * GAME_CONFIG.attackRatio),
      )
    : 0;
  const opponent = side === "left" ? "right" : "left";
  const answerRecord = {
    answer,
    answerLabel: formatAnswer(question, answer),
    correct: isCorrect,
    timedOut,
    responseMs: safeResponseMs,
    points,
    damage,
  };
  const nextPlayer = {
    ...player,
    score,
    hp: player.hp,
    correct: player.correct + Number(isCorrect),
    incorrect: player.incorrect + Number(!isCorrect),
    currentCombo: nextCombo,
    maxCombo: Math.max(player.maxCombo, nextCombo),
    totalTimeMs: player.totalTimeMs + safeResponseMs,
    fastestAnswerMs:
      isCorrect && !timedOut
        ? Math.min(player.fastestAnswerMs ?? safeResponseMs, safeResponseMs)
        : player.fastestAnswerMs,
    knowledgeStats: updateKnowledgeStats(
      player,
      question.topic,
      isCorrect,
      safeResponseMs,
    ),
    lastAnswer: answerRecord,
  };
  const nextOpponent = {
    ...state.players[opponent],
    hp: Math.max(GAME_CONFIG.minHp, state.players[opponent].hp - damage),
  };

  return {
    player: nextPlayer,
    opponent: nextOpponent,
    answerRecord,
    feedback: {
      id: `${question.id}-${side}-${Date.now()}`,
      side,
      correct: isCorrect,
      timedOut,
      points,
      damage,
      combo: nextCombo,
      title: isCorrect ? (nextCombo >= 2 ? `COMBO ×${nextCombo}` : "PERFECT HIT") : timedOut ? "TIME OUT" : "差一点！",
    },
  };
}

function finalizeRound(state, answers) {
  return {
    ...state,
    phase: "ROUND_RESULT",
    answers,
    history: [
      ...state.history,
      {
        questionId: state.question.id,
        questionType: state.question.type,
        knowledgePoint: state.question.topic,
        roundType: state.roundType,
        question: state.question,
        answers,
      },
    ],
  };
}

function timeoutRound(state) {
  let nextState = state;
  const answers = { ...state.answers };
  for (const side of SIDES) {
    if (answers[side]) continue;
    const result = applyPlayerAnswer(
      nextState,
      side,
      null,
      nextState.durationMs,
      true,
    );
    nextState = {
      ...nextState,
      players: {
        ...nextState.players,
        [side]: result.player,
        [side === "left" ? "right" : "left"]: result.opponent,
      },
      feedback: result.feedback,
    };
    answers[side] = result.answerRecord;
  }
  return finalizeRound({ ...nextState, remainingMs: 0 }, answers);
}

export function gameReducer(state, action) {
  switch (action.type) {
    case "START_MATCH": {
      const settings = { ...DEFAULT_SETTINGS, ...action.settings };
      const rounds = buildRounds(settings, action.random);
      const base = createInitialGame(settings);
      return {
        ...base,
        phase: "READY",
        rounds,
        readyCount: 3,
        settings,
      };
    }
    case "READY_TICK":
      if (state.phase !== "READY") return state;
      return state.readyCount > 0
        ? { ...state, readyCount: state.readyCount - 1 }
        : beginRound(state, 0);
    case "BOSS_TICK":
      if (state.phase !== "BOSS_INTRO") return state;
      return state.readyCount > 0
        ? { ...state, readyCount: state.readyCount - 1 }
        : beginRound(state, state.roundIndex);
    case "TICK": {
      if (state.phase !== "QUESTION") return state;
      const remainingMs = Math.max(0, state.remainingMs - action.deltaMs);
      return remainingMs <= 0
        ? timeoutRound(state)
        : { ...state, remainingMs };
    }
    case "SUBMIT_ANSWER": {
      if (state.phase !== "QUESTION" || state.answers[action.side]) return state;
      const responseMs = state.durationMs - state.remainingMs;
      const result = applyPlayerAnswer(
        state,
        action.side,
        action.answer,
        responseMs,
      );
      const answers = { ...state.answers, [action.side]: result.answerRecord };
      const opponentSide = action.side === "left" ? "right" : "left";
      const nextState = {
        ...state,
        players: {
          ...state.players,
          [action.side]: result.player,
          [opponentSide]: result.opponent,
        },
        answers,
        feedback: result.feedback,
      };
      return answers.left && answers.right
        ? finalizeRound(nextState, answers)
        : nextState;
    }
    case "PAUSE_TOGGLE":
      if (state.phase === "QUESTION") return { ...state, phase: "PAUSED" };
      if (state.phase === "PAUSED") return { ...state, phase: "QUESTION" };
      return state;
    case "NEXT_ROUND": {
      if (state.phase !== "ROUND_RESULT") return state;
      const nextIndex = state.roundIndex + 1;
      if (nextIndex >= state.rounds.length) {
        return { ...state, phase: "FINISHED" };
      }
      const nextQuestion = state.rounds[nextIndex];
      const nextType = roundTypeFor(nextQuestion, nextIndex, state.rounds.length);
      if (nextType === ROUND_TYPES.BOSS) {
        return {
          ...state,
          phase: "BOSS_INTRO",
          roundIndex: nextIndex,
          roundType: nextType,
          question: nextQuestion,
          readyCount: 3,
          feedback: null,
        };
      }
      return beginRound(state, nextIndex);
    }
    case "RETURN_SETUP":
      return createInitialGame(action.settings ?? state.settings);
    default:
      return state;
  }
}

export function playerSummary(player) {
  const attempts = player.correct + player.incorrect;
  return {
    ...player,
    attempts,
    accuracy: attempts ? player.correct / attempts : 0,
    averageTimeMs: attempts ? player.totalTimeMs / attempts : 0,
  };
}

export function winnerOf(players) {
  const left = playerSummary(players.left);
  const right = playerSummary(players.right);
  const comparison =
    left.score - right.score ||
    left.correct - right.correct ||
    right.incorrect - left.incorrect ||
    right.averageTimeMs - left.averageTimeMs;
  return comparison === 0 ? "draw" : comparison > 0 ? "left" : "right";
}

export function roundLabel(roundType) {
  return ROUND_TYPE_LABELS[roundType] ?? QUESTION_TYPE_META.choice.label;
}

