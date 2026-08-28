export const GAME_DATA = {
  meta: {
    title: "课堂双人分屏运算PK",
    prompt: "选出运算结果为 -24 的算式",
    targetValue: -24,
    durationSeconds: 30,
    countdownSeconds: 3,
    activeCardsPerSide: 3,
    scoreCorrect: 10,
    scoreWrong: -5,
    minScore: 0,
    maxScore: 100,
  },
  contentReview: {
    originalConflictingItem: "112-126",
    originalComputedValue: -14,
    defaultReplacement: "112-136",
    alternativeReplacement: "102-126",
    requiresTeacherConfirmation: true,
  },
  items: [
    { id: "c01", label: "-3-21", value: -24, isCorrect: true, kind: "expression" },
    { id: "c02", label: "-11-13", value: -24, isCorrect: true, kind: "expression" },
    { id: "c03", label: "27-51", value: -24, isCorrect: true, kind: "expression" },
    {
      id: "c04",
      label: "112-136",
      value: -24,
      isCorrect: true,
      kind: "expression",
      note: "由原始冲突项 112-126 校正",
    },
    { id: "c05", label: "-2×12", value: -24, isCorrect: true, kind: "expression" },
    { id: "c06", label: "-5×4.8", value: -24, isCorrect: true, kind: "expression" },
    { id: "c07", label: "-144÷6", value: -24, isCorrect: true, kind: "expression" },
    { id: "c08", label: "12÷(-0.5)", value: -24, isCorrect: true, kind: "expression" },
    { id: "c09", label: "3×(-0.2)×40", value: -24, isCorrect: true, kind: "expression" },
    {
      id: "c10",
      label: "-6÷0.2×0.8",
      value: -24,
      isCorrect: true,
      kind: "expression",
      note: "乘除同级，按从左到右计算",
    },
    { id: "d01", label: "39-15", value: 24, isCorrect: false, kind: "expression" },
    { id: "d02", label: "(-0.2)×(-120)", value: 24, isCorrect: false, kind: "expression" },
    { id: "d03", label: "19+5", value: 24, isCorrect: false, kind: "expression" },
    { id: "d04", label: "-96÷(-4)", value: 24, isCorrect: false, kind: "expression" },
    { id: "d05", label: "(-6)÷2×(-8)", value: 24, isCorrect: false, kind: "expression" },
    {
      id: "d06",
      label: "-2的4次方",
      value: null,
      isCorrect: false,
      kind: "expression",
      note: "表达有括号语义歧义，但无论常见解释均非 -24",
    },
    {
      id: "d07",
      label: "-48÷(-2)",
      value: 24,
      isCorrect: false,
      kind: "expression",
      note: "替换原始非算式干扰项“马祥”，避免出现与教学目标无关的选项。",
    },
  ],
};

export const ITEMS = GAME_DATA.items;
export const ITEM_MAP = new Map(ITEMS.map((item) => [item.id, item]));

export const DEFAULT_SETTINGS = {
  duration: GAME_DATA.meta.durationSeconds,
  target: GAME_DATA.meta.targetValue,
  correctPoints: GAME_DATA.meta.scoreCorrect,
  wrongPoints: Math.abs(GAME_DATA.meta.scoreWrong),
  minScore: GAME_DATA.meta.minScore,
  maxScore: GAME_DATA.meta.maxScore,
  sound: false,
  showCombo: true,
  independentShuffle: true,
  leftName: "红队",
  rightName: "蓝队",
};

export const SETTINGS_STORAGE_KEY = "classroom-split-pk-settings";

