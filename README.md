# 初中数学双人 PK · Math Arena

这是从 `https://www.4k.garden/` 可公开获取的前端页面恢复出的本地项目。

## 目录说明

- `src/`：可继续编辑的 React 源码。
- `src/game/config.js`：回合、计分、默认设置和课堂模式配置。
- `src/game/engine.js`：单一可信游戏状态、reducer、回合生成和统计。
- `src/questions/questionBank.js`：向后兼容的旧算式题和可扩展初中题型 Schema。
- `src/questions/questionAdditions.js`：本轮补齐库存的原创/参数化改编题，按知识点和能力维度组织。
- `src/questions/questionCatalog.js`：合并静态题与动态生成题的统一题目目录。
- `src/questions/questionGenerators.js`：经过 Schema 校验的一元一次方程参数化生成器。
- `src/questions/coverageConfig.js` / `src/questions/coverageReport.js`：知识点题型、模板、能力维度和难度覆盖要求及报告。
- `src/questions/knowledgePoints.js`：年级、章节和三级知识点 Registry，以及旧设置迁移。
- `src/questions/questionSelector.js`：唯一的题目候选筛选、库存计算和 Boss 选择器。
- `src/questions/questionBankValidation.js`：题目结构、答案选项、年级、章节和知识点校验。
- `src/questions/QuestionRenderer.jsx`：选择、输入、判断、数轴、函数图、几何、找错和排序渲染器。
- `src/components/`：Setup、竞技场、玩家面板、回合反馈和结算组件。
- `src/gameData.js`：旧导入路径兼容层，新的题库请编辑 `src/questions/questionBank.js`。
- `src/App.jsx`：游戏状态、计分、倒计时、暂停、结果和答案复盘逻辑。
- `src/styles.css`：已整理为可读格式的页面样式。
- `docs/question-bank-audit.md`：题库错配审计、迁移结果和验收记录。
- `docs/question-coverage-report.md`：补题前的逐知识点覆盖基线报告。
- `docs/question-stock-shortage.md` / `docs/question-stock-after.md`：有效结构库存的补题前短缺清单与补题后明细。
- `scripts/question-bank-report.mjs`：输出年级、章节、知识点库存和稀疏知识点统计。
- `scripts/question-stock-audit.mjs`：按 `questionSignature` 扫描正式叶子知识点库存。
- `assets/`：从原站下载的构建资源，用于核对原页面。
- `standalone.html`：直接引用原站构建资源的静态副本。
- `original-index.html`：原站入口 HTML 的原始下载副本。

## 开发运行

安装 Node.js 后，在此文件夹执行：

```bash
npm install
npm run dev
```

然后打开终端显示的本地地址。也可以执行 `npm run build` 生成发布文件。

游戏引擎测试可执行：

```bash
npm test
```

开发时可打开 `/?debug=questions` 查看隐藏的题库审查页，查看覆盖矩阵，按年级、章节、知识点、难度和题型筛选题目，并用“生成模拟一局”检查选择器结果。

题库统计可执行：

```bash
node scripts/question-bank-report.mjs
```

如果暂时只想查看原站构建副本，可用任意静态 HTTP 服务打开 `standalone.html`；不要直接双击 HTML 文件，以免浏览器的本地模块安全策略阻止资源加载。

## 游戏范围

当前版本以轻电竞课堂竞技场为核心，支持经典 PK、极速 PK、Combo、双倍积分、图形挑战、神秘回合和 Final Boss。题库当前包含 184 道静态题和 6 道动态题，覆盖七至九年级已登记的 17 个叶子知识点；每个正式知识点按独立题目结构至少可组成 10 题，默认“标准”难度也可组成 10 题，并记录每道题的知识点、能力维度与解析用于结算复盘。库存审计还会检查空章节、无题叶子和孤儿题目。

## 恢复范围

原站未公开 source map，因此无法恢复原作者的文件名、注释、构建配置或后端源码。本目录同时保留了原始 bundle，并提供了根据 bundle 重建的可读 React 源码；页面交互和题库内容以抓取时的公开版本为准。

