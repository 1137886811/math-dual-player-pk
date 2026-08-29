import { CHAPTERS, GRADE_LABELS, KNOWLEDGE_POINTS } from "../src/questions/knowledgePoints.js";
import { ALL_QUESTIONS } from "../src/questions/questionCatalog.js";
import { QUESTION_GENERATORS } from "../src/questions/questionGenerators.js";
import { getQuestionStockMetrics } from "../src/questions/questionStock.js";
import { validateQuestionBank } from "../src/questions/questionBankValidation.js";

const leaves = Object.values(KNOWLEDGE_POINTS).filter((point) => point.parentId);
const chapterById = new Map(CHAPTERS.map((chapter) => [chapter.id, chapter]));
const validationErrors = validateQuestionBank(ALL_QUESTIONS);
const invalidIds = new Set(validationErrors.map((error) => error.questionId));

export const QUESTION_STOCK_AUDIT = Object.freeze(leaves.map((point) => {
  const questions = ALL_QUESTIONS.filter((question) => question.primaryKnowledgePointId === point.id);
  const validQuestions = questions.filter((question) => !invalidIds.has(question.id));
  const metrics = getQuestionStockMetrics(validQuestions);
  const generatorTemplateCount = QUESTION_GENERATORS.filter(
    (generator) => generator.primaryKnowledgePointId === point.id,
  ).length;
  return Object.freeze({
    grade: point.grade,
    gradeLabel: GRADE_LABELS[point.grade],
    chapterId: point.chapterId,
    chapterName: chapterById.get(point.chapterId)?.name ?? point.chapterId,
    knowledgePointId: point.id,
    knowledgePointName: point.name,
    questionCount: questions.length,
    validQuestionCount: validQuestions.length,
    generatorTemplateCount,
    shortage: Math.max(0, 10 - metrics.effectiveUniqueCount),
    ...metrics,
  });
}));

export function renderQuestionStockAudit(rows = QUESTION_STOCK_AUDIT) {
  const shortageRows = rows.filter((row) => row.shortage > 0);
  const lines = [
    "# 题库库存审计",
    "",
    `- 扫描题目：${ALL_QUESTIONS.length} 道；题库校验错误：${validationErrors.length} 条。`,
    "- 有效库存按 `questionSignature` 去重，不按数组长度虚增；同一知识点的题目只从该知识点的主归属统计。",
    "- 正式可选叶子知识点的最低库存：有效结构数 ≥ 10。",
    "",
    shortageRows.length ? "## 当前库存不足" : "## 当前库存不足\n\n无。所有正式可选叶子知识点均已达到有效结构数 10。",
  ];
  if (shortageRows.length) {
    lines.push("", "| 年级 | 章节 | 知识点 | 有效库存 | 缺少 |", "|---|---|---|---:|---:|");
    for (const row of shortageRows) {
      lines.push(`| ${row.gradeLabel} | ${row.chapterName} | ${row.knowledgePointName} | ${row.effectiveUniqueCount} | ${row.shortage} |`);
    }
  }
  return lines.join("\n");
}

if (process.argv[1]?.endsWith("question-stock-audit.mjs")) {
  console.log(JSON.stringify(QUESTION_STOCK_AUDIT, null, 2));
}

