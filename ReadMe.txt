# Mars Portfolio 網站架設指南
## 從零到上線完整流程

---

## 目錄

1. [前置準備](#1-前置準備)
2. [本地測試](#2-本地測試)
3. [設定 Formspree 表單服務](#3-設定-formspree-表單服務)
4. [建立 GitHub Repository](#4-建立-github-repository)
5. [部署到 Vercel（推薦）](#5-部署到-vercel推薦)
6. [綁定自訂網域（選用）](#6-綁定自訂網域選用)
7. [後續維護與更新](#7-後續維護與更新)

---

## 1. 前置準備

### 需要的帳號（全部免費）

| 服務 | 用途 | 註冊網址 |
|------|------|----------|
| GitHub | 程式碼託管 | https://github.com |
| Vercel | 網站部署 | https://vercel.com |
| Formspree | 聯絡表單收信 | https://formspree.io |

### 需要安裝的工具

```bash
# 1. 安裝 Git
# Windows: 下載安裝 https://git-scm.com/download/win
# Mac:
brew install git

# 2. 安裝 Node.js（用於本地預覽伺服器）
# 下載安裝 https://nodejs.org （選 LTS 版本）

# 3. 驗證安裝
git --version
node --version
```

### 檔案結構確認

確保你下載的檔案結構如下：

```
portfolio/
├── index.html        ← 首頁
├── tech.html         ← 技術能力
├── services.html     ← 服務項目
├── about.html        ← 關於我
├── contact.html      ← 聯絡
├── styles.css        ← 共用樣式
├── shared.js         ← 共用腳本
└── efem.js           ← EFEM Demo 引擎
```

---

## 2. 本地測試

由於網站有多個頁面互相連結，直接用瀏覽器開啟 HTML 檔案可能會有路徑問題。
需要啟動一個本地伺服器來預覽。

### 方法 A：使用 Node.js（推薦）

```bash
# 進入專案資料夾
cd portfolio

# 安裝輕量伺服器（只需執行一次）
npm install -g serve

# 啟動伺服器
serve .
```

瀏覽器開啟 `http://localhost:3000` 即可預覽。

### 方法 B：使用 Python（如果已安裝 Python）

```bash
cd portfolio

# Python 3
python -m http.server 8000

# Python 2
python -SimpleHTTPServer 8000
```

瀏覽器開啟 `http://localhost:8000`。

### 方法 C：使用 VS Code

1. 安裝 VS Code 擴充套件：**Live Server**（作者：Ritwick Dey）
2. 用 VS Code 開啟 `portfolio` 資料夾
3. 對 `index.html` 右鍵 → **Open with Live Server**
4. 自動在瀏覽器開啟，且修改檔案後會自動重新整理

### 本地測試檢查清單

- [ ] 首頁 EFEM Demo 有動畫在跑
- [ ] AUTO / MANUAL 切換正常
- [ ] 導航列每個連結都能正確跳到對應頁面
- [ ] 當前頁面的導航連結有綠色底線（active 狀態）
- [ ] 滾動時卡片有淡入動畫
- [ ] 關於我頁面的技能條有動畫
- [ ] 手機版（F12 → 切換裝置模擬）排版正常
- [ ] 聯絡頁表單欄位可以正常填寫

---

## 3. 設定 Formspree 表單服務

Formspree 讓你不需要後端就能收到表單信件。

### 步驟

1. **註冊** → 前往 https://formspree.io 點 **Sign Up**，用 Google 或 Email 註冊

2. **建立表單** → 登入後點 **+ New Form**
   - Form Name：`Mars Portfolio Contact`
   - Send emails to：`nm93301101@gmail.com`
   - 點 **Create Form**

3. **取得表單 ID** → 建立後會看到一個 endpoint，格式如下：
   ```
   https://formspree.io/f/xABcdEfG
   ```
   記下這個 `f/xABcdEfG` 的部分。

4. **更新 contact.html** → 找到這一行：
   ```html
   <form class="contact-form" action="https://formspree.io/f/placeholder" method="POST" id="contactForm">
   ```
   把 `f/placeholder` 替換成你的表單 ID：
   ```html
   <form class="contact-form" action="https://formspree.io/f/xABcdEfG" method="POST" id="contactForm">
   ```

5. **測試** → 本地填寫表單送出，檢查信箱是否收到通知

### Formspree 免費方案額度

- 每月 50 則訊息
- 對於接案門戶完全夠用
- 如果超量再考慮付費（$10/月 可到 1000 則）

---

## 4. 建立 GitHub Repository

### 4.1 初次設定 Git（只需做一次）

```bash
git config --global user.name "Mars"
git config --global user.email "nm93301101@gmail.com"
```

### 4.2 建立 Repository

**方法 A：從 GitHub 網站建立（推薦新手）**

1. 登入 https://github.com
2. 點右上角 **+** → **New repository**
3. 填寫：
   - Repository name：`portfolio`
   - Description：`Industrial Automation & AI Vision Portfolio`
   - 選 **Public**（Vercel 免費方案需要）
   - 不勾選 Initialize with README
4. 點 **Create repository**

**方法 B：用命令列建立（需安裝 GitHub CLI）**

```bash
gh repo create portfolio --public --description "Industrial Automation & AI Vision Portfolio"
```

### 4.3 上傳程式碼

```bash
# 進入專案資料夾
cd portfolio

# 初始化 Git
git init

# 加入所有檔案
git add .

# 建立第一個 commit
git commit -m "Initial commit: Mars portfolio site"

# 連結到 GitHub（把 YOUR_USERNAME 換成你的 GitHub 帳號）
git remote add origin https://github.com/YOUR_USERNAME/portfolio.git

# 推送到 GitHub
git branch -M main
git push -u origin main
```

推送完成後，去 GitHub 網頁確認所有檔案都在。

---

## 5. 部署到 Vercel（推薦）

Vercel 提供免費的靜態網站託管，自動 HTTPS、全球 CDN、每次 push 自動部署。

### 5.1 連結 GitHub

1. 前往 https://vercel.com → 點 **Sign Up** → 選 **Continue with GitHub**
2. 授權 Vercel 存取你的 GitHub

### 5.2 匯入專案

1. 登入 Vercel 後點 **Add New...** → **Project**
2. 在列表中找到 `portfolio` repository，點 **Import**
3. 設定頁面：
   - **Project Name**：`mars-portfolio`（這會影響免費網址）
   - **Framework Preset**：選 **Other**
   - **Root Directory**：留空（預設 `./`）
   - **Build Command**：留空
   - **Output Directory**：留空
4. 點 **Deploy**

### 5.3 部署完成

等待約 30 秒，Vercel 會顯示：

```
✅ Congratulations! Your project has been deployed.
```

你會得到一個免費網址，格式如下：

```
https://mars-portfolio.vercel.app
```

點進去確認網站正常運作。

### 5.4 自動部署

從此以後，每次你 `git push` 到 GitHub，Vercel 會自動重新部署：

```bash
# 修改檔案後
git add .
git commit -m "更新內容描述"
git push
```

約 10-30 秒後網站就會自動更新。

---

## 6. 綁定自訂網域（選用）

如果你想要一個專業的網域名稱（例如 `mars-automation.com`）。

### 6.1 購買網域

推薦的網域商：

| 網域商 | 價格參考 | 網址 |
|--------|----------|------|
| Namecheap | .com 約 $9/年 | https://namecheap.com |
| Cloudflare | .com 約 $9/年（不加價） | https://dash.cloudflare.com |
| GoDaddy | .com 約 $12/年 | https://godaddy.com |
| Gandi | .com 約 $15/年 | https://gandi.net |

建議的網域名稱：
- `mars-automation.com`
- `mars-dev.tw`
- `marseng.dev`

### 6.2 在 Vercel 設定網域

1. 進入 Vercel 專案 → **Settings** → **Domains**
2. 輸入你的網域（例如 `mars-automation.com`），點 **Add**
3. Vercel 會給你 DNS 設定指示，通常是：

```
類型：A Record
名稱：@
值：76.76.21.21

類型：CNAME
名稱：www
值：cname.vercel-dns.com
```

### 6.3 在網域商設定 DNS

1. 登入你的網域商管理後台
2. 找到 **DNS 管理** 或 **DNS Records**
3. 新增上述兩筆紀錄
4. 等待 DNS 生效（通常 5 分鐘到 48 小時）

### 6.4 啟用 HTTPS

Vercel 會自動幫你申請 SSL 憑證，DNS 生效後 HTTPS 會自動啟用，不需要額外操作。

---

## 7. 後續維護與更新

### 日常更新流程

```bash
# 1. 修改檔案（用任何編輯器）

# 2. 查看哪些檔案被修改
git status

# 3. 加入修改
git add .

# 4. 提交
git commit -m "簡短描述這次改了什麼"

# 5. 推送（自動觸發 Vercel 部署）
git push
```

### 常見更新場景

**修改文案內容：**
直接編輯對應的 HTML 檔案，改完 push 即可。

**修改樣式（顏色、字體、間距等）：**
編輯 `styles.css`。

**修改 EFEM Demo 行為：**
編輯 `efem.js`。

**新增 Blog 頁面（未來擴充）：**
1. 新建 `blog.html`
2. 在每個頁面的導航列加入 Blog 連結
3. Push 部署

**新增多語言（未來擴充）：**
1. 建立 `en/` 資料夾
2. 複製所有 HTML 到 `en/` 並翻譯
3. 在導航列加入語言切換按鈕

### 監控與分析（選用）

**Google Analytics（免費流量分析）：**
1. 前往 https://analytics.google.com
2. 建立資源，取得追蹤碼 `G-XXXXXXXXXX`
3. 在每個 HTML 的 `</head>` 前加入：
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

**Vercel Analytics（內建）：**
Vercel 專案後台 → **Analytics** 即可看到基本流量數據。

---

## 快速參考卡

| 動作 | 指令 / 步驟 |
|------|-------------|
| 本地預覽 | `cd portfolio && serve .` |
| 查看修改 | `git status` |
| 提交修改 | `git add . && git commit -m "描述" && git push` |
| 查看部署狀態 | Vercel Dashboard |
| 收信設定 | Formspree Dashboard |
| 網址 | `https://mars-portfolio.vercel.app` |

---

## 費用總覽

| 項目 | 費用 |
|------|------|
| GitHub | 免費 |
| Vercel 託管 | 免費（Hobby Plan） |
| Formspree 表單 | 免費（50 則/月） |
| 自訂網域 | ~$9-15/年（選用） |
| **合計** | **$0 — $15/年** |

---

## 遇到問題？

| 問題 | 解法 |
|------|------|
| `git push` 被拒絕 | 執行 `git pull --rebase` 再 push |
| Vercel 部署失敗 | 檢查 Vercel Dashboard 的 Build Logs |
| 表單收不到信 | 確認 Formspree 的 form ID 正確、檢查垃圾信件匣 |
| 手機版跑版 | 用 Chrome F12 的裝置模擬器檢查，修改 styles.css 的 @media 區塊 |
| DNS 還沒生效 | 用 https://dnschecker.org 查詢，通常等 5-30 分鐘 |
| 頁面空白 | F12 開 Console 查看紅色錯誤訊息 |

---

*最後更新：2026-02-28*