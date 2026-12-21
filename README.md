# Austin Media CRM — 手机端部署与同步指南

这是一个专为 **Web / App / 社交媒体营销服务** 打造的轻量级、零后端运维、Android 户外单手操作友好的个人 CRM。

## 文件结构
- `index.html` / `styles.css` / `app.js`：纯静态单页应用（支持**日间/夜间切换**，户外强光下点右上角太阳图标即可看清）。
- `manifest.json`：PWA 配置，Android Chrome 可“**添加到主屏幕**”当 App 用。
- `data/clients.json`：初始客户与任务数据（已预置 **Debby Chiang / Amazing Acupuncture Clinic** 和 **Jason Wu Studio**）。

## 安全提醒（重要）
> 如果你把这个目录发布到 **Public 仓库的 GitHub Pages**，**任何人只要知道网址就能打开它**！
> - **不要**在 `data/clients.json` 里写客户明文密码、身份证/病历、私密报价底价。
> - 推荐做法：单独建一个 **Private GitHub 仓库** 放 `clients.json` 数据（通过 CRM 里“同步”Tab 填 Fine-grained Token 拉取/推送），这样哪怕前端挂在 GitHub Pages，客户真实数据也可以留在你的私有仓库或本地手机里。

## 3 步放到 Android 手机上用
1. **推送到 GitHub**：在你的 GitHub 上新建仓库（如 `austin-media-crm`），把 `crm/` 里的文件推到根目录（或保持 `crm/` 子目录）。
2. **开启 GitHub Pages**：仓库 `Settings → Pages → Source: Deploy from a branch → main / (root)`，几分钟后你会得到一个 `https://<你的用户名>.github.io/<仓库名>/` 链接。
3. **Android 添加到主屏幕**：用 Android Chrome 打开该链接 → 右上角 `⋮` → **“添加到主屏幕” / “安装应用”**。以后在户外点桌面图标就能单手看客户进度、拨号、导航、勾待办！
