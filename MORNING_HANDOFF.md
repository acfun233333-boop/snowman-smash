# Snowman Smash — 晨间 5 分钟上线接力包（早安！）

你睡觉期间，我已经把网站升级到 **v2 完整多语言版** 并全部推送部署到了 GitHub Pages（全球 HTTPS + CDN，已验证全页 200 OK）。

## 一、 已经上线的全部公网链接
- **英文主站**：https://acfun233333-boop.github.io/snowman-smash/
- **西班牙语站（拉美+西班牙流量）**：https://acfun233333-boop.github.io/snowman-smash/es/
- **葡萄牙语站（巴西大流量市场）**：https://acfun233333-boop.github.io/snowman-smash/pt/
- **日语站（高广告单价市场）**：https://acfun233333-boop.github.io/snowman-smash/ja/
- **英文攻略页**：https://acfun233333-boop.github.io/snowman-smash/guide.html
- **Sitemap（提交 Google Search Console 用）**：https://acfun233333-boop.github.io/snowman-smash/sitemap.xml
- **社交分享封面图（1200×630）**：https://acfun233333-boop.github.io/snowman-smash/assets/og-image.png
- **GitHub 仓库**：https://github.com/acfun233333-boop/snowman-smash

---

## 二、 醒来后只需做这 3 件事（因为需要你本人登录/付款）

### 1. 提交 Google Search Console 收录（1 分钟）
1. 打开 https://search.google.com/search-console → 添加网址前缀 `https://acfun233333-boop.github.io/snowman-smash/`；
2. 选 **HTML 文件验证**（把验证文件发我或放进 `snowman-smash-site/` 后 `git push`）；
3. 左侧 **Sitemaps** 提交 `sitemap.xml`，并在顶部检查首页链接点一次 **Request Indexing**。

### 2. 接广告出第一笔美金（2 分钟）
我已经在 `js/ads-config.js` 做好了**全局统一配置开关**（填一次，EN / ES / PT / JA 全站自动生效）：
- **最快当天出单**：注册 **Adsterra** 或 **Monetag** → 新建 `Banner 728x90` 和 `Native Banner` → 把代码填进 `js/ads-config.js` 的 `customBannerTopHtml` / `customBannerMidHtml`（⚠️ 不要开弹窗广告）。
- **长期高单价**：买一个独立域名（约 ¥70，如 `snowmansmash.io` / `snowmansmash.games`）绑定后申请 **Google AdSense**，把 `ca-pub-...` 填进 `js/ads-config.js` 的 `adsenseClient` 和根目录 `ads.txt`。

### 3. 一键发 itch.io + Reddit 蹭圣诞冷启动流量（2 分钟）
#### A. 上传 itch.io（上传包已打好！）
- **直接上传文件**：`C:\Users\ZACH\5566\snowman-smash-itchio.zip`（封面图用 `snowman-smash-site\assets\og-image.png`）
- **Kind of project**：选 `HTML`，勾选 `This file will be played in the browser`，尺寸选 `960 × 640` + `Mobile friendly` + `Fullscreen button`
- **Title**：`Snowman Smash — Christmas Ragdoll Stress-Relief Sandbox`
- **Short description**：`Fling, freeze, and blast a cheeky ragdoll snowman with 12 holiday weapons right in your browser!`
- **Tags**：`christmas`, `ragdoll`, `physics`, `stress-relief`, `casual`, `arcade`, `holiday`, `html5`
- **Description（直接复制粘贴）**：
```markdown
Need a 2-minute holiday stress reliever? **Snowman Smash** is a 60fps HTML5 physics ragdoll sandbox where you grab, fling, freeze, and blast a cheeky snowman with **12 unlockable holiday weapons**!

### Features
- 🖐️ Grab & fling ragdoll physics with wall-slam combos
- 🎁 12 unlockable weapons: Snowball, Candy Bat, Ginger Bomb, Icicle Rain, Bell Hammer, Snowblower, Gift Cluster, Freeze Ray (2x Shatter Crits!), Star Laser, Homing Firework & Black Hole Ornament
- 🎅 3 switchable skins (Classic, Santa, Cyber Ice) & 8 Achievements
- 📸 One-click PNG Score Poster export to challenge friends

Play the full multilingual edition + 50x Combo Strategy Guide here:
https://acfun233333-boop.github.io/snowman-smash/
```

#### B. 发 Reddit `r/WebGames` 或 `r/IndieGaming`（直接复制粘贴）
- **Title**：
  `Snowman Smash — A free 60fps Christmas ragdoll stress-relief game with 12 unlockable weapons (no downloads)`
- **Body**：
  `Built a quick holiday stress-relief physics sandbox where you can fling a cheeky snowman around, freeze him for 2x shatter crits, and unlock weapons up to an Orbital Star Laser and Black Hole Ornament. Runs in browser on desktop & mobile, zero downloads: https://acfun233333-boop.github.io/snowman-smash/`
