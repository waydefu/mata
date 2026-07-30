# Contributing to MATA

謝謝你願意協助改進 MATA。

## 開始之前

- 搜尋現有 Issues，避免重複回報
- 公開測試網址必須是任何人都能查看的內容
- 不要在 Issue、測試資料或截圖中放入私人帳號、Access Token 或敏感地址
- 大型功能建議先建立 Feature request 討論方向

## 開發流程

1. Fork repository
2. 從 `main` 建立功能分支
3. 安裝依賴並啟動開發伺服器

```bash
npm install
npm run dev
```

4. 完成修改後執行：

```bash
npm run lint
npm run build
```

5. 送出 Pull Request，說明修改原因、使用者影響與驗證方式

## 程式風格

- 使用 TypeScript
- 保持介面可存取性與鍵盤操作
- 所有外部資料都應視為不可信輸入
- 不要把 API Token、Cookie 或其他密鑰提交至前端
- 新增第三方服務時，需同步更新 README 的資料與隱私說明
- 地點信心不足時，介面必須清楚標示，不可顯示成精準結果

## Commit 與 Pull Request

Commit 訊息請簡短描述結果，例如：

```text
Improve Taiwan address parsing
```

Pull Request 應包含：

- 修改內容
- 修改原因
- 畫面或行為的影響
- 已執行的測試
- 新增的外部服務或隱私影響

