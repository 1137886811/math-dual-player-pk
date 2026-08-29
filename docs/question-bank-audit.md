# 题库与知识点审计报告（重构前基线）

审计时间：2026-08-29

本报告记录本轮重构前的真实题库和出题流程。它先于代码迁移生成，作为后续验证基线。

## 1. 题目来源

| 来源 | 数量 | 是否参与当前游戏出题 | 说明 |
| --- | ---: | --- | --- |
| `src/questions/questionBank.js` 的 `QUESTIONS` | 26 | 是 | 当前唯一正式题库 |
| `src/questions/questionBank.js` 的 `LEGACY_ITEMS` | 17 | 否 | 旧版算式兼容导出，经 `src/gameData.js` 暴露 |
| JSON / TS / 其他 JS 题库 | 0 | 否 | 全项目搜索未发现 |
| API / mock / 数据库 / 动态生成器 | 0 | 否 | 全项目搜索未发现 |
| localStorage | 0 道题 | 否 | 只保存设置 `classroom-split-pk-settings` |
| Boss 专用题库 | 0（独立来源） | 否 | Boss 题仍在 `QUESTIONS` 中，通过 `type: "boss"` 标识 |

正式题目按题型分布：`choice` 7、`numeric` 4、`trueFalse` 4、`numberLine` 2、`graphChoice` 2、`geometry` 2、`errorFinding` 1、`ordering` 1、`boss` 3。

按当前标签分布：七年级 14、八年级 9、九年级 3。

## 2. 当前数据结构

当前题目主要使用以下字段：

```text
id, type, grade（中文显示文字）, topic（自由文本）, difficulty,
prompt, answer, explanation
```

部分题目额外使用 `choices`、`steps`、`graphs`、`diagram`、`min`、`max`、`step`、`inputLabel` 和 `answerDisplay`。全部 26 道题都有 `id`、`type`、`grade`、`topic`、`difficulty` 和 `answer`，但没有：

- 规范化的 `primaryKnowledgePointId`；
- `chapterId`、`semester` 或辅助知识点 ID；
- 统一的题干字段/题目来源字段；
- 可供程序验证的知识点 Registry。

当前 `TOPIC_OPTIONS` 是 9 个自由文本菜单项，不区分章节、父子知识点，也不显示库存。

## 3. 当前筛选与出题流程

入口是 `src/game/engine.js` 的 `buildRounds()` → 私有 `getMatchingQuestions()`：

1. 先用 `grade`、`topic` 和 `difficulty <= selectedDifficulty` 过滤；
2. 候选不少于 2 道时返回精确结果；
3. 精确结果不足 2 道时退回“同年级同知识点”；
4. 仍不足 2 道时退回“同年级”；
5. 仍不足时直接退回整个 `QUESTIONS`；
6. 对候选随机排序后，普通题从 `nonBoss` 按取模循环；
7. 最后一题从当前候选的 `bosses` 取第一道；若没有则从全题库 `globalBosses` 取一道。

因此流程实际是“先过滤/随机，再在库存不足时跨范围降级”，并且库存不足时会重复题目。特殊回合本身没有独立题库，但它们继承已经被上述 fallback 污染的 `rounds`；Boss 还额外存在全题库 fallback。

## 4. 已发现的问题

### 4.1 结构问题

- 知识点使用 `topic` 显示文字作为逻辑主键，无法稳定迁移或改名。
- 年级使用中文显示文字，不能与知识点自动校验一致。
- 没有章节和子知识点，导致“一次函数”“函数图像”“几何图形”“整式运算”等概念被粗粒度混在一起。
- 没有 `primary` 与 `secondary` 的区分，无法明确一道综合题的主考点。
- 没有题库验证、统计报告或审查页面。

### 4.2 筛选问题

- `getMatchingQuestions()` 的三层 fallback 最终可以返回全题库，直接造成用户选择 A 却抽到 B。
- `buildRounds()` 在题目不足时用取模重复已有题，而不是减少题量或提示库存不足。
- Boss 无当前知识点候选时从 `globalBosses` 取题，必然可能跨年级、跨知识点。
- `difficulty <= selectedDifficulty` 是“难度上限”语义，但设置页没有明确告诉用户，也没有同步显示可用题量。
- 题目先进入候选池再按类型拆分，特殊回合没有统一的带过滤条件的选择器。

### 4.3 统计与历史问题

- `finalizeRound()` 只记录 `knowledgePoint: state.question.topic`，结算页用显示文字作为统计 key。
- 历史记录没有主知识点 ID；知识点改名后历史统计无法稳定关联。
- `GameResult.jsx` 使用 `new Set(game.history.map(record => record.knowledgePoint))`，无法按父章节或子知识点统计。
- `App.jsx` 从 localStorage 合并旧设置，没有旧知识点名称到新 ID 的迁移和失效回退。

## 5. 具体疑似错配题目

以下判断依据是题目实际要求解决的核心知识，而不是题干关键词。年级/章节按当前初中教材常见编排进行迁移；重构时会以 Registry 中的规范名称为准。

| questionId | 当前标签 | 实际主考点 | 建议迁移 | 原因 |
| --- | --- | --- | --- | --- |
| `choice-power-01` | 八年级 / 幂运算 | 有理数的乘方 | 七年级 / 有理数 / 有理数的乘方 | 题目只考负数平方和乘方符号，属于七年级有理数运算，不是八年级独立章节 |
| `choice-law-01` | 八年级 / 整式运算 | 有理数运算律 | 七年级 / 有理数 / 有理数运算律 | 选项没有字母整式，实际是数的分配律计算 |
| `number-line-02` | 八年级 / 数轴与实数 | 有理数在数轴上的表示 | 七年级 / 有理数 / 数轴与相反数 | `2.5` 是有理数，题目不考无理数或实数性质 |
| `geometry-parallel-01` | 八年级 / 几何图形 | 平行线与同旁内角 | 七年级 / 相交线与平行线 / 平行线中的角 | 题目核心是平行线角关系，不能用泛化“几何图形”代替 |
| `true-false-algebra-01` | 八年级 / 整式运算 | 合并同类项 | 八年级 / 整式加减 / 合并同类项 | 题目考的是同类项系数相加，应细化为子知识点 |
| `graph-line-01`、`graph-line-02` | 八年级 / 函数图像 | 一次函数图象 | 八年级 / 一次函数 / 一次函数图象 | 当前粗粒度标签未错年级，但缺少一次函数范围，容易与其他函数图像混用 |

其余题目也会通过统一 Registry 逐题赋予章节和主知识点；不会仅靠关键词自动分类。当前没有重复 `id`，没有缺少基础答案字段的题目。

## 6. 本轮目标架构

后续实现将把正式题目统一为：

```text
id
grade: 7 | 8 | 9
semester?
chapterId
primaryKnowledgePointId
secondaryKnowledgePointIds?
difficulty
type
prompt
answer
explanation?
source?
```

筛选顺序固定为：

```text
年级 / 章节 / 主知识点 / 难度 / 题型过滤
→ 结构校验
→ 排除已出题
→ 随机排序
→ 按库存截取
```

普通、极速、双倍积分、Combo、神秘和 Boss 都只从当前已过滤的本局题池取题。库存不足时减少题量并在设置页提示，绝不跨知识点补题或重复题目。

## 7. 审计结论

当前题库总数为 26，道基础字段完整但分类体系不完整。造成错配的直接根因是自由文本标签、全题库 fallback 和 Boss 全局 fallback；重复出题的根因是 `buildRounds()` 的取模循环。需要先完成 Registry、题目迁移、统一 Selector 和 Validation，再补充 UI 与测试。

## 8. 重构后验收结果

本轮已完成 Registry、题目迁移、统一 Selector、库存限制、统计 ID 化、审查页和自动校验。以下 26 道题是本次重构前后的静态题库基线：

```text
静态题目总数：26
静态有效题目：26
修复知识点标签：26
修复年级标签：10
修复章节标签：26
删除重复题：0
无法确认分类：0
```

当时库存为：七年级 19 道、八年级 7 道、九年级 0 道。九年级 Registry 已预留一元二次方程、二次函数和圆，但由于当时没有对应题目，正式设置页不会显示空知识点，也不会允许开始空题局。

验证通过：

- 当时的 12 项 Node 自动测试全部通过；
- 题库 `validateQuestionBank()` 返回空异常数组；
- 题量不足时只返回当前范围内的唯一题目，不跨知识点、不重复；
- Boss 取当前筛选范围内的最高难度题，不再使用全题库 fallback；
- 设置页已经按年级 → 章节 → 知识点显示库存，题量选项会随库存禁用；
- `/?debug=questions` 可打开题库审查页，并能按所有题目/异常题目及五项条件筛选；
- 关键年级与知识点已用浏览器实际进入游戏验证，线上逻辑与本地构建一致。

## 9. 补题后覆盖验收（2026-08-29）

依据先前创建的[知识点覆盖报告](./question-coverage-report.md)，本轮没有复制旧题，而是为现有 14 个叶子知识点增加了不同结构的针对性题目，并把覆盖要求写入配置：

```text
静态题目：68
动态题目：6（一元一次方程参数化生成器）
题目总数：74
结构校验异常：0
覆盖状态：RED 0 · YELLOW 0 · GREEN 14
```

补题后的每个叶子知识点至少有 3 个独立模板、2 种题型和登记的能力维度；一元一次方程、算术平方根、一次函数等核心范围达到 5 道以上，并保留基础到提高的难度梯度。选择器按 `templateId` 优先去重，动态题与静态题进入同一规范化题库，Boss 仍只从当前筛选范围取题。

新增的开发审查能力：

- `/?debug=questions` 显示静态/动态题量、RED/YELLOW/GREEN 覆盖矩阵、能力维度和待补项；
- “生成模拟一局”可以按当前筛选条件运行真实选择器，检查知识点范围、题目 ID 和模板重复；
- `tests/question-coverage.test.mjs` 验证 14 个叶子全部 GREEN，并对动态方程生成器执行 100 次答案/schema 检查；
- `scripts/question-bank-report.mjs` 同时输出静态、动态、章节、叶子知识点和覆盖状态。

## 10. 九年级空章节修复（2026-08-29）

设置页反馈九年级显示“当前可用题目：0”，原因是三个九年级章节只有父节点，没有可筛选的叶子知识点。本次在不恢复跨知识点兜底的前提下，新增：

- `g9-quadratic-equation-solving`：一元二次方程求解，4 道；
- `g9-quadratic-function-properties`：二次函数图象与性质，4 道；
- `g9-circle-basic-properties`：圆的基本性质，4 道。

当前最新题库为静态 80 道、动态 6 道，共 86 道；17 个可筛选叶子知识点全部为 GREEN，结构校验异常为 0。圆的圆心角/圆周角题已增加独立 SVG 图示，九年级三个章节均可在设置页开始对局。

