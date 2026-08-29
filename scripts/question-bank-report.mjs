import { CHAPTERS, GRADE_LABELS, KNOWLEDGE_POINTS } from "../src/questions/knowledgePoints.js";
import { ALL_QUESTIONS, STATIC_QUESTIONS, GENERATED_QUESTIONS } from "../src/questions/questionCatalog.js";
import { validateQuestionBank } from "../src/questions/questionBankValidation.js";
import { getCoverageReport, coverageStatusLabel } from "../src/questions/coverageReport.js";

const validationErrors = validateQuestionBank(ALL_QUESTIONS);
const countQuestions = (predicate) => ALL_QUESTIONS.filter(predicate).length;
const coverage = getCoverageReport({ questions: ALL_QUESTIONS });
const invalidQuestionIds = new Set(validationErrors.map((error) => error.questionId));
const validQuestionCount = ALL_QUESTIONS.filter((question) => !invalidQuestionIds.has(question.id)).length;

console.log(`题目总数：${ALL_QUESTIONS.length}`);
console.log(`静态题目：${STATIC_QUESTIONS.length}`);
console.log(`动态题目：${GENERATED_QUESTIONS.length}`);
console.log(`有效题目：${validQuestionCount}${validationErrors.length ? `（${validationErrors.length} 项异常）` : ""}`);
console.log("");

for (const grade of [7, 8, 9]) {
  const gradeQuestions = ALL_QUESTIONS.filter((question) => question.grade === grade);
  console.log(`${GRADE_LABELS[grade]}：${gradeQuestions.length} 道`);
  for (const chapter of CHAPTERS.filter((item) => item.grade === grade)) {
    const chapterQuestions = gradeQuestions.filter((question) => question.chapterId === chapter.id);
    console.log(`├── ${chapter.name}：${chapterQuestions.length}`);
    for (const point of Object.values(KNOWLEDGE_POINTS).filter((item) => item.chapterId === chapter.id && item.parentId)) {
      const pointCount = countQuestions((question) => question.primaryKnowledgePointId === point.id);
      console.log(`│   ├── ${point.name}：${pointCount}`);
    }
  }
}

console.log("");
console.log("覆盖状态：");
for (const row of coverage.rows) {
  console.log(`- ${GRADE_LABELS[row.grade]} / ${row.name}：${row.status}（${coverageStatusLabel(row.status)}，静态 ${row.staticCount}，动态 ${row.generatedCount}，模板 ${row.templateCount}）`);
}

const leafPoints = Object.values(KNOWLEDGE_POINTS).filter((point) => point.parentId);
const zeroPoints = leafPoints.filter((point) => countQuestions((question) => question.primaryKnowledgePointId === point.id) === 0);
const sparsePoints = leafPoints.filter((point) => {
  const count = countQuestions((question) => question.primaryKnowledgePointId === point.id);
  return count > 0 && count < 5;
});

console.log("");
console.log("知识点但无题目：");
console.log(zeroPoints.length ? zeroPoints.map((point) => `- ${GRADE_LABELS[point.grade]} / ${point.name}`).join("\n") : "无");
console.log("");
console.log("题目过少知识点（<5）：");
console.log(sparsePoints.length ? sparsePoints.map((point) => `- ${GRADE_LABELS[point.grade]} / ${point.name}：${countQuestions((question) => question.primaryKnowledgePointId === point.id)}`).join("\n") : "无");

console.log("");
console.log(`覆盖汇总：RED ${coverage.summary.RED} · YELLOW ${coverage.summary.YELLOW} · GREEN ${coverage.summary.GREEN}`);

