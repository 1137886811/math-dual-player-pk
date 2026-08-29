import test from "node:test";
import assert from "node:assert/strict";
import { ALL_QUESTIONS } from "../src/questions/questionCatalog.js";

const FIGURE_TYPES = new Set(["geometry", "numberLine", "graphChoice"]);

test("all figure questions provide the data required by the shared figure renderer", () => {
  const figureQuestions = ALL_QUESTIONS.filter((question) => FIGURE_TYPES.has(question.type));

  assert.equal(figureQuestions.length, 8);
  assert.equal(figureQuestions.filter((question) => question.type === "geometry").length, 3);
  assert.equal(figureQuestions.filter((question) => question.type === "numberLine").length, 2);
  assert.equal(figureQuestions.filter((question) => question.type === "graphChoice").length, 3);

  for (const question of figureQuestions) {
    if (question.type === "geometry") {
      assert.ok(["circle", "parallel", "triangle"].includes(question.diagram?.kind), question.id);
    }
    if (question.type === "numberLine") {
      assert.ok(Number.isFinite(question.min) && Number.isFinite(question.max), question.id);
      assert.ok(Number.isFinite(question.step) && question.step > 0, question.id);
    }
    if (question.type === "graphChoice") {
      assert.equal(question.graphs?.length, 4, question.id);
      assert.ok(question.graphs.every((graph) => Number.isFinite(graph.slope) && Number.isFinite(graph.intercept)), question.id);
    }
  }
});

