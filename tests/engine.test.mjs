import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_SETTINGS, ROUND_TYPES } from "../src/game/config.js";
import { QUESTIONS } from "../src/questions/questionBank.js";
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
  assert.ok(QUESTIONS.length >= 20);
  for (const question of QUESTIONS) {
    assert.equal(answersEqual(question, question.answer), true, question.id);
  }
});

test("round generation always ends with a boss round", () => {
  const rounds = buildRounds({ ...DEFAULT_SETTINGS, questionCount: 10 }, () => 0.5);
  assert.equal(rounds.length, 10);
  assert.equal(roundTypeFor(rounds.at(-1), 9, rounds.length), ROUND_TYPES.BOSS);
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

