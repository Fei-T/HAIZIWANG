# 落魄公主爱烧烤

给二年级孩子的本地离线学习闯关游戏：语文、数学、英语、百科四大版块，通关攒拼图，集齐四片拼成烧烤图，家长确认后兑现烧烤。

## 玩法

- 四大版块：**语文森林**（部编版二上，逐课一关）、**数学城堡**（人教二上）、**英语海湾**、**百科山谷**。
- 每科当天**首次通关**获得 1 片拼图，四科集齐 4 片即可在「拼图册」里拖拽拼成烧烤图。
- 拼完生成当天唯一的烧烤券，家长输入 PIN 确认后计入「已兑换烧烤」。
- 保留「今天闯过 2 关 = 1 元零花钱」，同样需要家长 PIN 确认。
- 拼图片和当日闯关数**零点自动重置**，不跨天囤积；同一关一天只算一次；必须过关才算。
- 没有账号、没有广告、不联网上报，所有进度只保存在本机。

## 技术栈

基于 [Math4Kids](https://github.com/schurick1502/Math4Kids)（MIT）改造：

- React 18 + Vite 5 + Tailwind CSS 3
- Capacitor 8（Android WebView，`androidScheme: "https"` 保证 `localStorage` 稳定）
- 题库为 ES module，放在 `src/data/`，每题带讲解

## 本地开发

```bash
npm install
npm run dev
```

## 构建 Android APK

```bash
npm run apk:debug
```

产物：`android/app/build/outputs/apk/debug/app-debug.apk`

正式签名打包见原仓库的 `SETUP-SIGNING.md`。

## 题库

| 文件 | 内容 |
|---|---|
| `src/data/chinese.js` | 语文 · 部编版二上逐课 |
| `src/data/math.js` | 数学 · 人教二上单元 |
| `src/data/english.js` | 英语主题 |
| `src/data/encyclopedia.js` | 百科主题 |

题目格式：

```js
{ q: '题干', o: ['A', 'B', 'C', 'D'], a: 1, t: '答错时显示的讲解' }
```

校验：

```bash
node scripts/verify-questions.mjs
```

## 家长密码

首次进入家长专区会要求设置 4 位 PIN。它用于确认零花钱、烧烤券和修改设置。PIN 只是儿童锁，不是安全机制。

## 许可

原始代码为 MIT，见 [LICENSE](LICENSE)。题库为家庭自用整理，不随意外部分发。
