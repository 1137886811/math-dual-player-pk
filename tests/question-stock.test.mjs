import assert from "node:assert/strict";
import test from "node:test";
import { QUESTION_STOCK_AUDIT } from "../scripts/question-stock-audit.mjs";

test("formal leaf knowledge points have ten valid unique structures", () => {
  assert.ok(QUESTION_STOCK_AUDIT.length >= 17);
  assert.ok(QUESTION_STOCK_AUDIT.every((row) => row.validQuestionCount === row.questionCount));
  assert.ok(QUESTION_STOCK_AUDIT.every((row) => row.effectiveUniqueCount >= 10));
  assert.ok(QUESTION_STOCK_AUDIT.every((row) => row.shortage === 0));
});

