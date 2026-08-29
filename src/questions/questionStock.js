function normalizePrompt(prompt) {
  return String(prompt ?? "")
    .replace(/[−-]?\d+(?:\.\d+)?/g, "#")
    .replace(/\s+/g, "")
    .toLowerCase();
}

/**
 * A stock signature describes a reusable problem structure, not just a row ID.
 * Authors can provide questionSignature when two different templates share a
 * more precise structural identity; templateId remains the normal fallback.
 */
export function getQuestionSignature(question) {
  return question?.questionSignature
    ?? question?.templateId
    ?? `${question?.type ?? "unknown"}:${normalizePrompt(question?.prompt ?? question?.stem)}`;
}

export function uniqueByQuestionSignature(questions = []) {
  const seen = new Set();
  return questions.filter((question) => {
    const signature = getQuestionSignature(question);
    if (seen.has(signature)) return false;
    seen.add(signature);
    return true;
  });
}

export function getEffectiveQuestionCount(questions = []) {
  return new Set(questions.map(getQuestionSignature)).size;
}

export function getQuestionStockMetrics(questions = []) {
  const validQuestions = questions.filter(Boolean);
  const by = (predicate) => validQuestions.filter(predicate).length;
  const types = ["choice", "numeric", "trueFalse", "numberLine", "graphChoice", "geometry", "errorFinding", "ordering", "boss"];
  return {
    staticCount: by((question) => question.sourceType !== "generated"),
    generatedCount: by((question) => question.sourceType === "generated"),
    effectiveUniqueCount: getEffectiveQuestionCount(validQuestions),
    basicCount: by((question) => question.difficulty === 1),
    mediumCount: by((question) => question.difficulty === 2),
    hardCount: by((question) => question.difficulty >= 3),
    typeCounts: Object.fromEntries(types.map((type) => [type, by((question) => question.type === type)])),
    choiceCount: by((question) => question.type === "choice"),
    numericCount: by((question) => question.type === "numeric"),
    trueFalseCount: by((question) => question.type === "trueFalse"),
    visualCount: by((question) => ["geometry", "numberLine", "graphChoice"].includes(question.type) || question.contentRole === "visual"),
    templateCount: new Set(validQuestions.map((question) => question.templateId).filter(Boolean)).size,
    skillDimensionCount: new Set(validQuestions.map((question) => question.skillDimension).filter(Boolean)).size,
    bossCandidateCount: by((question) => question.type === "boss" || question.difficulty >= 3),
  };
}

