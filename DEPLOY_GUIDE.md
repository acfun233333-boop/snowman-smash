# Snowman Smash — 上线与变现保姆级清单

本项目位于 `snowman-smash-site/`，为纯静态 HTML5 + CSS + JS 架构（零构建依赖、Lighthouse 性能满分、SEO 原生友好）。

## 第 1 步：准备域名（约 $8–$12/年）
推荐去 **Cloudflare Registrar** 或 **Porkbun** 注册（续费最便宜、自带免费隐私保护），优先选简短好记的词：
- `snowmansmash.com` / `snowmansmash.io` / `snowmansmash.games`
- `smashsnowman.com` / `holidayragdoll.com`

买好域名后，全局替换本项目里以下 2 处占位符：
1. `robots.txt` 和 `sitemap.xml` 中的 `https://YOURDOMAIN.COM` → 你的真实域名；
2. `contact.html` 中的 `hello@yourdomain.com` → 你的联系邮箱。

## 第 2 步：3 分钟免费部署上线（Cloudflare Pages）
1. 登录 [dash.cloudflare.com](https://dash.cloudflare.com/) → 左侧 **Workers & Pages** → **Create** → **Pages** → **Direct Upload**（或推送到 GitHub 后连接仓库）。
2. 直接把整个 `snowman-smash-site` 文件夹拖进去上传，点 **Deploy site**。
3. 在项目 **Custom domains** 里绑定你刚买的域名，自动开启免费 HTTPS 和全球 CDN。

## 第 3 步：提交 Google 收录（上线当天必做）
1. 打开 [Google Search Console](https://search.google.com/search-console) 添加你的域名并完成 DNS 验证；
2. 左侧 **Sitemaps** 提交 `sitemap.xml`；
3. 在顶部搜索框输入你的首页和 `guide.html` 网址，点 **Request Indexing（请求编入索引）**；
4. 顺手在 [Bing Webmaster Tools](https://www.bing.com/webmasters) 导入 GSC，一分钟多拿 Bing/DuckDuckGo 流量。

## 第 4 步：接入广告变现（0 → 第一笔美金）
项目里已经在 `index.html` 和 `guide.html` 预留好了非侵入式广告位（搜索 `<div class="ad-slot"`）：
- **快速验证阶段（像抖音博主那样最快出单）**：
  - 注册 **Adsterra** 或 **Monetag**，创建 **Banner (728×90)** 或 **Native Banner** 广告位，把生成的 `<script>` 粘进 `<div class="ad-slot">` 里。
  - ⚠️ **切记不要开 Popunder 弹窗广告**，否则伤体验且影响 Google 排名。
- **长期稳定变现阶段**：
  - 等网站有少量自然流量后，提交 **Google AdSense** 审核（`about.html` / `privacy.html` / `terms.html` / `contact.html` 合规页都已帮你写好）；
  - 过审后把 AdSense 代码放进 `<head>` 和广告位，并把你的 Publisher ID 填进根目录 `ads.txt`。

## 第 5 步：冷启动引流（发 2 条就能来首批真实海外玩家）
1. **itch.io（最推荐）**：把 `snowman-smash-site` 打包成 zip，上传到 itch.io 选“HTML playable in browser”，简介里挂上你的官网链接（`Play full edition + Strategy Guide at https://...`），蹭圣诞流量！
2. **Reddit（r/WebGames / r/IndieGaming）**：发一段 10 秒“冰冻雪人 + 黑洞 + 烟花连击”的录屏 GIF，标题写：
   > *I built a free browser ragdoll stress-relief game for Christmas — you can freeze a cheeky snowman and drop a black hole ornament on him (zero downloads)*
