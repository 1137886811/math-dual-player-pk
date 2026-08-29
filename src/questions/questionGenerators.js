const LINEAR_EQUATION_SPECS = Object.freeze([
  {
    suffix: "direct",
    difficulty: 1,
    prompt: "动态题：解方程 3x + 4 = 19，求 x。",
    answer: 5,
    dimension: "移项与合并",
    role: "calculation",
    explanation: "移项得 3x=15，所以 x=5。",
  },
  {
    suffix: "two-sided",
    difficulty: 2,
    prompt: "动态题：解方程 3x + 4 = 2x + 9，求 x。",
    answer: 5,
    dimension: "移项与合并",
    role: "calculation",
    explanation: "移项得 3x-2x=9-4，所以 x=5。",
  },
  {
    suffix: "parentheses",
    difficulty: 2,
    prompt: "动态题：解方程 4(x - 2) = 20，求 x。",
    answer: 7,
    dimension: "去括号",
    role: "calculation",
    explanation: "两边同除以 4 得 x-2=5，所以 x=7。",
  },
  {
    suffix: "fraction",
    difficulty: 3,
    prompt: "动态题：解方程 (x + 5) ÷ 3 = 6，求 x。",
    answer: 13,
    dimension: "去分母",
    role: "calculation",
    explanation: "两边乘 3 得 x+5=18，所以 x=13。",
  },
  {
    suffix: "negative",
    difficulty: 3,
    prompt: "动态题：解方程 5x - 7 = 2x + 8，求 x。",
    answer: 5,
    dimension: "含负数项方程",
    role: "calculation",
    explanation: "移项得 3x=15，所以 x=5。",
  },
  {
    suffix: "nested",
    difficulty: 3,
    prompt: "动态题：解方程 2(x + 3) = x + 11，求 x。",
    answer: 5,
    dimension: "去括号与移项",
    role: "comprehensive",
    explanation: "去括号得 2x+6=x+11，移项得 x=5。",
  },
]);

function normalizedIndex(index) {
  const numericIndex = Number(index);
  return Number.isFinite(numericIndex) ? Math.abs(Math.trunc(numericIndex)) : 0;
}

function signedConstant(value) {
  return value < 0 ? ` - ${Math.abs(value)}` : ` + ${value}`;
}

function makeGeneratedQuestion({ id, prompt, answer, difficulty, dimension, role, templateId, explanation }) {
  return Object.freeze({
    id,
    type: "numeric",
    difficulty,
    prompt,
    stem: prompt,
    answer,
    inputLabel: "x =",
    explanation,
    grade: 7,
    semester: 1,
    chapterId: "g7-linear-equations",
    primaryKnowledgePointId: "g7-linear-equation-solving",
    secondaryKnowledgePointIds: [],
    topic: "一元一次方程求解",
    templateId,
    questionSignature: templateId,
    skillDimension: dimension,
    contentRole: role,
    sourceType: "generated",
    source: "linear-equation-generator",
  });
}

export function generateLinearEquationQuestion(index = 0) {
  const spec = LINEAR_EQUATION_SPECS[normalizedIndex(index) % LINEAR_EQUATION_SPECS.length];
  return makeGeneratedQuestion({
    id: `generated-linear-equation-${spec.suffix}`,
    prompt: spec.prompt,
    answer: spec.answer,
    difficulty: spec.difficulty,
    dimension: spec.dimension,
    role: spec.role,
    templateId: `generated-linear-${spec.suffix}`,
    explanation: spec.explanation,
  });
}

export function generateLinearEquationSample(index = 0) {
  const sampleIndex = normalizedIndex(index);
  const mode = sampleIndex % 4;
  const x = (sampleIndex % 11) - 5;

  if (mode === 0) {
    const coefficient = 2 + (sampleIndex % 4);
    const constant = (sampleIndex % 7) - 3;
    const right = coefficient * x + constant;
    return makeGeneratedQuestion({
      id: `generated-linear-sample-${sampleIndex}`,
      prompt: `动态样本：解方程 ${coefficient}x${signedConstant(constant)} = ${right}，求 x。`,
      answer: x,
      difficulty: 1,
      dimension: "移项与合并",
      role: "calculation",
      templateId: "generated-linear-sample-direct",
      explanation: `移项后 ${coefficient}x=${right - constant}，所以 x=${x}。`,
    });
  }

  if (mode === 1) {
    const leftCoefficient = 3 + (sampleIndex % 3);
    const rightCoefficient = 1 + (sampleIndex % 2);
    const leftConstant = (sampleIndex % 5) - 2;
    const rightConstant = (leftCoefficient - rightCoefficient) * x + leftConstant;
    return makeGeneratedQuestion({
      id: `generated-linear-sample-${sampleIndex}`,
      prompt: `动态样本：解方程 ${leftCoefficient}x${signedConstant(leftConstant)} = ${rightCoefficient}x${signedConstant(rightConstant)}，求 x。`,
      answer: x,
      difficulty: 2,
      dimension: "移项与合并",
      role: "calculation",
      templateId: "generated-linear-sample-two-sided",
      explanation: `合并同类项后 ${leftCoefficient - rightCoefficient}x=${rightConstant - leftConstant}，所以 x=${x}。`,
    });
  }

  if (mode === 2) {
    const coefficient = 2 + (sampleIndex % 4);
    const offset = (sampleIndex % 5) - 2;
    const right = coefficient * (x + offset);
    return makeGeneratedQuestion({
      id: `generated-linear-sample-${sampleIndex}`,
      prompt: `动态样本：解方程 ${coefficient}(x${signedConstant(offset)}) = ${right}，求 x。`,
      answer: x,
      difficulty: 2,
      dimension: "去括号",
      role: "calculation",
      templateId: "generated-linear-sample-parentheses",
      explanation: `两边同除以 ${coefficient} 得 x${signedConstant(offset)}=${x + offset}，所以 x=${x}。`,
    });
  }

  const denominator = 2 + (sampleIndex % 4);
  const offset = (sampleIndex % 5) - 2;
  const right = 2 + (sampleIndex % 6);
  const answer = denominator * right - offset;
  return makeGeneratedQuestion({
    id: `generated-linear-sample-${sampleIndex}`,
    prompt: `动态样本：解方程 (x${signedConstant(offset)}) ÷ ${denominator} = ${right}，求 x。`,
    answer,
    difficulty: 3,
    dimension: "去分母",
    role: "comprehensive",
    templateId: "generated-linear-sample-fraction",
    explanation: `两边乘 ${denominator} 得 x${signedConstant(offset)}=${denominator * right}，所以 x=${answer}。`,
  });
}

export const QUESTION_GENERATORS = Object.freeze([
  Object.freeze({
    id: "linear-equation-generator",
    label: "一元一次方程参数化生成器",
    primaryKnowledgePointId: "g7-linear-equation-solving",
    outputCount: LINEAR_EQUATION_SPECS.length,
    generate: generateLinearEquationQuestion,
  }),
]);

export function generateDynamicQuestions() {
  return Object.freeze(QUESTION_GENERATORS.flatMap((generator) => (
    Array.from({ length: generator.outputCount }, (_, index) => generator.generate(index))
  )));
}

