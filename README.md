# 数学双人 PK

这是从 `https://www.4k.garden/` 可公开获取的前端页面恢复出的本地项目。

## 目录说明

- `src/`：可继续编辑的 React 源码。
- `src/gameData.js`：题库、游戏默认参数和本地设置键名。
- `src/App.jsx`：游戏状态、计分、倒计时、暂停、结果和答案复盘逻辑。
- `src/styles.css`：已整理为可读格式的页面样式。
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

如果暂时只想查看原站构建副本，可用任意静态 HTTP 服务打开 `standalone.html`；不要直接双击 HTML 文件，以免浏览器的本地模块安全策略阻止资源加载。

## 恢复范围

原站未公开 source map，因此无法恢复原作者的文件名、注释、构建配置或后端源码。本目录同时保留了原始 bundle，并提供了根据 bundle 重建的可读 React 源码；页面交互和题库内容以抓取时的公开版本为准。

