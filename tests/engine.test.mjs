import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_SETTINGS, ROUND_TYPES } from "../src/game/config.js";
import { QUESTIONS } from "../src/questions/questionBank.js";
import { ALL_QUESTIONS, GENERATED_QUESTIONS } from "../src/questions/questionCatalog.js";
import { validateQuestionBank } from "../src/questions/questionBankValidation.js";
import { getDescendantKnowledgePointIds, normalizeSettings } from "../src/questions/knowledgePoints.js";
import { selectBossQuestion, selectQuestionCandidates, selectQuestions } from "../src/questions/questionSelector.js";
import {
  answersEqual,
  buildRounds,
  createInitialGame,
  gameReducer,
  playerSummary,
  roundTypeFor,
  winnerOf,
} from "../src/game/engine.js";

function readyGame(settings = {}) {
  let game = gameReducer(createInitialGame(), {
    type: "START_MATCH",
    settings: { ...DEFAULT_SETTINGS, questionCount: 5, ...settings },
    random: () => 0.25,
  });
  for (let index = 0; index < 4; index += 1) {
    game = gameReducer(game, { type: "READY_TICK" });
  }
  return game;
}

test("every question schema accepts its declared answer", () => {
  assert.ok(ALL_QUESTIONS.length >= 70);
  assert.equal(GENERATED_QUESTIONS.length, 6);
  for (const question of ALL_QUESTIONS) {
    assert.equal(answersEqual(question, question.answer), true, question.id);
  }
});

test("the question bank has valid canonical metadata", () => {
  assert.deepEqual(validateQuestionBank(), []);
  assert.ok(ALL_QUESTIONS.every((question) => question.primaryKnowledgePointId && question.chapterId));
  assert.ok(ALL_QUESTIONS.every((question) => Array.isArray(question.secondaryKnowledgePointIds)));
});

test("legacy topic settings migrate to an ID without leaking the old field", () => {
  const settings = normalizeSettings({ grade: "八年级", topic: "函数图像" });
  assert.equal(settings.knowledgePointId, "g8-linear-function");
  assert.equal(settings.topic, undefined);
});

test("question selection uses the selected primary knowledge point only", () => {
  const candidates = selectQuestionCandidates({
    grade: "八年级",
    knowledgePointId: "g8-linear-function-graph",
    difficulty: 3,
  });
  assert.ok(candidates.length > 0);
  assert.ok(candidates.every((question) => question.primaryKnowledgePointId === "g8-linear-function-graph"));
  assert.ok(candidates.every((question) => question.grade === 8));
  assert.deepEqual(selectQuestionCandidates({ knowledgePointId: "missing-knowledge-point" }), []);
});

test("a parent knowledge point can include only its registered descendants", () => {
  const descendants = new Set(getDescendantKnowledgePointIds("g7-linear-equations"));
  const candidates = selectQuestionCandidates({ knowledgePointId: "g7-linear-equations" });
  assert.ok(candidates.length > 0);
  assert.ok(candidates.every((question) => descendants.has(question.primaryKnowledgePointId)));
});

test("question shortage never crosses knowledge points or repeats a question", () => {
  const rounds = buildRounds({
    ...DEFAULT_SETTINGS,
    grade: "七年级",
    knowledgePointId: "g7-rational-laws",
    difficulty: 2,
    questionCount: 15,
  }, () => 0.5);
  assert.equal(rounds.length, 10);
  assert.equal(new Set(rounds.map((question) => question.id)).size, rounds.length);
  assert.ok(rounds.every((question) => question.primaryKnowledgePointId === "g7-rational-laws"));
});

test("boss selection stays inside the selected knowledge point", () => {
  const boss = selectBossQuestion({
    grade: "七年级",
    knowledgePointId: "g7-linear-equations",
    difficulty: 2,
  });
  assert.ok(boss);
  assert.ok(getDescendantKnowledgePointIds("g7-linear-equations").includes(boss.primaryKnowledgePointId));
});

test("selectQuestions filters before shuffling and never repeats", () => {
  const questions = selectQuestions({
    grade: "七年级",
    knowledgePointId: "g7-rational-operations",
    count: 10,
  }, () => 0.25);
  assert.equal(questions.length, 10);
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);
  assert.ok(questions.every((question) => question.primaryKnowledgePointId === "g7-rational-operations"));
});

test("round generation always ends with a boss round", () => {
  const rounds = buildRounds({ ...DEFAULT_SETTINGS, questionCount: 10 }, () => 0.5);
  assert.equal(rounds.length, 10);
  assert.equal(roundTypeFor(rounds.at(-1), 9, rounds.length), ROUND_TYPES.BOSS);
  assert.equal(new Set(rounds.map((question) => question.id)).size, rounds.length);
});

test("all special rounds inherit the same filtered question pool", () => {
  const rounds = buildRounds({
    ...DEFAULT_SETTINGS,
    grade: "七年级",
    knowledgePointId: "g7-linear-equations",
    difficulty: 2,
    questionCount: 15,
  }, () => 0.5);
  const allowed = new Set(getDescendantKnowledgePointIds("g7-linear-equations"));
  assert.ok(rounds.length > 0);
  assert.ok(rounds.every((question) => allowed.has(question.primaryKnowledgePointId)));
  assert.ok(rounds.some((question, index) => roundTypeFor(question, index, rounds.length) === ROUND_TYPES.SPEED));
  assert.equal(roundTypeFor(rounds.at(-1), rounds.length - 1, rounds.length), ROUND_TYPES.BOSS);
});

test("the first player can submit without locking the second player", () => {
  let game = readyGame();
  game = gameReducer(game, {
    type: "SUBMIT_ANSWER",
    side: "left",
    answer: game.question.answer,
  });
  assert.equal(game.phase, "QUESTION");
  assert.ok(game.answers.left);
  assert.equal(game.answers.right, null);

  const scoreAfterFirstSubmit = game.players.left.score;
  game = gameReducer(game, {
    type: "SUBMIT_ANSWER",
    side: "left",
    answer: game.question.answer,
  });
  assert.equal(game.players.left.score, scoreAfterFirstSubmit);

  game = gameReducer(game, {
    type: "SUBMIT_ANSWER",
    side: "right",
    answer: game.question.answer,
  });
  assert.equal(game.phase, "ROUND_RESULT");
  assert.equal(game.history.length, 1);
  assert.equal(game.history[0].primaryKnowledgePointId, game.question.primaryKnowledgePointId);
  assert.ok(game.players.left.knowledgeStats[game.question.primaryKnowledgePointId]);
});

test("timeout records unanswered players as incorrect and ends the round", () => {
  let game = readyGame();
  game = gameReducer(game, { type: "TICK", deltaMs: game.durationMs });
  assert.equal(game.phase, "ROUND_RESULT");
  assert.equal(game.answers.left.timedOut, true);
  assert.equal(game.answers.right.timedOut, true);
  assert.equal(game.players.left.incorrect, 1);
  assert.equal(game.players.right.incorrect, 1);
});

test("statistics and winner comparison are deterministic", () => {
  const summary = playerSummary({ correct: 3, incorrect: 1, totalTimeMs: 8000, fastestAnswerMs: 1200 });
  assert.equal(summary.accuracy, 0.75);
  assert.equal(summary.averageTimeMs, 2000);
  assert.equal(winnerOf({
    left: { score: 300, correct: 3, incorrect: 0, totalTimeMs: 3000, fastestAnswerMs: 900 },
    right: { score: 200, correct: 2, incorrect: 1, totalTimeMs: 2800, fastestAnswerMs: 800 },
  }), "left");
});

