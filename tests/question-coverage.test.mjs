import assert from "node:assert/strict";
import test from "node:test";
import { answersEqual } from "../src/game/engine.js";
import { KNOWLEDGE_POINTS, getDescendantKnowledgePointIds } from "../src/questions/knowledgePoints.js";
import { ALL_QUESTIONS } from "../src/questions/questionCatalog.js";
import { getCoverageReport } from "../src/questions/coverageReport.js";
import { validateQuestionBank } from "../src/questions/questionBankValidation.js";
import { generateLinearEquationQuestion, generateLinearEquationSample } from "../src/questions/questionGenerators.js";
import { availableQuestionCount, buildQuestionPool, selectQuestionCandidates } from "../src/questions/questionSelector.js";
import { getEffectiveQuestionCount } from "../src/questions/questionStock.js";

test("every selectable leaf reaches green coverage", () => {
  const report = getCoverageReport();
  assert.equal(report.summary.RED, 0);
  assert.equal(report.summary.YELLOW, 0);
  assert.ok(report.rows.length >= 17);
  assert.ok(report.rows.every((row) => row.status === "GREEN"));
});

test("dynamic equation generator remains valid across 100 generated samples", () => {
  for (let index = 0; index < 100; index += 1) {
    const question = generateLinearEquationSample(index);
    assert.equal(question.sourceType, "generated");
    assert.equal(question.primaryKnowledgePointId, "g7-linear-equation-solving");
    assert.equal(answersEqual(question, question.answer), true, question.id);
    assert.deepEqual(validateQuestionBank([question]), [], question.id);
  }
});

test("each leaf game pool stays scoped, unique, and template-diverse", () => {
  const leaves = Object.values(KNOWLEDGE_POINTS).filter((point) => point.parentId);
  for (const point of leaves) {
    const rounds = buildQuestionPool({
      grade: point.grade,
      chapterId: point.chapterId,
      knowledgePointId: point.id,
      difficulty: 3,
      questionCount: 10,
    }, () => 0.41);
    const allowed = new Set(getDescendantKnowledgePointIds(point.id));
    assert.ok(rounds.length >= 3, point.id);
    assert.ok(rounds.every((question) => allowed.has(question.primaryKnowledgePointId)), point.id);
    assert.equal(new Set(rounds.map((question) => question.id)).size, rounds.length, point.id);
    const availableTemplateCount = new Set(selectQuestionCandidates({
      grade: point.grade,
      chapterId: point.chapterId,
      knowledgePointId: point.id,
      maxDifficulty: 3,
    }).map((question) => question.templateId)).size;
    assert.equal(new Set(rounds.map((question) => question.templateId)).size, Math.min(rounds.length, availableTemplateCount), point.id);
  }
});

test("every leaf can assemble ten distinct questions at standard difficulty", () => {
  const leaves = Object.values(KNOWLEDGE_POINTS).filter((point) => point.parentId);
  for (const point of leaves) {
    const filter = {
      grade: point.grade,
      chapterId: point.chapterId,
      knowledgePointId: point.id,
      maxDifficulty: 2,
    };
    assert.ok(availableQuestionCount(filter) >= 10, point.id);
    const rounds = buildQuestionPool({ ...filter, questionCount: 10 }, () => 0.37);
    assert.equal(rounds.length, 10, point.id);
    assert.ok(rounds.every((question) => question.difficulty <= 2), point.id);
    assert.equal(getEffectiveQuestionCount(rounds), 10, point.id);
  }
});

test("selector sees static and generated questions in the same canonical scope", () => {
  const candidates = selectQuestionCandidates({
    grade: "七年级",
    chapterId: "g7-linear-equations",
    knowledgePointId: "g7-linear-equation-solving",
  });
  assert.ok(candidates.some((question) => question.sourceType === "static"));
  assert.ok(candidates.some((question) => question.sourceType === "generated"));
  assert.equal(new Set(candidates.map((question) => question.id)).size, candidates.length);
  assert.ok(candidates.every((question) => question.grade === 7 && question.chapterId === "g7-linear-equations"));
  assert.equal(ALL_QUESTIONS.length, 190);
});

