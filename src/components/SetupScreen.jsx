import React from "react";
import {
  AVATARS,
  DIFFICULTY_OPTIONS,
  GRADE_OPTIONS,
  MODE_OPTIONS,
  QUESTION_COUNT_OPTIONS,
} from "../game/config.js";
import { TOPIC_OPTIONS } from "../questions/questionBank.js";

function Field({ label, children, hint }) {
  return (
    <label className="setup-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export default function SetupScreen({ settings, onChange, onStart }) {
  const update = (key, value) => onChange({ ...settings, [key]: value });

  return (
    <main className="setup-screen math-motif">
      <div className="setup-brand">
        <span className="brand-mark">∑</span>
        <div>
          <p>MATH ARENA / CLASSROOM MODE</p>
          <h1>初中数学双人 PK</h1>
        </div>
      </div>
      <p className="setup-lead">把每一道数学题，变成一次进攻和反超的机会。</p>

      <section className="setup-card">
        <div className="player-setup-grid">
          <div className="player-setup player-setup-left">
            <span className="setup-label">PLAYER A</span>
            <div className="setup-avatar">{AVATARS[0]}</div>
            <Field label="玩家名称">
              <input value={settings.leftName} maxLength={12} onChange={(event) => update("leftName", event.target.value)} />
            </Field>
            <p className="setup-accent-copy">先手不等于胜利，稳定得分才是关键。</p>
          </div>
          <div className="setup-vs">VS</div>
          <div className="player-setup player-setup-right">
            <span className="setup-label">PLAYER B</span>
            <div className="setup-avatar">{AVATARS[1]}</div>
            <Field label="玩家名称">
              <input value={settings.rightName} maxLength={12} onChange={(event) => update("rightName", event.target.value)} />
            </Field>
            <p className="setup-accent-copy">读题、判断、出手，抓住每个回合。</p>
          </div>
        </div>

        <div className="setup-divider" />
        <div className="setup-options">
          <div>
            <span className="setup-label">MATCH CONFIG</span>
            <h2>选择本局训练范围</h2>
          </div>
          <div className="setup-fields-grid">
            <Field label="年级">
              <select value={settings.grade} onChange={(event) => update("grade", event.target.value)}>
                {GRADE_OPTIONS.map((option) => <option key={option}>{option}</option>)}
              </select>
            </Field>
            <Field label="知识点">
              <select value={settings.topic} onChange={(event) => update("topic", event.target.value)}>
                {TOPIC_OPTIONS.map((option) => <option key={option}>{option}</option>)}
              </select>
            </Field>
            <Field label="难度">
              <select value={settings.difficulty} onChange={(event) => update("difficulty", Number(event.target.value))}>
                {DIFFICULTY_OPTIONS.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
              </select>
            </Field>
            <Field label="题目数量">
              <select value={settings.questionCount} onChange={(event) => update("questionCount", Number(event.target.value))}>
                {QUESTION_COUNT_OPTIONS.map((option) => <option value={option} key={option}>{option} 题</option>)}
              </select>
            </Field>
            <Field label="比赛模式">
              <select value={settings.mode} onChange={(event) => update("mode", event.target.value)}>
                {MODE_OPTIONS.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
              </select>
            </Field>
          </div>
        </div>

        <div className="setup-footer">
          <div>
            <span className="ready-dot" />
            <span>READY FOR MATCH</span>
            <small>最后一题将进入 Final Boss</small>
          </div>
          <button className="primary-action" type="button" onClick={onStart}>⚔ 开始 PK</button>
        </div>
      </section>
      <p className="setup-footnote">适合课堂投屏 · 双人同时作答 · 支持键盘和触控</p>
    </main>
  );
}

