# 初中数学双人 PK 竞技场实施计划

## Task 1：基线与设计

- 文件：`docs/superpowers/specs/2026-08-28-math-pk-arena-design.md`、本计划。
- 验证：确认 React/Vite、现有题库、设置、计时和 Vercel Git 部署链路。
- 完成条件：设计记录状态机、Schema、计分、响应式和迁移策略。

## Task 2：游戏引擎与配置

- 文件：新建 `src/game/config.js`、`src/game/engine.js`。
- 内容：集中管理回合、计分、玩家统计、题目筛选和 reducer action。
- 验证：通过 Node 纯函数脚本检查同步提交、重复提交、超时、重开和结算。
- 完成条件：UI 不再直接负责核心计分和回合推进。

## Task 3：统一题库与题型渲染

- 文件：新建 `src/questions/questionBank.js`、`src/questions/QuestionRenderer.jsx`、`src/math/*.jsx`。
- 内容：保留旧算式题兼容字段，增加选择、数字输入、判断、数轴、函数图、几何、找错、排序和 Boss 样例。
- 验证：每个题型可渲染并能返回独立答案。
- 完成条件：新增题型只修改 Schema 和 Renderer，不修改 Game 页面状态逻辑。

## Task 4：课堂 Setup 与竞技场

- 文件：新建 `src/components/SetupScreen.jsx`、`GameHeader.jsx`、`PlayerPanel.jsx`、`QuestionArena.jsx`。
- 内容：玩家身份、年级/知识点/难度/题数/模式设置，三列竞技场、VS、比分、HP、Combo、公共计时。
- 验证：1920、1440、1366、1024 和移动尺寸布局无关键遮挡。
- 完成条件：3 秒内看懂玩家、题目、比分、时间和操作方式。

## Task 5：回合反馈与 Boss

- 文件：`src/components/RoundOverlay.jsx`、`src/styles.css`、引擎回合配置。
- 内容：Ready、极速、双倍、Combo、神秘、Boss、攻击、得分跳动、错误反馈和 reduced-motion。
- 验证：300–700ms 反馈，Boss 最后一题必定触发，不重复计时。
- 完成条件：比赛节奏有回合变化，且答题输入不被动画阻塞。

## Task 6：结算与复盘

- 文件：`src/components/GameResult.jsx`、引擎统计函数、题库解析字段。
- 内容：胜负、比分、正确率、平均/最快答题、最高连击、知识点表现、错题回顾、再来一局/换题/返回设置。
- 验证：平局、双方同时答题、超时和重开均能正确显示。
- 完成条件：结算可用于课堂复盘，不展示虚构统计。

## Task 7：完整验证与发布

- 文件：必要时补充 `tests/` 和 README。
- 命令：根据 `package.json` 执行 build；用浏览器实际检查五种尺寸和完整流程。
- 完成条件：无 page error、无 React key warning、构建成功；按阶段提交 GitHub `main` 并确认 Vercel Production Ready。

