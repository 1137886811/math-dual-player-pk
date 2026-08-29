import { ALL_QUESTIONS } from "./questionCatalog.js";
import {
  ALL_FILTER_ID,
  getDescendantKnowledgePointIds,
  getKnowledgePoint,
  gradeNumber,
  normalizeSettings,
  resolveKnowledgePointId,
} from "./knowledgePoints.js";
import { getEffectiveQuestionCount, getQuestionSignature } from "./questionStock.js";

function uniqueQuestions(questions) {
  return [...new Map(questions.map((question) => [question.id, question])).values()];
}

function selectedPointIds(knowledgePointId) {
  const resolved = resolveKnowledgePointId(knowledgePointId);
  const isAll = !knowledgePointId || knowledgePointId === "全部" || knowledgePointId === ALL_FILTER_ID;
  if (isAll) return null;
  if (!getKnowledgePoint(resolved)) return new Set();
  return new Set(getDescendantKnowledgePointIds(resolved));
}

export function matchesQuestionFilter(question, filter = {}) {
  const selectedGrade = gradeNumber(filter.grade);
  if (selectedGrade !== null && question.grade !== selectedGrade) return false;

  if (filter.chapterId && filter.chapterId !== ALL_FILTER_ID && question.chapterId !== filter.chapterId) {
    return false;
  }

  const pointIds = selectedPointIds(filter.knowledgePointId ?? filter.topic);
  if (pointIds && !pointIds.has(question.primaryKnowledgePointId)) return false;

  if (filter.difficulty !== undefined && filter.difficulty !== null && filter.difficulty !== "全部") {
    const difficulties = Array.isArray(filter.difficulty) ? filter.difficulty : [filter.difficulty];
    if (!difficulties.includes(question.difficulty)) return false;
  }

  if (filter.maxDifficulty !== undefined && question.difficulty > Number(filter.maxDifficulty)) return false;

  if (filter.types?.length && !filter.types.includes(question.type)) return false;
  if (filter.excludeIds?.includes(question.id)) return false;
  return true;
}

export function selectQuestionCandidates(filter = {}) {
  return uniqueQuestions(ALL_QUESTIONS.filter((question) => matchesQuestionFilter(question, filter)));
}

export function selectQuestions(filter = {}, random = Math.random) {
  const count = Math.max(0, Number(filter.count) || 0);
  return selectDiverseQuestions(selectQuestionCandidates(filter), count, random);
}

export function shuffleQuestions(questions, random = Math.random) {
  const result = [...questions];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function highestDifficultyQuestion(questions, random = Math.random) {
  const highestDifficulty = Math.max(...questions.map((question) => question.difficulty));
  return shuffleQuestions(
    questions.filter((question) => question.difficulty === highestDifficulty),
    random,
  )[0] ?? null;
}

export function selectDiverseQuestions(questions, count, random = Math.random) {
  const targetCount = Math.max(0, Number(count) || 0);
  if (!targetCount) return [];
  const shuffled = shuffleQuestions(questions, random);
  const selected = [];
  const usedSignatures = new Set();

  for (const question of shuffled) {
    const signature = getQuestionSignature(question);
    if (usedSignatures.has(signature)) continue;
    selected.push(question);
    usedSignatures.add(signature);
    if (selected.length >= targetCount) return selected;
  }
  return selected;
}

export function selectBossQuestion(filter = {}, random = Math.random) {
  // The final round must stay inside the same grade/chapter/knowledge-point
  // and difficulty scope as the rest of the match. Previously the difficulty
  // filter was removed here, which made the inventory count a high-difficulty
  // Boss even when the player selected “standard”.
  const scoped = selectQuestionCandidates(filter);
  if (!scoped.length) return null;

  const bossCandidates = scoped.filter((question) => question.type === "boss");
  if (bossCandidates.length) return highestDifficultyQuestion(bossCandidates, random);
  return highestDifficultyQuestion(scoped, random);
}

export function questionInventory(filter = {}) {
  const candidates = selectQuestionCandidates(filter);
  const boss = candidates.length ? selectBossQuestion(filter) : null;
  return uniqueQuestions(boss ? [...candidates, boss] : candidates);
}

export function availableQuestionCount(filter = {}) {
  return getEffectiveQuestionCount(questionInventory(filter));
}

export function buildQuestionPool(settings = {}, random = Math.random) {
  const normalized = normalizeSettings(settings);
  const requestedCount = Math.max(1, Number(normalized.questionCount) || 1);
  const maxDifficulty = normalized.difficulty ?? normalized.maxDifficulty ?? 3;
  const filter = {
    grade: normalized.grade,
    chapterId: normalized.chapterId,
    knowledgePointId: normalized.knowledgePointId,
    maxDifficulty,
  };
  const candidates = selectQuestionCandidates(filter);
  if (!candidates.length) return [];

  const boss = selectBossQuestion(filter, random);
  const bossSignature = boss ? getQuestionSignature(boss) : null;
  const nonBoss = candidates.filter((question) => (
    question.id !== boss?.id
    && question.type !== "boss"
    && getQuestionSignature(question) !== bossSignature
  ));
  const bossAddsUniqueStructure = Boolean(
    boss && !candidates.some((question) => getQuestionSignature(question) === bossSignature),
  );
  const poolEffectiveCount = getEffectiveQuestionCount(candidates) + (bossAddsUniqueStructure ? 1 : 0);
  const targetCount = Math.min(requestedCount, poolEffectiveCount);
  const diverseNonBoss = selectDiverseQuestions(
    nonBoss,
    Math.max(0, targetCount - (boss ? 1 : 0)),
    random,
  );
  const selected = [...diverseNonBoss];

  if (boss && selected.length < targetCount) selected.push(boss);
  if (!selected.length && boss) selected.push(boss);
  return selected;
}

