import { CHAPTERS, KNOWLEDGE_POINTS, gradeLabel } from "./knowledgePoints.js";
import { ALL_QUESTIONS } from "./questionCatalog.js";
import { QUESTION_GENERATORS } from "./questionGenerators.js";
import { getCoverageRequirement } from "./coverageConfig.js";
import { getQuestionStockMetrics } from "./questionStock.js";

const leafPoints = () => Object.values(KNOWLEDGE_POINTS).filter((point) => point.parentId);

function countBy(values) {
  return values.reduce((counts, value) => ({ ...counts, [value]: (counts[value] ?? 0) + 1 }), {});
}

function includesAll(values, required) {
  return required.filter((value) => !values.includes(value));
}

export function getCoverageReport({ questions = ALL_QUESTIONS, generators = QUESTION_GENERATORS } = {}) {
  const rows = leafPoints().map((point) => {
    const pointQuestions = questions.filter((question) => question.primaryKnowledgePointId === point.id);
    const staticQuestions = pointQuestions.filter((question) => question.sourceType !== "generated");
    const generatedQuestions = pointQuestions.filter((question) => question.sourceType === "generated");
    const stock = getQuestionStockMetrics(pointQuestions);
    const standardQuestions = pointQuestions.filter((question) => question.difficulty <= 2);
    const standardStock = getQuestionStockMetrics(standardQuestions);
    const types = [...new Set(pointQuestions.map((question) => question.type))];
    const templates = [...new Set(pointQuestions.map((question) => question.templateId).filter(Boolean))];
    const dimensions = [...new Set(pointQuestions.map((question) => question.skillDimension).filter(Boolean))];
    const roles = [...new Set(pointQuestions.map((question) => question.contentRole).filter(Boolean))];
    const difficultyCounts = countBy(pointQuestions.map((question) => String(question.difficulty)));
    const requirement = getCoverageRequirement(point.id);
    const missingDifficulties = requirement.requiredDifficulties.filter((level) => !pointQuestions.some((question) => question.difficulty === level));
    const missingDimensions = includesAll(dimensions, requirement.requiredDimensions);
    const missingRoles = includesAll(roles, requirement.requiredRoles);
    const missingTypes = includesAll(types, requirement.requiredTypes);
    const bossCount = pointQuestions.filter((question) => question.type === "boss").length;
    const hardFailures = [
      pointQuestions.length === 0,
      stock.effectiveUniqueCount < 10,
      standardStock.effectiveUniqueCount < 10,
      types.length < requirement.minDistinctTypes,
      dimensions.length === 0,
      missingDimensions.length > 0,
    ];
    const softGaps = [
      templates.length < requirement.minTemplates,
      missingDifficulties.length > 0,
      missingRoles.length > 0,
      missingTypes.length > 0,
      requirement.requiresBoss && bossCount === 0,
    ];
    const status = hardFailures.some(Boolean) ? "RED" : softGaps.some(Boolean) ? "YELLOW" : "GREEN";
    const chapter = CHAPTERS.find((item) => item.id === point.chapterId);
    const generatorCount = generators.filter((generator) => generator.primaryKnowledgePointId === point.id).length;
    return {
      id: point.id,
      name: point.name,
      grade: point.grade,
      gradeLabel: gradeLabel(point.grade),
      chapterId: point.chapterId,
      chapterName: chapter?.name ?? point.chapterId,
      staticCount: staticQuestions.length,
      generatedCount: generatedQuestions.length,
      effectiveUniqueCount: stock.effectiveUniqueCount,
      stock,
      standardEffectiveUniqueCount: standardStock.effectiveUniqueCount,
      standardStock,
      generatorCount,
      totalCount: pointQuestions.length,
      types,
      typeCounts: countBy(pointQuestions.map((question) => question.type)),
      difficultyCounts,
      templates,
      templateCount: templates.length,
      dimensions,
      roles,
      bossCount,
      status,
      missingDifficulties,
      missingDimensions,
      missingRoles,
      missingTypes,
      requirement,
    };
  });

  const summary = rows.reduce((result, row) => ({
    ...result,
    [row.status]: result[row.status] + 1,
  }), { RED: 0, YELLOW: 0, GREEN: 0 });

  return {
    generatedAt: new Date().toISOString(),
    totalQuestions: questions.length,
    staticQuestions: questions.filter((question) => question.sourceType !== "generated").length,
    generatedQuestions: questions.filter((question) => question.sourceType === "generated").length,
    generatorCount: generators.length,
    leafPointCount: rows.length,
    summary,
    rows,
  };
}

export function coverageStatusLabel(status) {
  return { RED: "待补齐", YELLOW: "部分覆盖", GREEN: "已覆盖" }[status] ?? status;
}

