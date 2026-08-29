export const CONTENT_ROLES = Object.freeze([
  "concept",
  "calculation",
  "visual",
  "process",
  "misconception",
  "application",
  "comprehensive",
]);

const requirement = ({
  minTemplates = 3,
  minDistinctTypes = 2,
  requiredDifficulties = [1, 2],
  requiredDimensions = [],
  requiredRoles = [],
  requiredTypes = [],
  requiresBoss = false,
} = {}) => Object.freeze({
  minTemplates,
  minDistinctTypes,
  requiredDifficulties: Object.freeze(requiredDifficulties),
  requiredDimensions: Object.freeze(requiredDimensions),
  requiredRoles: Object.freeze(requiredRoles),
  requiredTypes: Object.freeze(requiredTypes),
  requiresBoss,
});

export const KNOWLEDGE_POINT_COVERAGE_REQUIREMENTS = Object.freeze({
  "g7-rational-operations": requirement({
    minTemplates: 4,
    requiredDimensions: ["有理数加减", "有理数混合运算", "有理数符号"],
    requiredRoles: ["calculation", "misconception"],
  }),
  "g7-rational-laws": requirement({
    requiredDifficulties: [1, 2, 3],
    requiredDimensions: ["交换律", "分配律"],
    requiredRoles: ["concept", "calculation"],
  }),
  "g7-rational-powers": requirement({
    requiredDimensions: ["乘方符号", "奇次幂符号", "偶次幂规律"],
    requiredRoles: ["concept", "calculation", "misconception"],
  }),
  "g7-rational-fractions": requirement({
    requiredDifficulties: [1, 2, 3],
    requiredDimensions: ["小数分数互化", "分数通分", "分数除法"],
    requiredRoles: ["concept", "calculation"],
  }),
  "g7-number-line": requirement({
    requiredDimensions: ["数轴定位", "有理数大小比较", "数轴中点与距离"],
    requiredRoles: ["visual", "concept", "application"],
  }),
  "g7-like-terms": requirement({
    requiredDimensions: ["同类项合并", "同类项辨认", "同类项易错点"],
    requiredRoles: ["concept", "calculation", "misconception"],
  }),
  "g7-linear-equation-solving": requirement({
    minTemplates: 8,
    requiredDifficulties: [1, 2, 3],
    requiredDimensions: ["方程解的检验", "去括号", "去分母", "方程建模"],
    requiredRoles: ["concept", "calculation", "application", "comprehensive"],
    requiredTypes: ["choice", "numeric", "boss"],
    requiresBoss: true,
  }),
  "g7-linear-equation-error": requirement({
    requiredDimensions: ["移项易错点", "去括号易错点", "等式变形辨析"],
    requiredRoles: ["concept", "misconception"],
    requiredTypes: ["errorFinding", "choice"],
  }),
  "g7-linear-equation-steps": requirement({
    requiredDifficulties: [1, 2, 3],
    requiredDimensions: ["方程步骤", "方程步骤判断"],
    requiredRoles: ["process"],
    requiredTypes: ["ordering", "choice"],
  }),
  "g7-parallel-line-angles": requirement({
    requiredDimensions: ["同位角", "同旁内角", "同旁内角互补"],
    requiredRoles: ["concept", "visual"],
    requiredTypes: ["geometry", "choice", "trueFalse"],
  }),
  "g8-arithmetic-square-root": requirement({
    requiredDifficulties: [1, 2, 3],
    requiredDimensions: ["算术平方根计算", "平方根与算术平方根", "根式定义域"],
    requiredRoles: ["concept", "calculation", "misconception", "comprehensive"],
    requiresBoss: true,
  }),
  "g8-triangle-angle-sum": requirement({
    requiredDimensions: ["三角形内角和", "直角三角形角关系"],
    requiredRoles: ["concept", "calculation", "visual"],
    requiredTypes: ["geometry", "numeric", "choice"],
  }),
  "g8-linear-function-graph": requirement({
    requiredDifficulties: [1, 2, 3],
    requiredDimensions: ["斜率与纵截距", "函数值", "增减性"],
    requiredRoles: ["visual", "calculation", "concept"],
    requiredTypes: ["graphChoice", "numeric", "trueFalse"],
  }),
  "g8-linear-function-expression": requirement({
    requiredDifficulties: [1, 2, 3],
    requiredDimensions: ["待定系数法", "函数值", "截距概念"],
    requiredRoles: ["concept", "calculation", "application", "comprehensive"],
    requiredTypes: ["choice", "numeric", "boss"],
    requiresBoss: true,
  }),
  "g9-quadratic-equation-solving": requirement({
    requiredDifficulties: [1, 2, 3],
    requiredDimensions: ["因式分解解方程", "根的判别", "根的计算"],
    requiredRoles: ["concept", "calculation", "comprehensive"],
    requiredTypes: ["choice", "numeric", "boss"],
    requiresBoss: true,
  }),
  "g9-quadratic-function-properties": requirement({
    requiredDifficulties: [1, 2, 3],
    requiredDimensions: ["顶点与配方", "开口方向", "函数值", "对称轴"],
    requiredRoles: ["concept", "calculation", "visual", "comprehensive"],
    requiredTypes: ["choice", "numeric", "boss"],
    requiresBoss: true,
  }),
  "g9-circle-basic-properties": requirement({
    requiredDifficulties: [1, 2, 3],
    requiredDimensions: ["半径与直径", "圆心角与圆周角", "直径与弦"],
    requiredRoles: ["concept", "calculation", "visual", "comprehensive"],
    requiredTypes: ["choice", "geometry", "trueFalse", "boss"],
    requiresBoss: true,
  }),
});

export function getCoverageRequirement(knowledgePointId) {
  return KNOWLEDGE_POINT_COVERAGE_REQUIREMENTS[knowledgePointId] ?? requirement();
}

