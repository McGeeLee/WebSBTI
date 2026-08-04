<div align="center">

# SBTI 人格测试

**从 15 个维度出发，生成一份不太正经、但足够具体的隐藏人格画像。**

![Static](https://img.shields.io/badge/纯静态-HTML%20%2B%20CSS%20%2B%20JavaScript-5b7a62)
![Tests](https://img.shields.io/badge/tests-node%3Atest-78B88A)

</div>

SBTI 是一个娱乐向人格测试网页。项目不依赖框架或服务端，可直接部署到 GitHub Pages；答题进度和最终答案只保存在当前浏览器的本地存储中。

> [!IMPORTANT]
> 本测试包含网络用语，仅供娱乐，不构成心理学、医学、招聘或关系决策依据。

## 功能

- 30 道核心题，覆盖 15 个人格维度；
- 1 道固定补充题，以及按回答出现的隐藏题；
- 25 种常规人格与 2 种特殊结果；
- 随机题序，刷新或返回首页后可继续上次进度；
- 展示人格介绍、匹配度和十五维度分析；
- 在浏览器内生成并下载完整结果海报；
- 响应式布局、键盘焦点状态和减少动画支持。

## 本地运行

项目是纯静态网页，使用任意静态文件服务器即可：

```bash
python3 -m http.server 4173
```

然后打开 `http://localhost:4173/`。不要直接双击 HTML 文件运行，否则部分浏览器可能限制本地存储或图片下载。

## 验证

需要 Node.js 20 或更高版本，无需安装第三方依赖：

```bash
npm test
```

测试会检查 JavaScript 语法、题目和维度完整性、人格类型与图片映射，以及常规和隐藏人格计算路径。GitHub Actions 会在推送和 Pull Request 时执行同一组检查。

## 项目结构

```text
index.html              首页
test.html               答题页
result.html             结果页
css/style.css           全站样式与响应式规则
js/app.js               题库、人格库、计算和本地存储
js/index.js             首页与续答入口
js/test.js              答题流程与进度恢复
js/result.js            结果渲染与海报生成
images/sbti_images/     人格插图
test/app.test.js        数据与核心逻辑测试
```

## 部署到 GitHub Pages

在仓库的 **Settings → Pages** 中选择 **Deploy from a branch**，再选择 `main` 分支和 `/ (root)` 目录。项目使用相对路径，因此也能在 `username.github.io/WebSBTI/` 这样的子路径下正常运行。
