import { CHAPTERS, KNOWLEDGE_POINTS } from "./knowledgePoints.js";
import { QUESTIONS, QUESTION_TYPE_META } from "./questionBank.js";

const QUESTION_TYPES_WITH_CHOICES = new Set(["choice", "geometry", "errorFinding"]);

function issue(questionId, code, message) {
  return { questionId, code, message };
}

export function validateQuestionBank(questions = QUESTIONS) {
  const errors = [];
  const ids = new Set();

  for (const question of questions) {
    const questionId = question?.id ?? "<missing-id>";
    if (!question?.id) errors.push(issue(questionId, "missing-id", "question id 不能为空"));
    if (ids.has(questionId)) errors.push(issue(questionId, "duplicate-id", "question id 重复"));
    ids.add(questionId);

    if (!question?.type || !QUESTION_TYPE_META[question.type]) {
      errors.push(issue(questionId, "invalid-type", `无效题型: ${question?.type ?? "<missing>"}`));
    }
    if (![7, 8, 9].includes(question?.grade)) {
      errors.push(issue(questionId, "invalid-grade", `无效年级: ${question?.grade ?? "<missing>"}`));
    }
    if (!Number.isInteger(question?.difficulty) || question.difficulty < 1 || question.difficulty > 5) {
      errors.push(issue(questionId, "invalid-difficulty", `难度必须是 1~5: ${question?.difficulty ?? "<missing>"}`));
    }
    if (!question?.stem || typeof question.stem !== "string") {
      errors.push(issue(questionId, "missing-stem", "题干 stem 不能为空"));
    }
    if (question?.answer === undefined || question.answer === null) {
      errors.push(issue(questionId, "missing-answer", "answer 不能为空"));
    }

    const point = KNOWLEDGE_POINTS[question?.primaryKnowledgePointId];
    if (!point) {
      errors.push(issue(questionId, "invalid-knowledge-point", `无效 primaryKnowledgePointId: ${question?.primaryKnowledgePointId ?? "<missing>"}`));
    } else {
      if (point.grade !== question.grade) {
        errors.push(issue(questionId, "grade-mismatch", `题目年级 ${question.grade} 与知识点年级 ${point.grade} 不一致`));
      }
      if (point.chapterId !== question.chapterId) {
        errors.push(issue(questionId, "chapter-mismatch", `题目章节 ${question.chapterId} 与知识点章节 ${point.chapterId} 不一致`));
      }
    }
    const chapter = CHAPTERS.find((item) => item.id === question?.chapterId);
    if (!chapter) {
      errors.push(issue(questionId, "invalid-chapter", `无效 chapterId: ${question?.chapterId ?? "<missing>"}`));
    } else if (chapter.grade !== question.grade) {
      errors.push(issue(questionId, "grade-chapter-mismatch", `题目年级 ${question.grade} 与章节年级 ${chapter.grade} 不一致`));
    }

    for (const secondaryId of question?.secondaryKnowledgePointIds ?? []) {
      if (!KNOWLEDGE_POINTS[secondaryId]) {
        errors.push(issue(questionId, "invalid-secondary-knowledge-point", `无效 secondaryKnowledgePointId: ${secondaryId}`));
      }
    }

    if (QUESTION_TYPES_WITH_CHOICES.has(question?.type)) {
      const choices = question.choices;
      if (!Array.isArray(choices) || choices.length < 2) {
        errors.push(issue(questionId, "invalid-choices", "选择题必须至少有两个选项"));
      } else {
        const choiceIds = choices.map((choice) => choice.id);
        const choiceLabels = choices.map((choice) => choice.label);
        if (new Set(choiceIds).size !== choiceIds.length || new Set(choiceLabels).size !== choiceLabels.length) {
          errors.push(issue(questionId, "duplicate-choices", "选项 id 或显示文字重复"));
        }
        if (!choiceIds.includes(question.answer)) {
          errors.push(issue(questionId, "answer-not-in-choices", "answer 不存在于 choices"));
        }
      }
    }
  }

  return errors;
}

export function formatValidationErrors(errors) {
  return errors.map((error) => `${error.questionId}: ${error.code} - ${error.message}`).join("\n");
}

