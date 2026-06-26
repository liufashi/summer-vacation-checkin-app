# 打卡小达人 · 暑假打卡 App

无后端 MVP，基于 **uni-app (Vue 3 + TypeScript + Vite + Pinia)**，本地存储打卡与答题数据。

## 技术栈

| 项目 | 选型 |
|------|------|
| 框架 | uni-app 3.x |
| 语言 | Vue 3 + TypeScript |
| 构建 | Vite |
| 状态 | Pinia + `uni.setStorageSync` |
| 手写 | Canvas 2D 全屏手写板 |
| 适配 | H5 / iPad Safari / 微信小程序（可扩展） |

## 功能

- 首页仪表盘、今日打卡、打卡进度、个人中心
- 每日练习页 1:1 还原 PDF 第 1 天题目
- 点击答题框或 ✎ 打开全屏手写板，笔迹同步回输入框
- iPad 宽屏下练习题多列排版

## 开发

```bash
npm install
npm run dev:h5
```

浏览器打开控制台提示的本地地址，iPad 可用同一局域网访问。

## 线上访问（GitHub Pages）

推送 `main` 分支后会自动部署 H5。访问地址：

**https://liufashi.github.io/summer-vacation-checkin-app/**

手机浏览器打开后，可「添加到主屏幕」当 App 使用。

本地打包 Pages 版本：

```bash
npm run build:h5:pages
```

产物目录：`dist/build/h5/`

## 目录

```
src/
  components/     # AnswerField、HandwritingModal、WorksheetView
  data/           # 题目 JSON（worksheets.ts）
  pages/          # 首页 / 打卡 / 练习 / 进度 / 我的
  stores/         # 本地持久化
  static/         # 题目配图
```

## 后续

- 将 PDF 第 2–50 页批量转为 `worksheets` JSON
- 微信小程序：`npm run dev:mp-weixin`
- 需要云同步时再接入 uniCloud
