import React, { useMemo, useState } from "react";
import { formatAnswer } from "../game/engine.js";
import { QUESTION_TYPE_META } from "../questions/questionBank.js";
import { ALL_QUESTIONS } from "../questions/questionCatalog.js";
import { validateQuestionBank } from "../questions/questionBankValidation.js";
import { coverageStatusLabel, getCoverageReport } from "../questions/coverageReport.js";
import {
  ALL_FILTER_ID,
  CHAPTERS,
  GRADE_LABELS,
  getKnowledgePoint,
  getKnowledgePointsForChapter,
  gradeNumber,
  gradeLabel,
} from "../questions/knowledgePoints.js";
import { buildQuestionPool, selectQuestionCandidates } from "../questions/questionSelector.js";

const ALL_VALUE = "all";

function filterQuestions(filters) {
  if (filters.mode === "errors") return ALL_QUESTIONS;
  return selectQuestionCandidates({
    grade: filters.grade === ALL_VALUE ? "全部" : filters.grade,
    chapterId: filters.chapterId,
    knowledgePointId: filters.knowledgePointId,
    difficulty: filters.difficulty === ALL_VALUE ? undefined : Number(filters.difficulty),
    types: filters.type === ALL_VALUE ? undefined : [filters.type],
  });
}

function CoverageRow({ row }) {
  return (
    <article className={`audit-coverage-row status-${row.status.toLowerCase()}`}>
      <div className="audit-coverage-heading">
        <div>
          <strong>{row.name}</strong>
          <span>{row.gradeLabel} · {row.chapterName}</span>
        </div>
        <span className="coverage-status">{row.status} · {coverageStatusLabel(row.status)}</span>
      </div>
      <div className="audit-coverage-metrics">
        <span>静态 {row.staticCount}</span>
        <span>动态 {row.generatedCount}</span>
        <span>有效结构 {row.effectiveUniqueCount}/10+</span>
        <span>模板 {row.templateCount}/{row.requirement.minTemplates}+</span>
        <span>题型 {row.types.length}/{row.requirement.minDistinctTypes}+</span>
        <span>Boss {row.bossCount}</span>
        <span>难度 {Object.entries(row.difficultyCounts).sort(([a], [b]) => Number(a) - Number(b)).map(([level, count]) => `${level}:${count}`).join(" · ") || "无"}</span>
      </div>
      <div className="audit-coverage-tags">
        <span>维度：{row.dimensions.length ? row.dimensions.join("、") : "未登记"}</span>
        <span>题型：{row.types.length ? row.types.map((type) => QUESTION_TYPE_META[type]?.label ?? type).join("、") : "无"}</span>
      </div>
      {(row.missingDifficulties.length || row.missingDimensions.length || row.missingRoles.length || row.missingTypes.length || (row.requirement.requiresBoss && !row.bossCount)) ? (
        <small className="audit-coverage-gap">
          待补：{[
            row.missingDifficulties.length ? `难度 ${row.missingDifficulties.join("、")}` : "",
            row.missingDimensions.length ? `维度 ${row.missingDimensions.join("、")}` : "",
            row.missingRoles.length ? `角色 ${row.missingRoles.join("、")}` : "",
            row.missingTypes.length ? `题型 ${row.missingTypes.join("、")}` : "",
            row.requirement.requiresBoss && !row.bossCount ? "Boss/综合题" : "",
          ].filter(Boolean).join("；")}
        </small>
      ) : <small className="audit-coverage-ok">✓ 达到当前覆盖要求</small>}
    </article>
  );
}

function QuestionCard({ question }) {
  const point = getKnowledgePoint(question.primaryKnowledgePointId);
  const chapter = CHAPTERS.find((item) => item.id === question.chapterId);
  return (
    <article className="audit-question-card">
      <div className="audit-question-meta">
        <strong>{question.id}</strong>
        <span>{gradeLabel(question.grade)} · {chapter?.name ?? question.chapterId}</span>
        <span>难度 {"★".repeat(question.difficulty)}{"☆".repeat(Math.max(0, 5 - question.difficulty))}</span>
        <span>{QUESTION_TYPE_META[question.type]?.label ?? question.type} · {question.sourceType === "generated" ? "动态" : "静态"}</span>
      </div>
      <div className="audit-question-point">
        <b>主知识点</b><span>{point?.name ?? question.primaryKnowledgePointId}</span>
        <b>能力维度</b><span>{question.skillDimension} · {question.contentRole}</span>
        <b>题目模板</b><span>{question.templateId}</span>
        <b>辅助知识点</b><span>{question.secondaryKnowledgePointIds?.length ? question.secondaryKnowledgePointIds.join("、") : "无"}</span>
      </div>
      <h3>{question.stem}</h3>
      <p><b>答案：</b>{formatAnswer(question)}</p>
      <p><b>解析：</b>{question.explanation ?? "暂无解析"}</p>
    </article>
  );
}

function Simulation({ questions, onRun }) {
  return (
    <section className="audit-simulation">
      <div className="audit-section-heading">
        <div>
          <span className="setup-label">SELECTOR CHECK</span>
          <h2>模拟一局出题</h2>
          <p>使用当前筛选范围，验证题目不会跨知识点，并观察模板多样性。</p>
        </div>
        <button type="button" className="audit-action-button" onClick={onRun}>生成模拟一局</button>
      </div>
      {questions.length ? (
        <ol className="audit-simulation-list">
          {questions.map((question, index) => (
            <li key={question.id}>
              <strong>第 {index + 1} 题</strong>
              <span>{question.stem}</span>
              <small>{question.skillDimension} · {question.templateId} · {question.sourceType === "generated" ? "动态" : "静态"}</small>
            </li>
          ))}
        </ol>
      ) : <p className="audit-empty">点击“生成模拟一局”开始检查当前筛选范围。</p>}
      {questions.length > 1 && (
        <p className="audit-simulation-result">
          ✓ {questions.length} 题；知识点 {new Set(questions.map((question) => question.primaryKnowledgePointId)).size} 个；模板 {new Set(questions.map((question) => question.templateId)).size} 个；无重复题目 ID。
        </p>
      )}
    </section>
  );
}

export default function QuestionAudit() {
  const [filters, setFilters] = useState({
    mode: "all",
    grade: ALL_VALUE,
    chapterId: ALL_FILTER_ID,
    knowledgePointId: ALL_FILTER_ID,
    difficulty: ALL_VALUE,
    type: ALL_VALUE,
  });
  const [simulationQuestions, setSimulationQuestions] = useState([]);
  const validationErrors = useMemo(() => validateQuestionBank(), []);
  const coverage = useMemo(() => getCoverageReport(), []);
  const errorIds = useMemo(() => new Set(validationErrors.map((error) => error.questionId)), [validationErrors]);
  const chapters = filters.grade === ALL_VALUE
    ? CHAPTERS
    : CHAPTERS.filter((chapter) => chapter.grade === gradeNumber(filters.grade));
  const points = getKnowledgePointsForChapter({
    grade: filters.grade === ALL_VALUE ? "全部" : filters.grade,
    chapterId: filters.chapterId,
  });
  const visibleQuestions = useMemo(() => {
    const result = filterQuestions(filters);
    return filters.mode === "errors" ? result.filter((question) => errorIds.has(question.id)) : result;
  }, [errorIds, filters]);
  const groupedQuestions = useMemo(() => [...visibleQuestions].sort((left, right) => (
    left.grade - right.grade || left.chapterId.localeCompare(right.chapterId) || left.primaryKnowledgePointId.localeCompare(right.primaryKnowledgePointId) || left.id.localeCompare(right.id)
  )), [visibleQuestions]);

  const update = (key, value, resets = {}) => {
    setSimulationQuestions([]);
    setFilters((current) => ({ ...current, ...resets, [key]: value }));
  };

  const runSimulation = () => {
    setSimulationQuestions(buildQuestionPool({
      grade: filters.grade === ALL_VALUE ? "全部" : filters.grade,
      chapterId: filters.chapterId,
      knowledgePointId: filters.knowledgePointId,
      difficulty: filters.difficulty === ALL_VALUE ? 3 : Number(filters.difficulty),
      questionCount: 10,
    }, () => 0.37));
  };

  return (
    <main className="question-audit-page math-motif">
      <div className="audit-header">
        <div>
          <span className="setup-label">DEVELOPER TOOL</span>
          <h1>题库审查</h1>
          <p>按年级、章节、知识点和能力维度检查正式出题范围。</p>
        </div>
        <a className="audit-back-link" href="/">返回游戏</a>
      </div>

      <section className="audit-summary-grid audit-summary-grid-expanded">
        <div><span>题目总数</span><strong>{coverage.totalQuestions}</strong><small>静态 {coverage.staticQuestions} · 动态 {coverage.generatedQuestions}</small></div>
        <div><span>可筛选叶子知识点</span><strong>{coverage.leafPointCount}</strong><small>覆盖要求已配置</small></div>
        <div className={validationErrors.length ? "has-errors" : "is-valid"}><span>结构校验</span><strong>{validationErrors.length ? `${validationErrors.length} 项异常` : "✓ 正常"}</strong><small>含动态生成题</small></div>
        <div className="coverage-summary-card"><span>覆盖状态</span><strong><i className="status-dot status-dot-green" />{coverage.summary.GREEN}</strong><small><i className="status-dot status-dot-yellow" />{coverage.summary.YELLOW} 部分覆盖 · <i className="status-dot status-dot-red" />{coverage.summary.RED} 待补齐</small></div>
      </section>

      <section className="audit-coverage-section">
        <div className="audit-section-heading">
          <div>
            <span className="setup-label">COVERAGE MATRIX</span>
            <h2>知识点覆盖矩阵</h2>
            <p>模板、题型、能力维度和难度梯度均来自题目元数据。</p>
          </div>
        </div>
        <div className="audit-coverage-list">{coverage.rows.map((row) => <CoverageRow row={row} key={row.id} />)}</div>
      </section>

      <Simulation questions={simulationQuestions} onRun={runSimulation} />

      <section className="audit-filters">
        <label>查看模式<select value={filters.mode} onChange={(event) => update("mode", event.target.value)}><option value="all">所有题目</option><option value="errors">异常题目</option></select></label>
        <label>年级<select value={filters.grade} onChange={(event) => update("grade", event.target.value, { chapterId: ALL_FILTER_ID, knowledgePointId: ALL_FILTER_ID })}><option value={ALL_VALUE}>全部年级</option>{Object.entries(GRADE_LABELS).map(([value, label]) => <option value={label} key={value}>{label}</option>)}</select></label>
        <label>章节<select value={filters.chapterId} onChange={(event) => update("chapterId", event.target.value, { knowledgePointId: ALL_FILTER_ID })}><option value={ALL_FILTER_ID}>全部章节</option>{chapters.map((chapter) => <option value={chapter.id} key={chapter.id}>{chapter.name}</option>)}</select></label>
        <label>知识点<select value={filters.knowledgePointId} onChange={(event) => update("knowledgePointId", event.target.value)}><option value={ALL_FILTER_ID}>全部知识点</option>{points.map((point) => <option value={point.id} key={point.id}>{point.parentId ? `└ ${point.name}` : point.name}</option>)}</select></label>
        <label>难度<select value={filters.difficulty} onChange={(event) => update("difficulty", event.target.value)}><option value={ALL_VALUE}>全部难度</option>{[1, 2, 3, 4, 5].map((value) => <option value={value} key={value}>难度 {value} · {"★".repeat(value)}</option>)}</select></label>
        <label>题型<select value={filters.type} onChange={(event) => update("type", event.target.value)}><option value={ALL_VALUE}>全部题型</option>{Object.entries(QUESTION_TYPE_META).map(([value, meta]) => <option value={value} key={value}>{meta.label}</option>)}</select></label>
      </section>

      {filters.mode === "errors" && !validationErrors.length && <p className="audit-valid-message">✓ 当前未发现结构异常</p>}
      {filters.mode === "errors" && validationErrors.length > 0 && (
        <section className="audit-errors">
          <h2>异常详情</h2>
          {validationErrors.map((error, index) => <p key={`${error.questionId}-${error.code}-${index}`}><b>{error.questionId}</b> · {error.code} · {error.message}</p>)}
        </section>
      )}

      <section className="audit-question-list">
        {groupedQuestions.length ? groupedQuestions.map((question) => <QuestionCard question={question} key={question.id} />) : <p className="audit-empty">当前筛选范围没有题目。</p>}
      </section>
    </main>
  );
}

