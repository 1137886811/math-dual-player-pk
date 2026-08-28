# 初中数学双人 PK 竞技场重构设计

## 1. 当前架构与问题诊断

- 技术栈为 React 19 + Vite，无后端、无路由、无第三方 UI 或动画依赖。
- `src/App.jsx` 同时承担题目渲染、计分、计时、暂停、结算和设置，扩展新题型的成本较高。
- 现有题库只有静态算式和固定 `isCorrect`，虽然能完成选择题 PK，但不能表达年级、知识点、难度、输入题或图形题。
- 原有双人模式、独立洗牌、得分上下限、倒计时、答案复盘和本地设置需要保留。
- 本轮采用增量拆分，不删除原有可用业务；原有算式题迁移为 `choice` 题型，保留 `value` 兼容字段。

## 2. 新信息架构

```text
SetupScreen
  ↓ START_MATCH
Ready / BossIntro
  ↓ countdown
GameArena
  ├── GameHeader
  ├── PlayerPanel A
  ├── QuestionArena
  ├── PlayerPanel B
  └── RoundFeedback
  ↓ both submit or timeout
RoundResult / next round
  ↓ final round
GameResult
  ├── score and accuracy
  ├── time and combo
  ├── knowledge point stats
  └── wrong answer review
```

## 3. Game State 与状态机

游戏引擎集中在 `src/game/engine.js`，使用纯 reducer 和明确 phase：

`SETUP → READY → QUESTION → ROUND_RESULT → QUESTION → BOSS_INTRO → QUESTION → FINISHED`

另外支持 `PAUSED`，只暂停当前回合倒计时，不清除任一玩家的答案。每个玩家的提交记录独立存储，只有双方都提交或时间到才进入回合结果，因此第一位答题不会抢走另一位玩家的输入机会。

核心状态包括：

- `rounds`, `roundIndex`, `roundType`, `question`、`remainingMs`；
- `players.left/right`：姓名、分数、HP、正确/错误、当前/最高连击、最快答题、知识点统计；
- `answers.left/right`：答案、正确性、耗时、是否超时；
- `history`：题目、题型、知识点、回合类型和双方作答；
- `feedback`：短时攻击、得分、Combo 和错误提示事件。

## 4. Question Schema

题目统一字段：

```js
{
  id, type, grade, topic, difficulty,
  prompt, answer, choices?, explanation?,
  visual?, steps?, options?
}
```

V1 渲染器支持 `choice`、`numeric`、`trueFalse`、`numberLine`、`graphChoice`、`geometry`、`errorFinding`、`ordering` 和 `boss`。复杂图形均由 SVG 生成，不使用 PNG 代替数学图形。新增题型只需要增加 Schema 数据和 `QuestionRenderer` 分支，不需要重写 Game 页面。

## 5. Scoring 与反超

所有数值集中在 `src/game/config.js`：基础分、速度奖励、Combo 加成上限、Boss 倍率、错误扣分和攻击伤害均可配置。

- 正确得分 = 基础分 × 回合倍率 + 速度奖励 + 连击奖励；
- Combo 最高增加 50%，不无限叠加；
- 错误只扣配置分并中断连击，不使用羞辱性文案；
- 后 3 回合和 Boss 的分值更高，落后玩家依靠答对题获得追赶机会；
- HP 仅用于攻击反馈和视觉紧张感，不会提前结束比赛，最终胜负仍以分数和正确率规则决定。

## 6. Round System

回合类型使用集中配置：`NORMAL`、`SPEED`、`DOUBLE_SCORE`、`VISUAL`、`COMBO`、`MYSTERY`、`BOSS`。一局默认 10 题，最后一题必为 Boss；第 3 题极速、第 5 题双倍积分，其余根据题目类型和索引配置。题目数量为 5/10/15 时都能生成合法序列。

## 7. UI Component Tree

```text
App
  ├── SetupScreen
  ├── GameHeader
  ├── PlayerPanel
  ├── QuestionArena
  │   └── QuestionRenderer
  │       ├── ChoiceControls
  │       ├── NumericControls
  │       ├── NumberLine
  │       ├── CoordinateGraph
  │       └── GeometryDiagram
  ├── RoundOverlay
  └── GameResult
```

## 8. 动画与声音

只使用 CSS transition/keyframes：按钮 150ms，答题反馈 300ms，攻击反馈 500ms，Boss 开场约 1.2s。动画只改变 opacity、transform 和局部颜色，避免持续布局抖动。V1 保留静音版本和声音开关字段，不引入未知版权音频。

## 9. Responsive 与可访问性

- 桌面优先：`Player A | Question Arena | Player B`；
- 1366×768、1440×900、1920×1080 保证无需纵向滚动完成答题；
- 1024 保持三列但压缩间距；390×844 改为纵向布局；
- 所有答题控件为 button/input，带 focus-visible、disabled 和 aria-label；
- 正误同时用图标、边框和文字表达；
- `prefers-reduced-motion` 时关闭大部分动画。

## 10. 测试策略

- 纯函数测试：题目筛选、回合生成、正确/错误计分、Combo、Boss 倍率、超时、重复提交、双方同时提交、结算统计；
- 构建检查：Vite production build；
- 浏览器检查：Setup、Ready、各题型、暂停、反馈、Boss、结算、再来一局；
- 尺寸检查：1920×1080、1440×900、1366×768、1024×768、390×844。

## 11. Migration Strategy

1. 先抽离配置、题库和 reducer，保持现有入口可运行。
2. 增加统一题目 Schema 与 SVG 题型组件。
3. 替换 Setup、竞技场和结算外壳，接入 reducer。
4. 用旧算式题作为第一批兼容题目，增加初中题型样例。
5. 完成测试和浏览器验收后，分阶段提交到 `main`，由 Vercel 自动部署。

