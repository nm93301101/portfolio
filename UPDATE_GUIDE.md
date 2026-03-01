# 更新步驟

## 變更的檔案

| 檔案 | 變更內容 |
|------|----------|
| `index.html` | ✅ 全新 — Hero 改為全寬文字排版，移除 EFEM Demo |
| `tech.html` | ✅ 全新 — 加入 Tab 切換（EFEM / SECS/GEM），SECS/GEM 互動 Demo |
| `secsgem.js` | ✅ 新增 — SECS/GEM Demo 引擎（三場景、時序圖、報文切換） |
| `styles.css` | ⬜ 不變 |
| `shared.js` | ⬜ 不變 |
| `efem.js` | ⬜ 不變 |
| `about.html` | ⬜ 不變 |
| `services.html` | ⬜ 不變 |
| `contact.html` | ⬜ 不變 |

## 更新步驟

### 1. 備份（建議但非必要）

```bash
cd C:\Mars\VisualStudioProject\Web
copy index.html index.html.bak
copy tech.html tech.html.bak
```

### 2. 替換檔案

把下載的以下 3 個檔案覆蓋到你的專案資料夾 `C:\Mars\VisualStudioProject\Web\`：

- `index.html`（覆蓋舊的）
- `tech.html`（覆蓋舊的）
- `secsgem.js`（新檔案，直接放進去）

### 3. 本地測試

```bash
cd C:\Mars\VisualStudioProject\Web
serve .
```

開啟 `http://localhost:3000` 確認：

- [ ] 首頁：全寬置中排版，兩個 CTA 按鈕（聯絡 + 查看技術 Demo）
- [ ] 技術能力頁：兩個 Tab 可切換（EFEM CONTROL / SECS/GEM PROTOCOL）
- [ ] EFEM Tab：原本的 Demo 正常運作
- [ ] SECS/GEM Tab：
  - [ ] AUTO 模式：三個場景自動輪播
  - [ ] 時序圖：當前步驟高亮（文字變大、箭頭變亮）
  - [ ] 狀態機面板：狀態即時更新（顏色變化）
  - [ ] 報文面板：SIMPLE / FULL 按鈕可切換格式
  - [ ] 場景按鈕：01 初始化 / 02 Alarm / 03 S6F11 事件 可手動切換
  - [ ] MANUAL 模式：NEXT STEP 按鈕逐步執行
  - [ ] Alarm 場景：觸發後 3 秒自動復歸
- [ ] 手機版排版正常

### 4. 推送到 GitHub（自動部署到 Vercel）

```bash
cd C:\Mars\VisualStudioProject\Web
git add .
git commit -m "feat: add SECS/GEM interactive demo, refactor hero to full-width"
git push
```

等待 10-30 秒，Vercel 自動部署完成。

## 新增的功能說明

### SECS/GEM 互動 Demo

**三個場景：**

1. **初始化（建立通訊）**
   - HSMS Select.req/rsp → S1F13/14 建立通訊 → S1F1/2 連線確認 → S1F17/18 上線
   - 狀態：NOT CONNECTED → COMMUNICATING → ONLINE-REMOTE

2. **Alarm 觸發 / 解除**
   - S5F1 Alarm Set（Wafer Transfer Error）→ S5F2 Ack → 等待 3 秒復歸 → S5F1 Alarm Clear → S5F2 Ack
   - 狀態：NORMAL → ALARM SET → RECOVERING → ALARM CLEAR → NORMAL

3. **S6F11 連續事件**
   - Event 1: CEID=100 LoadPortArrived → S6F12 Ack
   - Event 2: CEID=200 WaferTransfer → S6F12 Ack
   - Event 3: CEID=300 OutPortDeparted → S6F12 Ack

**報文格式切換：**
- SIMPLE：只顯示 SxFy 名稱 + 關鍵參數
- FULL：完整 SECS-II 樹狀結構（含 Header / Body / 欄位註解）
