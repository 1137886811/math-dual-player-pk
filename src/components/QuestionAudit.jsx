import React, { useMemo, useState } from "react";
import { formatAnswer } from "../game/engine.js";
import { QUESTIONS, QUESTION_TYPE_META } from "../questions/questionBank.js";
import { validateQuestionBank } from "../questions/questionBankValidation.js";
import {
  ALL_FILTER_ID,
  CHAPTERS,
  GRADE_LABELS,
  getKnowledgePoint,
  getKnowledgePointsForChapter,
  gradeNumber,
  gradeLabel,
} from "../questions/knowledgePoints.js";
import { selectQuestionCandidates } from "../questions/questionSelector.js";

const ALL_VALUE = "all";

function filterQuestions(questions, filters) {
  if (filters.mode === "errors") return questions;
  return selectQuestionCandidates({
    grade: filters.grade === ALL_VALUE ? "全部" : filters.grade,
    chapterId: filters.chapterId,
    knowledgePointId: filters.knowledgePointId,
    difficulty: filters.difficulty === ALL_VALUE ? undefined : Number(filters.difficulty),
    types: filters.type === ALL_VALUE ? undefined : [filters.type],
  });
}

function QuestionCard({ question }) {
  const point = getKnowledgePoint(question.primaryKnowledgePointId);
  const chapter = CHAPTERS.find((item) => item.id === question.chapterId);
  return (
    <article className="audit-question-card">
      <div className="audit-question-meta">
        <strong>{question.id}</strong>
        <span>{gradeLabel(question.grade)} · {chapter?.name ?? question.chapterId}</span>
        <span>难度 {"★".repeat(question.difficulty)}{"☆".repeat(Math.max(0, 3 - question.difficulty))}</span>
        <span>{QUESTION_TYPE_META[question.type]?.label ?? question.type}</span>
      </div>
      <div className="audit-question-point">
        <b>主知识点</b><span>{point?.name ?? question.primaryKnowledgePointId}</span>
        <b>辅助知识点</b><span>{question.secondaryKnowledgePointIds?.length ? question.secondaryKnowledgePointIds.join("、") : "无"}</span>
      </div>
      <h3>{question.stem}</h3>
      <p><b>答案：</b>{formatAnswer(question)}</p>
      <p><b>解析：</b>{question.explanation ?? "暂无解析"}</p>
    </article>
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
  const validationErrors = useMemo(() => validateQuestionBank(), []);
  const errorIds = useMemo(() => new Set(validationErrors.map((error) => error.questionId)), [validationErrors]);
  const chapters = filters.grade === ALL_VALUE
    ? CHAPTERS
    : CHAPTERS.filter((chapter) => chapter.grade === gradeNumber(filters.grade));
  const points = getKnowledgePointsForChapter({
    grade: filters.grade === ALL_VALUE ? "全部" : filters.grade,
    chapterId: filters.chapterId,
  });
  const visibleQuestions = useMemo(() => {
    const source = filters.mode === "errors" ? QUESTIONS.filter((question) => errorIds.has(question.id)) : QUESTIONS;
    return filterQuestions(source, filters);
  }, [errorIds, filters]);
  const groupedQuestions = useMemo(() => [...visibleQuestions].sort((left, right) => (
    left.grade - right.grade || left.chapterId.localeCompare(right.chapterId) || left.primaryKnowledgePointId.localeCompare(right.primaryKnowledgePointId) || left.id.localeCompare(right.id)
  )), [visibleQuestions]);

  const update = (key, value, resets = {}) => setFilters((current) => ({ ...current, ...resets, [key]: value }));

  return (
    <main className="question-audit-page math-motif">
      <div className="audit-header">
        <div>
          <span className="setup-label">DEVELOPER TOOL</span>
          <h1>题库审查</h1>
          <p>按年级、章节和主知识点检查正式出题范围。</p>
        </div>
        <a className="audit-back-link" href="/">返回游戏</a>
      </div>

      <section className="audit-summary-grid">
        <div><span>题目总数</span><strong>{QUESTIONS.length}</strong></div>
        <div><span>当前匹配</span><strong>{visibleQuestions.length}</strong></div>
        <div className={validationErrors.length ? "has-errors" : "is-valid"}>
          <span>结构校验</span><strong>{validationErrors.length ? `${validationErrors.length} 项异常` : "✓ 正常"}</strong>
        </div>
      </section>

      <section className="audit-filters">
        <label>查看模式<select value={filters.mode} onChange={(event) => update("mode", event.target.value)}><option value="all">所有题目</option><option value="errors">异常题目</option></select></label>
        <label>年级<select value={filters.grade} onChange={(event) => update("grade", event.target.value, { chapterId: ALL_FILTER_ID, knowledgePointId: ALL_FILTER_ID })}><option value={ALL_VALUE}>全部年级</option>{Object.entries(GRADE_LABELS).map(([value, label]) => <option value={label} key={value}>{label}</option>)}</select></label>
        <label>章节<select value={filters.chapterId} onChange={(event) => update("chapterId", event.target.value, { knowledgePointId: ALL_FILTER_ID })}><option value={ALL_FILTER_ID}>全部章节</option>{chapters.map((chapter) => <option value={chapter.id} key={chapter.id}>{chapter.name}</option>)}</select></label>
        <label>知识点<select value={filters.knowledgePointId} onChange={(event) => update("knowledgePointId", event.target.value)}><option value={ALL_FILTER_ID}>全部知识点</option>{points.map((point) => <option value={point.id} key={point.id}>{point.parentId ? `└ ${point.name}` : point.name}</option>)}</select></label>
        <label>难度<select value={filters.difficulty} onChange={(event) => update("difficulty", event.target.value)}><option value={ALL_VALUE}>全部难度</option>{[1, 2, 3, 4, 5].map((value) => <option value={value} key={value}>{"★".repeat(value)}</option>)}</select></label>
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

