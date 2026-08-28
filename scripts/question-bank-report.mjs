import { CHAPTERS, GRADE_LABELS, KNOWLEDGE_POINTS } from "../src/questions/knowledgePoints.js";
import { QUESTIONS } from "../src/questions/questionBank.js";
import { validateQuestionBank } from "../src/questions/questionBankValidation.js";

const countQuestions = (predicate) => QUESTIONS.filter(predicate).length;

console.log(`题目总数：${QUESTIONS.length}`);
console.log(`有效题目：${QUESTIONS.length - validateQuestionBank().length}`);
console.log("");

for (const grade of [7, 8, 9]) {
  const gradeQuestions = QUESTIONS.filter((question) => question.grade === grade);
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

