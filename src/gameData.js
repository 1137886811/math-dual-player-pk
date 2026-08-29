// Legacy entry point kept for existing imports and future content migration.
export { SETTINGS_STORAGE_KEY, GAME_CONFIG } from "./game/config.js";
export { LEGACY_ITEMS as ITEMS, LEGACY_ITEMS } from "./questions/questionBank.js";
export { QUESTIONS } from "./questions/questionBank.js";
export { ALL_QUESTIONS, GENERATED_QUESTIONS, STATIC_QUESTIONS } from "./questions/questionCatalog.js";
export { CHAPTERS, KNOWLEDGE_POINTS, LEGACY_KNOWLEDGE_POINT_MAP } from "./questions/knowledgePoints.js";
export { selectQuestionCandidates, selectQuestions, selectBossQuestion, selectDiverseQuestions } from "./questions/questionSelector.js";
export { validateQuestionBank } from "./questions/questionBankValidation.js";

import { LEGACY_ITEMS } from "./questions/questionBank.js";
import { DEFAULT_SETTINGS, GAME_CONFIG } from "./game/config.js";

export const ITEM_MAP = new Map(LEGACY_ITEMS.map((item) => [item.id, item]));
export const GAME_DATA = {
  meta: {
    title: "初中数学双人分屏运算 PK",
    targetValue: -24,
    curriculum: "初中数学 · 有理数、运算律、幂与平方根",
    scoreCorrect: GAME_CONFIG.baseScore,
    scoreWrong: -GAME_CONFIG.wrongPenalty,
  },
  items: LEGACY_ITEMS,
};

export { DEFAULT_SETTINGS };

