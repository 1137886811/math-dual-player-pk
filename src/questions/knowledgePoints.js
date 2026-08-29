export const ALL_FILTER_ID = "all";

export const GRADE_LABELS = Object.freeze({
  7: "七年级",
  8: "八年级",
  9: "九年级",
});

export const GRADE_VALUES = Object.freeze(["全部", "七年级", "八年级", "九年级"]);

export const CHAPTERS = Object.freeze([
  { id: "g7-rational-numbers", grade: 7, name: "有理数" },
  { id: "g7-algebraic-expressions", grade: 7, name: "整式" },
  { id: "g7-linear-equations", grade: 7, name: "一元一次方程" },
  { id: "g7-intersecting-parallel-lines", grade: 7, name: "相交线与平行线" },
  { id: "g8-square-roots", grade: 8, name: "平方根与实数" },
  { id: "g8-triangles", grade: 8, name: "三角形" },
  { id: "g8-linear-function", grade: 8, name: "一次函数" },
  { id: "g9-quadratic-equations", grade: 9, name: "一元二次方程" },
  { id: "g9-quadratic-function", grade: 9, name: "二次函数" },
  { id: "g9-circle", grade: 9, name: "圆" },
]);

const POINT_LIST = [
  {
    id: "g7-rational-numbers",
    grade: 7,
    semester: 1,
    chapterId: "g7-rational-numbers",
    name: "有理数",
    description: "有理数相关的运算、数轴和表示。",
  },
  {
    id: "g7-rational-operations",
    grade: 7,
    semester: 1,
    chapterId: "g7-rational-numbers",
    parentId: "g7-rational-numbers",
    name: "有理数运算",
  },
  {
    id: "g7-rational-laws",
    grade: 7,
    semester: 1,
    chapterId: "g7-rational-numbers",
    parentId: "g7-rational-numbers",
    name: "有理数运算律",
  },
  {
    id: "g7-rational-powers",
    grade: 7,
    semester: 1,
    chapterId: "g7-rational-numbers",
    parentId: "g7-rational-numbers",
    name: "有理数的乘方",
  },
  {
    id: "g7-rational-fractions",
    grade: 7,
    semester: 1,
    chapterId: "g7-rational-numbers",
    parentId: "g7-rational-numbers",
    name: "分数与小数运算",
  },
  {
    id: "g7-number-line",
    grade: 7,
    semester: 1,
    chapterId: "g7-rational-numbers",
    parentId: "g7-rational-numbers",
    name: "数轴上的有理数",
  },
  {
    id: "g7-algebraic-expressions",
    grade: 7,
    semester: 1,
    chapterId: "g7-algebraic-expressions",
    name: "整式",
  },
  {
    id: "g7-like-terms",
    grade: 7,
    semester: 1,
    chapterId: "g7-algebraic-expressions",
    parentId: "g7-algebraic-expressions",
    name: "合并同类项",
  },
  {
    id: "g7-linear-equations",
    grade: 7,
    semester: 1,
    chapterId: "g7-linear-equations",
    name: "一元一次方程",
  },
  {
    id: "g7-linear-equation-solving",
    grade: 7,
    semester: 1,
    chapterId: "g7-linear-equations",
    parentId: "g7-linear-equations",
    name: "一元一次方程求解",
  },
  {
    id: "g7-linear-equation-error",
    grade: 7,
    semester: 1,
    chapterId: "g7-linear-equations",
    parentId: "g7-linear-equations",
    name: "方程求解纠错",
  },
  {
    id: "g7-linear-equation-steps",
    grade: 7,
    semester: 1,
    chapterId: "g7-linear-equations",
    parentId: "g7-linear-equations",
    name: "方程求解步骤",
  },
  {
    id: "g7-intersecting-parallel-lines",
    grade: 7,
    semester: 2,
    chapterId: "g7-intersecting-parallel-lines",
    name: "相交线与平行线",
  },
  {
    id: "g7-parallel-line-angles",
    grade: 7,
    semester: 2,
    chapterId: "g7-intersecting-parallel-lines",
    parentId: "g7-intersecting-parallel-lines",
    name: "平行线中的角",
  },
  {
    id: "g8-square-roots",
    grade: 8,
    semester: 2,
    chapterId: "g8-square-roots",
    name: "平方根与实数",
  },
  {
    id: "g8-arithmetic-square-root",
    grade: 8,
    semester: 2,
    chapterId: "g8-square-roots",
    parentId: "g8-square-roots",
    name: "算术平方根",
  },
  {
    id: "g8-triangles",
    grade: 8,
    semester: 1,
    chapterId: "g8-triangles",
    name: "三角形",
  },
  {
    id: "g8-triangle-angle-sum",
    grade: 8,
    semester: 1,
    chapterId: "g8-triangles",
    parentId: "g8-triangles",
    name: "三角形内角和",
  },
  {
    id: "g8-linear-function",
    grade: 8,
    semester: 2,
    chapterId: "g8-linear-function",
    name: "一次函数",
  },
  {
    id: "g8-linear-function-graph",
    grade: 8,
    semester: 2,
    chapterId: "g8-linear-function",
    parentId: "g8-linear-function",
    name: "一次函数图象",
  },
  {
    id: "g8-linear-function-expression",
    grade: 8,
    semester: 2,
    chapterId: "g8-linear-function",
    parentId: "g8-linear-function",
    name: "一次函数解析式",
  },
  {
    id: "g9-quadratic-equations",
    grade: 9,
    semester: 1,
    chapterId: "g9-quadratic-equations",
    name: "一元二次方程",
  },
  {
    id: "g9-quadratic-equation-solving",
    grade: 9,
    semester: 1,
    chapterId: "g9-quadratic-equations",
    parentId: "g9-quadratic-equations",
    name: "一元二次方程求解",
  },
  {
    id: "g9-quadratic-function",
    grade: 9,
    semester: 1,
    chapterId: "g9-quadratic-function",
    name: "二次函数",
  },
  {
    id: "g9-quadratic-function-properties",
    grade: 9,
    semester: 1,
    chapterId: "g9-quadratic-function",
    parentId: "g9-quadratic-function",
    name: "二次函数图象与性质",
  },
  {
    id: "g9-circle",
    grade: 9,
    semester: 2,
    chapterId: "g9-circle",
    name: "圆",
  },
  {
    id: "g9-circle-basic-properties",
    grade: 9,
    semester: 2,
    chapterId: "g9-circle",
    parentId: "g9-circle",
    name: "圆的基本性质",
  },
];

export const KNOWLEDGE_POINTS = Object.freeze(
  Object.fromEntries(POINT_LIST.map((point) => [point.id, Object.freeze(point)])),
);

export const LEGACY_KNOWLEDGE_POINT_MAP = Object.freeze({
  有理数: "g7-rational-numbers",
  分数运算: "g7-rational-fractions",
  整式运算: "g7-algebraic-expressions",
  幂运算: "g7-rational-powers",
  一元一次方程: "g7-linear-equations",
  数轴与实数: "g7-number-line",
  实数: "g8-square-roots",
  函数图像: "g8-linear-function",
  几何图形: "g8-triangles",
});

export function gradeLabel(value) {
  if (value === "全部" || value === "all" || value === undefined || value === null) return "全部";
  return GRADE_LABELS[value] ?? String(value);
}

export function gradeNumber(value) {
  if (typeof value === "number" && [7, 8, 9].includes(value)) return value;
  const match = Object.entries(GRADE_LABELS).find(([, label]) => label === value);
  return match ? Number(match[0]) : null;
}

export function resolveKnowledgePointId(value) {
  if (!value || value === "全部" || value === ALL_FILTER_ID) return ALL_FILTER_ID;
  if (KNOWLEDGE_POINTS[value]) return value;
  if (LEGACY_KNOWLEDGE_POINT_MAP[value]) return LEGACY_KNOWLEDGE_POINT_MAP[value];
  const matchingPoint = POINT_LIST.find((point) => point.name === value);
  return matchingPoint?.id ?? ALL_FILTER_ID;
}

export function normalizeSettings(settings) {
  const source = settings ?? {};
  const { topic: legacyTopic, selectedTopic, ...rest } = source;
  const grade = gradeLabel(source.grade);
  const requestedKnowledgePoint = source.knowledgePointId && source.knowledgePointId !== ALL_FILTER_ID
    ? source.knowledgePointId
    : selectedTopic ?? legacyTopic ?? source.knowledgePointId;
  let knowledgePointId = resolveKnowledgePointId(
    requestedKnowledgePoint,
  );
  let chapterId = CHAPTERS.some((chapter) => chapter.id === source.chapterId)
    ? source.chapterId
    : ALL_FILTER_ID;
  const numericGrade = gradeNumber(grade);
  const selectedChapter = CHAPTERS.find((chapter) => chapter.id === chapterId);
  if (selectedChapter && numericGrade !== null && selectedChapter.grade !== numericGrade) {
    chapterId = ALL_FILTER_ID;
  }
  const selectedPoint = getKnowledgePoint(knowledgePointId);
  if (
    selectedPoint &&
    ((numericGrade !== null && selectedPoint.grade !== numericGrade) ||
      (chapterId !== ALL_FILTER_ID && selectedPoint.chapterId !== chapterId))
  ) {
    knowledgePointId = ALL_FILTER_ID;
  }
  return { ...rest, grade, chapterId, knowledgePointId };
}

export function getKnowledgePoint(id) {
  return id && id !== ALL_FILTER_ID ? KNOWLEDGE_POINTS[id] : null;
}

export function getDescendantKnowledgePointIds(id) {
  const point = getKnowledgePoint(id);
  if (!point) return null;
  const descendants = POINT_LIST
    .filter((candidate) => candidate.chapterId === point.chapterId)
    .filter((candidate) => candidate.id === point.id || candidate.parentId === point.id)
    .map((candidate) => candidate.id);
  return descendants.length ? descendants : [point.id];
}

export function getChaptersForGrade(grade) {
  const numericGrade = gradeNumber(grade);
  return CHAPTERS.filter((chapter) => numericGrade === null || chapter.grade === numericGrade);
}

export function getKnowledgePointsForChapter({ grade = "全部", chapterId = ALL_FILTER_ID } = {}) {
  const numericGrade = gradeNumber(grade);
  return POINT_LIST.filter((point) => (
    (numericGrade === null || point.grade === numericGrade) &&
    (chapterId === ALL_FILTER_ID || point.chapterId === chapterId)
  ));
}

export function knowledgePointDisplayName(id) {
  return getKnowledgePoint(id)?.name ?? "全部知识点";
}

export function knowledgePointPath(id) {
  const point = getKnowledgePoint(id);
  if (!point) return "全部知识点";
  const chapter = CHAPTERS.find((item) => item.id === point.chapterId);
  const parent = point.parentId ? KNOWLEDGE_POINTS[point.parentId] : null;
  const names = [chapter?.name, parent?.name, point.name].filter(Boolean);
  return names.filter((name, index) => index === 0 || name !== names[index - 1]).join(" · ");
}

