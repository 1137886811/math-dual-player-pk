# 题图显示审计

## 审计范围

当前题库共检查到 20 道带图题，全部为正式静态题目，由 `src/questions/QuestionRenderer.jsx` 渲染：

| 类型 | 数量 | 题目 | 渲染方式 |
| --- | ---: | --- | --- |
| 几何图 | 10 | 原有三角形/平行线/圆题，以及 `stock-triangle-angle-02`、`stock-parallel-angles-04`、`stock-circle-02`、`stock-circle-03`、`stock-circle-05`、`stock-circle-06` | 内联 SVG；选择题/Boss 题也会按 `diagram` 字段显示 |
| 数轴图 | 4 | 原有 2 道及 `stock-number-line-01`、`stock-number-line-02` | 内联 SVG + 可交互数轴 |
| 一次函数坐标图 | 6 | 原有 3 道及 `stock-linear-graph-01`、`stock-linear-graph-02`、`stock-linear-graph-03` | 4 个内联 SVG 选项 |

项目中目前没有 Canvas、PNG/JPG/WebP 题图，也没有统计图、扇形图或树状图题图需要另行适配。

## 原有问题

- 几何 SVG 的 `viewBox` 留白偏多，且短屏媒体查询将几何图限制为 `100px` 高。
- 函数图选项在短屏下只有 `100px` 最小高度，坐标轴、函数线和轴标签缩放后不利于投屏阅读。
- 图内标签使用较小的 SVG 用户单位，线宽、点和刻度也偏细。
- 新增题图使用统一 `QuestionFigure` 容器；新增圆内接四边形题使用 `cyclicQuadrilateral` 图形数据，直径题使用 `diameter` 图形数据。

## 统一修复方案

题图通过 `QuestionFigure` 接入统一容器，并用 `data-figure-type` 保留题型信息。尺寸由 CSS token 控制：

```css
--figure-height-geometry: clamp(150px, 17vh, 220px);
--figure-height-number-line: clamp(112px, 12vh, 150px);
--figure-height-graph: clamp(128px, 15vh, 176px);
```

规则如下：

1. 几何题和依赖图形判断的题目使用核心图形区，1366×768 下高度不低于 150px。
2. 数轴使用宽度优先的容器，刻度标签使用独立的图形标签字号。
3. 函数图选项使用图形优先卡片，1366×768 下每个选项不低于 128px。
4. SVG 统一使用 `preserveAspectRatio="xMidYMid meet"`；修正圆图 `viewBox`，放大圆、顶点标记、圆心标记、标签和线条。
5. 坐标轴、数轴、几何线段和函数线同步加粗，避免只放大外框而图内仍然纤细。
6. 通过 `/?debug=figures` 批量预览全部题图，并可按几何图、数轴图、函数坐标图筛选。

## 验收规则

- 图形是解题依据时，不得以缩略图形式展示。
- 图中点名、角度、刻度、坐标轴标签应与课堂投屏场景匹配，不使用接近注释的字号。
- 图形尺寸由题型 token 控制，避免在各个 SVG 或组件中散落固定小宽高。
- 在 1920×1080、1366×768、1280×720 下，图形不得被短屏规则压回原来的小尺寸；窄屏允许页面纵向滚动，但不牺牲图内数学信息可读性。

