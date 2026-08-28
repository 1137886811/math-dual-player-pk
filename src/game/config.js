export const ROUND_TYPES = Object.freeze({
  NORMAL: "NORMAL",
  SPEED: "SPEED",
  DOUBLE_SCORE: "DOUBLE_SCORE",
  VISUAL: "VISUAL",
  COMBO: "COMBO",
  MYSTERY: "MYSTERY",
  BOSS: "BOSS",
});

export const ROUND_TYPE_LABELS = Object.freeze({
  [ROUND_TYPES.NORMAL]: "标准回合",
  [ROUND_TYPES.SPEED]: "极速回合",
  [ROUND_TYPES.DOUBLE_SCORE]: "双倍积分",
  [ROUND_TYPES.VISUAL]: "图形挑战",
  [ROUND_TYPES.COMBO]: "连击挑战",
  [ROUND_TYPES.MYSTERY]: "神秘挑战",
  [ROUND_TYPES.BOSS]: "Final Boss",
});

export const ROUND_TYPE_DESCRIPTIONS = Object.freeze({
  [ROUND_TYPES.NORMAL]: "稳住节奏，准确作答",
  [ROUND_TYPES.SPEED]: "抢在倒计时结束前完成",
  [ROUND_TYPES.DOUBLE_SCORE]: "本回合答对可获得双倍积分",
  [ROUND_TYPES.VISUAL]: "读图、数轴与坐标能力挑战",
  [ROUND_TYPES.COMBO]: "连续答对，连击奖励更高",
  [ROUND_TYPES.MYSTERY]: "题型未知，临场判断",
  [ROUND_TYPES.BOSS]: "最后一题，决定最终比分",
});

export const GAME_CONFIG = Object.freeze({
  defaultDurationSeconds: 16,
  speedDurationSeconds: 7,
  bossDurationSeconds: 20,
  baseScore: 100,
  wrongPenalty: 20,
  speedBonusMax: 30,
  comboBonusStep: 0.1,
  comboBonusMax: 0.5,
  doubleScoreMultiplier: 2,
  comboRoundMultiplier: 1.25,
  mysteryRoundMultiplier: 1.1,
  bossScoreMultiplier: 1.75,
  comebackMultiplier: 1.15,
  attackRatio: 0.12,
  minAttackDamage: 8,
  minHp: 20,
  maxScore: 9999,
  maxQuestions: 15,
});

export const DEFAULT_SETTINGS = Object.freeze({
  grade: "全部",
  chapterId: "all",
  knowledgePointId: "all",
  difficulty: 2,
  questionCount: 10,
  mode: "classic",
  leftName: "玩家 A",
  rightName: "玩家 B",
});

export const SETTINGS_STORAGE_KEY = "classroom-split-pk-settings";

export const GRADE_OPTIONS = ["全部", "七年级", "八年级", "九年级"];

export const DIFFICULTY_OPTIONS = [
  { value: 1, label: "基础" },
  { value: 2, label: "标准" },
  { value: 3, label: "挑战" },
];

export const QUESTION_COUNT_OPTIONS = [5, 10, 15];

export const MODE_OPTIONS = [
  { value: "classic", label: "经典 PK", description: "标准回合搭配特殊回合" },
  { value: "speed", label: "极速 PK", description: "所有回合节奏更快" },
];

export const AVATARS = ["∑", "π", "x²", "△", "√", "∞"];

