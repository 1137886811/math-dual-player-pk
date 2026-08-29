import React, { useMemo, useState } from "react";
import { ALL_QUESTIONS } from "../questions/questionCatalog.js";
import { CHAPTERS, gradeLabel, getKnowledgePoint } from "../questions/knowledgePoints.js";
import {
  CoordinateGraph,
  GeometryDiagram,
  NumberLine,
  QuestionFigure,
} from "../questions/QuestionRenderer.jsx";

const FIGURE_TYPES = ["全部题图", "geometry", "numberLine", "graphChoice"];
const FIGURE_TYPE_LABELS = {
  geometry: "几何图",
  numberLine: "数轴图",
  graphChoice: "函数坐标图",
};

function renderFigure(question) {
  if (question.diagram) {
    return (
      <QuestionFigure type="geometry">
        <GeometryDiagram diagram={question.diagram} />
      </QuestionFigure>
    );
  }

  if (question.type === "numberLine") {
    return (
      <QuestionFigure type="numberLine">
        <NumberLine min={question.min} max={question.max} step={question.step} />
      </QuestionFigure>
    );
  }

  return (
    <QuestionFigure type="graphChoice">
      <div className="figure-audit-graph-grid">
        {question.graphs.map((graph) => (
          <div className="figure-audit-graph-card" key={graph.id}>
            <strong>{graph.id.toUpperCase()}</strong>
            <CoordinateGraph graph={graph} label={`选项 ${graph.id.toUpperCase()} 坐标图`} />
          </div>
        ))}
      </div>
    </QuestionFigure>
  );
}

function figureLabel(question) {
  if (question.diagram) return FIGURE_TYPE_LABELS.geometry;
  return FIGURE_TYPE_LABELS[question.type] ?? question.type;
}

export default function QuestionFigureAudit() {
  const [type, setType] = useState(FIGURE_TYPES[0]);
  const allFigureQuestions = useMemo(() => ALL_QUESTIONS.filter((question) => (
    ["numberLine", "graphChoice"].includes(question.type) || question.diagram
  )), []);
  const questions = useMemo(() => allFigureQuestions.filter((question) => {
    if (type === FIGURE_TYPES[0]) return true;
    if (type === "geometry") return Boolean(question.diagram);
    return question.type === type;
  }), [allFigureQuestions, type]);
  const geometryCount = allFigureQuestions.filter((question) => question.diagram).length;
  const numberLineCount = allFigureQuestions.filter((question) => question.type === "numberLine").length;
  const graphCount = allFigureQuestions.filter((question) => question.type === "graphChoice").length;

  return (
    <main className="question-figure-audit-page math-motif">
      <div className="audit-header figure-audit-header">
        <div>
          <span className="setup-label">DEVELOPER TOOL</span>
          <h1>题图审查</h1>
          <p>批量预览所有依赖图形解题的题目，检查容器尺寸、标签、线条和响应式表现。</p>
        </div>
        <div className="figure-audit-links">
          <a className="audit-back-link" href="?debug=questions">题库审查</a>
          <a className="audit-back-link" href="/">返回游戏</a>
        </div>
      </div>

      <section className="figure-audit-toolbar">
        <div>
          <strong>共 {questions.length} 道题图</strong>
          <span>几何 {geometryCount} · 数轴 {numberLineCount} · 函数坐标图 {graphCount}</span>
        </div>
        <label>
          图形类型
          <select value={type} onChange={(event) => setType(event.target.value)}>
            {FIGURE_TYPES.map((value) => (
              <option value={value} key={value}>{value === FIGURE_TYPES[0] ? value : FIGURE_TYPE_LABELS[value]}</option>
            ))}
          </select>
        </label>
      </section>

      <section className="figure-audit-grid">
        {questions.map((question) => {
          const chapter = CHAPTERS.find((item) => item.id === question.chapterId);
          const point = getKnowledgePoint(question.primaryKnowledgePointId);
          return (
            <article className={`figure-audit-card figure-audit-card-${question.type}`} key={question.id}>
              <header>
                <div>
                  <strong>{question.id}</strong>
                  <span>{gradeLabel(question.grade)} · {chapter?.name ?? question.chapterId}</span>
                </div>
                <span className="figure-audit-type">{figureLabel(question)}</span>
              </header>
              <h2>{question.prompt}</h2>
              <p className="figure-audit-point">知识点：{point?.name ?? question.primaryKnowledgePointId}</p>
              {renderFigure(question)}
            </article>
          );
        })}
      </section>
    </main>
  );
}

