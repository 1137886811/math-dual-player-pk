import React, { useEffect, useState } from "react";
import { QUESTION_TYPE_META } from "./questionBank.js";

const NUMERIC_KEYBOARD_KEYS = [
  { label: "7", value: "7" },
  { label: "8", value: "8" },
  { label: "9", value: "9" },
  { label: "⌫", action: "backspace", className: "keyboard-action" },
  { label: "4", value: "4" },
  { label: "5", value: "5" },
  { label: "6", value: "6" },
  { label: "清空", action: "clear", className: "keyboard-action" },
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "−", value: "-" },
  { label: "0", value: "0", className: "keyboard-zero" },
  { label: ".", value: "." },
  { label: "÷", value: "/" },
];

function chartPoint(x, y) {
  return `${20 + ((x + 3) / 6) * 220},${150 - ((y + 4) / 8) * 120}`;
}

export function CoordinateGraph({ graph, label }) {
  const gridLines = [];
  for (let index = -3; index <= 3; index += 1) {
    const x = 20 + ((index + 3) / 6) * 220;
    gridLines.push(<line key={`v-${index}`} x1={x} x2={x} y1="15" y2="150" />);
  }
  for (let index = -4; index <= 4; index += 1) {
    const y = 150 - ((index + 4) / 8) * 120;
    gridLines.push(<line key={`h-${index}`} x1="20" x2="240" y1={y} y2={y} />);
  }

  const startY = graph.slope * -3 + graph.intercept;
  const endY = graph.slope * 3 + graph.intercept;

  return (
    <svg
      className="coordinate-graph"
      viewBox="0 0 260 170"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={label ?? "一次函数坐标图"}
    >
      <g className="graph-grid">{gridLines}</g>
      <line className="graph-axis" x1="20" x2="240" y1="90" y2="90" />
      <line className="graph-axis" x1="130" x2="130" y1="15" y2="150" />
      <line
        className="graph-line"
        x1={chartPoint(-3, startY).split(",")[0]}
        y1={chartPoint(-3, startY).split(",")[1]}
        x2={chartPoint(3, endY).split(",")[0]}
        y2={chartPoint(3, endY).split(",")[1]}
      />
      <text x="244" y="86">x</text>
      <text x="135" y="14">y</text>
    </svg>
  );
}

export function GeometryDiagram({ diagram }) {
  if (diagram.kind === "circle") {
    return (
      <svg className="geometry-diagram" viewBox="60 0 180 175" preserveAspectRatio="xMidYMid meet" role="img" aria-label="圆心角与圆周角示意图">
        <circle className="diagram-outline" cx="150" cy="90" r="75" />
        <line x1="150" y1="90" x2="84" y2="55" />
        <line x1="150" y1="90" x2="216" y2="55" />
        <line x1="84" y1="55" x2="216" y2="55" />
        <path d="M129 80 A25 25 0 0 1 171 80" />
        <circle className="diagram-point" cx="150" cy="90" r="5" />
        <circle className="diagram-point" cx="84" cy="55" r="5" />
        <circle className="diagram-point" cx="216" cy="55" r="5" />
        <text x="141" y="112">O</text>
        <text x="73" y="45">A</text>
        <text x="219" y="45">B</text>
        <text x="145" y="30">C</text>
        <text x="119" y="72">{diagram.centralAngle ?? "?"}°</text>
      </svg>
    );
  }

  if (diagram.kind === "diameter") {
    return (
      <svg className="geometry-diagram" viewBox="20 0 260 175" preserveAspectRatio="xMidYMid meet" role="img" aria-label="直径所对圆周角示意图">
        <circle className="diagram-outline" cx="150" cy="86" r="70" />
        <line x1="80" y1="86" x2="220" y2="86" />
        <line x1="80" y1="86" x2="150" y2="24" />
        <line x1="220" y1="86" x2="150" y2="24" />
        <path d="M137 36 L150 49 L163 36" />
        <circle className="diagram-point" cx="80" cy="86" r="5" />
        <circle className="diagram-point" cx="220" cy="86" r="5" />
        <circle className="diagram-point" cx="150" cy="24" r="5" />
        <text x="69" y="110">A</text>
        <text x="221" y="110">B</text>
        <text x="145" y="18">C</text>
        <text x="132" y="78">90°</text>
      </svg>
    );
  }

  if (diagram.kind === "cyclicQuadrilateral") {
    return (
      <svg className="geometry-diagram" viewBox="20 0 260 175" preserveAspectRatio="xMidYMid meet" role="img" aria-label="圆内接四边形示意图">
        <circle className="diagram-outline" cx="150" cy="86" r="70" />
        <path d="M96 38 L204 48 L211 126 L89 128 Z" />
        <circle className="diagram-point" cx="96" cy="38" r="5" />
        <circle className="diagram-point" cx="204" cy="48" r="5" />
        <circle className="diagram-point" cx="211" cy="126" r="5" />
        <circle className="diagram-point" cx="89" cy="128" r="5" />
        <text x="82" y="30">A</text>
        <text x="207" y="40">B</text>
        <text x="215" y="145">C</text>
        <text x="67" y="147">D</text>
        <text x="106" y="64">∠A</text>
        <text x="176" y="113">∠C</text>
      </svg>
    );
  }

  if (diagram.kind === "parallel") {
    return (
      <svg className="geometry-diagram" viewBox="12 0 278 160" preserveAspectRatio="xMidYMid meet" role="img" aria-label="两条平行线与截线">
        <line x1="25" x2="275" y1="45" y2="45" />
        <line x1="25" x2="275" y1="115" y2="115" />
        <line x1="60" x2="245" y1="145" y2="15" />
        <path d="M95 45 A28 28 0 0 1 112 66" />
        <text x="70" y="38">{diagram.angle}°</text>
        <text x="266" y="41">l₁</text>
        <text x="266" y="111">l₂</text>
      </svg>
    );
  }

  return (
    <svg className="geometry-diagram" viewBox="12 0 276 175" preserveAspectRatio="xMidYMid meet" role="img" aria-label="三角形内角图">
      <path d="M150 20 L35 150 L265 150 Z" />
      <circle className="diagram-point" cx="150" cy="20" r="5" />
      <circle className="diagram-point" cx="35" cy="150" r="5" />
      <circle className="diagram-point" cx="265" cy="150" r="5" />
      <text x="143" y="15">A</text>
      <text x="20" y="166">B</text>
      <text x="270" y="166">C</text>
      <text x="106" y="137">{diagram.angles?.[0]}°</text>
      <text x="65" y="137">{diagram.angles?.[1]}°</text>
      <text x="214" y="137">?</text>
    </svg>
  );
}

export function NumberLine({ min, max, step, value, onChange, disabled = true }) {
  const width = 300;
  const start = 20;
  const end = 280;
  const positionFor = (number) => start + ((number - min) / (max - min)) * (end - start);
  const ticks = [];
  for (let number = min; number <= max + 0.0001; number += step) {
    const rounded = Number(number.toFixed(4));
    const x = positionFor(rounded);
    ticks.push(
      <g key={rounded}>
        <line x1={x} x2={x} y1="72" y2="88" />
        <text x={x} y="108">{Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}</text>
      </g>,
    );
  }

  const choose = (event) => {
    if (disabled || !onChange) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
    const raw = min + ratio * (max - min);
    const snapped = Math.round(raw / step) * step;
    onChange(Number(snapped.toFixed(4)));
  };

  const moveBy = (direction) => {
    if (disabled || value === null || value === undefined || !onChange) return;
    onChange(Number(Math.min(max, Math.max(min, value + direction * step)).toFixed(4)));
  };

  return (
    <div
      className={`number-line ${disabled ? "static" : "interactive"}`}
      role={disabled ? undefined : "slider"}
      tabIndex={disabled ? undefined : 0}
      aria-label={disabled ? "数轴示意图" : "点击选择数轴位置"}
      aria-valuemin={disabled ? undefined : min}
      aria-valuemax={disabled ? undefined : max}
      aria-valuenow={disabled ? undefined : value ?? min}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") moveBy(-1);
        if (event.key === "ArrowRight") moveBy(1);
      }}
    >
      <svg viewBox={`0 0 ${width} 130`} preserveAspectRatio="xMidYMid meet" onPointerDown={choose} role="img" aria-hidden={!disabled}>
        <line className="number-axis" x1={start} x2={end} y1="80" y2="80" />
        <path className="number-arrow" d="M20 80 l10 -6 M20 80 l10 6 M280 80 l-10 -6 M280 80 l-10 6" />
        <g className="number-ticks">{ticks}</g>
        {value !== null && value !== undefined && (
          <circle className="number-marker" cx={positionFor(value)} cy="80" r="9" />
        )}
      </svg>
    </div>
  );
}

function figureTypeClass(type) {
  return String(type).replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

export function QuestionFigure({ type, importance = "core", children }) {
  return (
    <div className={`figure-area figure-area-${figureTypeClass(type)} figure-${importance}`} data-figure-type={type}>
      {children}
    </div>
  );
}

export function QuestionVisual({ question }) {
  const meta = QUESTION_TYPE_META[question.type] ?? QUESTION_TYPE_META.choice;
  return (
    <div className={`question-visual type-${question.type}`}>
      <div className="question-kicker">
        <span className="question-icon">{meta.icon}</span>
        <span>{meta.label}</span>
        <span className="question-difficulty">{[1, 2, 3].map((level) => (level <= question.difficulty ? "★" : "☆"))}</span>
      </div>
      <h2>{question.prompt}</h2>
      {question.type === "numberLine" && (
        <QuestionFigure type="numberLine">
          <NumberLine min={question.min} max={question.max} step={question.step} />
        </QuestionFigure>
      )}
      {question.diagram && (
        <QuestionFigure type="geometry">
          <GeometryDiagram diagram={question.diagram} />
        </QuestionFigure>
      )}
      {question.type === "graphChoice" && (
        <QuestionFigure type="graphChoice" importance="supporting">
          <div className="graph-preview-label">选择最符合题目函数关系的坐标图</div>
        </QuestionFigure>
      )}
      {question.type === "errorFinding" && (
        <ol className="error-steps preview-steps">
          {question.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      )}
      {question.type === "ordering" && <div className="ordering-hint">点击步骤，按正确顺序排成一列</div>}
      {question.type === "boss" && <div className="boss-equation-mark">BOSS CHALLENGE</div>}
    </div>
  );
}

function NumericControls({ question, onSubmit, disabled, answerRecord }) {
  const [draft, setDraft] = useState("");
  const [keyboardOpen, setKeyboardOpen] = useState(true);
  useEffect(() => {
    setDraft("");
    setKeyboardOpen(true);
  }, [question.id]);

  const canSubmit = Boolean(draft.trim()) && !/^[-./]+$/.test(draft.trim());

  const submitDraft = () => {
    if (canSubmit && !disabled) onSubmit(draft.trim());
  };

  const submit = (event) => {
    event.preventDefault();
    submitDraft();
  };

  const pressKey = (key) => {
    if (disabled) return;
    setDraft((current) => {
      if (key.action === "backspace") return current.slice(0, -1);
      if (key.action === "clear") return "";
      if (key.value === "-") return current.startsWith("-") ? current.slice(1) : `-${current}`;
      if (key.value === "/") return current && !current.endsWith("/") && !current.includes("/") ? `${current}/` : current;
      if (key.value === ".") {
        const lastPart = current.split("/").pop() ?? "";
        return lastPart.includes(".") ? current : `${current}.`;
      }
      return `${current}${key.value}`;
    });
  };

  return (
    <form className="numeric-controls" onSubmit={submit}>
      <label>
        {question.inputLabel ?? "答案 ="}
        <input
          inputMode="none"
          value={answerRecord ? answerRecord.answerLabel : draft}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={() => setKeyboardOpen(true)}
          disabled={disabled}
          aria-label="输入答案"
        />
      </label>
      <div className="virtual-keyboard-heading">
        <span>数学虚拟键盘</span>
        <button
          type="button"
          className="keyboard-toggle"
          onClick={() => setKeyboardOpen((open) => !open)}
          aria-expanded={keyboardOpen}
        >
          {keyboardOpen ? "⌃ 收起" : "⌄ 打开"}
        </button>
      </div>
      {keyboardOpen && (
        <div className="virtual-keyboard" aria-label="数学虚拟键盘">
          {NUMERIC_KEYBOARD_KEYS.map((key) => (
            <button
              key={key.label}
              type="button"
              className={`virtual-key ${key.className ?? ""}`}
              onClick={() => pressKey(key)}
              disabled={disabled}
              aria-label={key.action === "backspace" ? "退格" : key.action === "clear" ? "清空" : key.label}
            >
              {key.label}
            </button>
          ))}
        </div>
      )}
      <button type="submit" disabled={disabled || !canSubmit}>{disabled ? "已提交" : "提交答案"}</button>
    </form>
  );
}

function ChoiceButton({ children, selected, disabled, onClick, className = "" }) {
  return (
    <button
      type="button"
      className={`answer-option ${selected ? "selected" : ""} ${className}`}
      disabled={disabled}
      aria-pressed={selected}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function OrderingControls({ question, onSubmit, disabled }) {
  const [ordered, setOrdered] = useState([]);
  useEffect(() => setOrdered([]), [question.id]);
  const append = (id) => {
    if (disabled) return;
    setOrdered((current) => current.includes(id) ? current : [...current, id]);
  };

  return (
    <div className="ordering-controls">
      <div className="ordered-preview">
        {ordered.length ? ordered.map((id, index) => (
          <span key={id}>{index + 1}. {question.steps.find((step) => step.id === id)?.text}</span>
        )) : <small>尚未排序</small>}
      </div>
      <div className="ordering-options">
        {question.steps.map((step) => (
          <ChoiceButton key={step.id} selected={ordered.includes(step.id)} disabled={disabled || ordered.includes(step.id)} onClick={() => append(step.id)}>
            {step.text}
          </ChoiceButton>
        ))}
      </div>
      <div className="ordering-actions">
        <button type="button" onClick={() => setOrdered([])} disabled={disabled || !ordered.length}>重排</button>
        <button type="button" onClick={() => onSubmit(ordered)} disabled={disabled || ordered.length !== question.steps.length}>提交顺序</button>
      </div>
    </div>
  );
}

export function QuestionControls({ question, answerRecord, onSubmit }) {
  const disabled = Boolean(answerRecord);
  const [numberLineValue, setNumberLineValue] = useState(null);
  useEffect(() => setNumberLineValue(null), [question.id]);

  if (question.type === "numeric" || question.type === "boss") {
    return <NumericControls question={question} onSubmit={onSubmit} disabled={disabled} answerRecord={answerRecord} />;
  }
  if (question.type === "numberLine") {
    return (
      <div className="number-line-answer">
        <NumberLine
          min={question.min}
          max={question.max}
          step={question.step}
          value={numberLineValue}
          onChange={setNumberLineValue}
          disabled={disabled}
        />
        <button type="button" onClick={() => onSubmit(numberLineValue)} disabled={disabled || numberLineValue === null}>
          {disabled ? "已提交" : "锁定位置"}
        </button>
      </div>
    );
  }
  if (question.type === "graphChoice") {
    return (
      <QuestionFigure type="graphChoice">
        <div className="graph-options">
          {question.graphs.map((graph) => (
            <ChoiceButton key={graph.id} selected={answerRecord?.answer === graph.id} disabled={disabled} onClick={() => onSubmit(graph.id)}>
              <span className="option-letter">{graph.id.toUpperCase()}</span>
              <CoordinateGraph graph={graph} label={`选项 ${graph.id.toUpperCase()} 坐标图`} />
            </ChoiceButton>
          ))}
        </div>
      </QuestionFigure>
    );
  }
  if (question.type === "ordering") {
    return <OrderingControls question={question} onSubmit={onSubmit} disabled={disabled} />;
  }

  const choices = question.choices ?? [
    { id: true, label: "正确" },
    { id: false, label: "错误" },
  ];
  return (
    <div className={`choice-controls ${question.type === "trueFalse" ? "boolean-controls" : ""}`}>
      {choices.map((choice) => (
        <ChoiceButton
          key={String(choice.id)}
          selected={answerRecord?.answer === choice.id}
          disabled={disabled}
          onClick={() => onSubmit(choice.id)}
          className={question.type === "trueFalse" ? (choice.id === true ? "correct-choice" : "wrong-choice") : ""}
        >
          <span className="option-letter">{question.type === "trueFalse" ? (choice.id === true ? "✓" : "×") : choice.id.toUpperCase()}</span>
          {choice.label}
        </ChoiceButton>
      ))}
    </div>
  );
}

