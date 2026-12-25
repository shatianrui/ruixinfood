# 睿鑫食品网站

当前网站：https://ruixinfood.top/

`dist/` 保存网站的 HTML、CSS、JavaScript 和图片资源。`vercel.json` 将 Vercel 发布目录设置为 `dist`。

## UI 改版

2026-10-06 完成整站 UI 重新设计：暖白与陶橙的品牌视觉、自然食品摄影首屏、叶芽标识、产品目录、深色应用场景区、图文公司介绍和暖色询价区域。导航、产品规格弹窗、表单状态及页脚同步更新，并适配桌面、平板与手机。

保留原有六款产品、规格资料和业务联系方式，支持中英文切换、语言偏好记忆、分类筛选、中英文产品搜索、搜索空状态及产品/应用询价预填。产品数据位于 `dist/products.js`，页面结构、样式及交互分别位于 `dist/index.html`、`dist/styles.css` 和 `dist/app.js`。

页面摄影与配料示意图使用 Trae 图片生成服务 URL，需要网络访问。图片仅作视觉示意，不代表实际供货外观。询价继续使用现有 FormSubmit 接口；自动化检查使用模拟响应验证成功与失败界面，不发送真实业务邮件。

## 3D 品牌宣传片

2026-12-12 上线新版 60 秒 3D WebGL 品牌宣传片（`dist/film/`），基于 `Three.js` 构建 7 幕一镜到底立体场景，并与整站暖白、洞石米、陶土橙、深橄榄色系保持一致：

- 源码位于 `src/film/`（场景模块 `src/film/scenes/`、WebAudio 混音与旁白控制 `src/film/audio.js`、同步字幕清单 `src/film/voManifest.json`）。
- 支持中文（`zh-CN-XiaoxiaoNeural`）与英文（`en-US-AvaMultilingualNeural`）双语配音、BGM 自动闪避（Ducking）、底部同步字幕条及官网 `EN / 中文` 按钮实时联动（产物位于 `dist/film/audio/vo-zh.mp3` 与 `dist/film/audio/vo-en.mp3`）。
- 构建与更新命令：`npm run build:film` 重新打包 `dist/film/film.bundle.js` 与 `dist/film/index.html`；`npm run build:vo` 重新合成中英文配音音轨。

## 本地运行

需要 Node.js，无需安装依赖。运行 `npm start`，打开 http://127.0.0.1:4173 。使用 `npm run check` 检查 JavaScript 语法。

## 初始同步来源

- 同步日期：2026-10-04
- Vercel 项目：`ruixinfood-local`
- 域名对应的生产部署：`dpl_BxQKLsq58Cb4LWAhmyWYKzjrYAZt`
- 首次导入时已逐文件校验该部署；后续 UI 改版在此基础上进行。

`images/`、`variants/` 和 `DESIGN.md` 保留此前版本的资源与设计资料；当前网站使用 `dist/`。根目录页面跳转至 `dist/`，兼容现有 GitHub Pages 发布配置。
