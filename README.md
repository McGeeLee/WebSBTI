<div align="center">

# SBTI 人格测试

**从 15 个维度出发，生成一份不太正经、但足够具体的隐藏人格画像。**

![Vite](https://img.shields.io/badge/Vite-8-646CFF)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-F38020)

</div>

SBTI 是一个娱乐向人格测试多页面应用。项目使用 Vite + TypeScript 构建为纯静态文件，不需要服务端；答题进度和最终答案只保存在当前浏览器的本地存储中。

> [!IMPORTANT]
> 本测试包含网络用语，仅供娱乐，不构成心理学、医学、招聘或关系决策依据。

## 功能

- 30 道核心题，覆盖 15 个人格维度；
- 1 道固定补充题，以及按回答出现的隐藏题；
- 25 种常规人格与 2 种特殊结果；
- 随机题序，刷新或返回首页后可继续上次进度；
- 展示人格介绍、匹配度和十五维度分析；
- 在浏览器内生成结果海报，支持移动端原生分享并保留下载回退；
- 支持浏览器前进/后退缓存恢复、跨页面平滑切换、动态视口安全区、触摸与键盘交互。

## 技术栈

- Vite 8 多页面生产构建；
- TypeScript 7 严格类型检查；
- Vitest 4 单元测试；
- Cloudflare Pages Git 自动部署；
- Cloudflare `_headers` 安全策略，以及对哈希资源的长期缓存。

运行环境固定为 Node.js 24.19.0（当前最新 LTS）。Cloudflare Pages 会通过 `.node-version` 覆盖构建镜像默认版本，确保本地、CI 和 Pages 使用同一条生产运行时版本线。

## 本地开发

```bash
npm ci
npm run dev
```

默认开发地址为 `http://localhost:5173/`。

常用命令：

```bash
npm run typecheck   # TypeScript 严格检查
npm test            # 运行核心逻辑测试
npm run check       # 类型检查 + 测试
npm run build       # 完整校验并生成 dist/
npm run preview     # 预览生产构建
```

## Cloudflare Pages 部署

仓库已经适合通过 Cloudflare Pages 的 GitHub 集成自动部署。在 Pages 项目的 **Settings → Build & deployments** 中使用以下配置：

| 配置项 | 值 |
| --- | --- |
| Production branch | `main` |
| Build system version | `v3` |
| Framework preset | `Vite` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/`（仓库根目录） |

项目不需要运行时环境变量。`.node-version` 会让 Pages 使用确定的 Node.js 版本，`package-lock.json` 会让依赖安装可复现。每次推送到 `main` 都会触发生产部署，Pull Request 会生成预览部署。

`public/_headers` 会随构建复制到 `dist/_headers`，为静态响应增加 CSP、安全响应头和缓存策略。HTML 被设置为每次重新验证，Vite 生成的哈希资源则可长期缓存，避免新部署后引用旧资源。

## 项目结构

```text
index.html                首页入口
test.html                 答题页入口
result.html               结果页入口
src/app.ts                题库、人格库、计算和本地存储
src/index.ts              首页与续答入口
src/test-page.ts          答题流程与进度恢复
src/result.ts             结果渲染与海报生成
src/style.css             全站样式与响应式规则
src/app.test.ts           数据与核心逻辑测试
public/images/            人格插图
public/_headers           Cloudflare Pages 响应头规则
vite.config.ts            Vite 多页面构建配置
```
