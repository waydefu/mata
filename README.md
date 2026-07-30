# MATA

把 Facebook 或 Instagram 收藏貼文整理成地圖地點的一頁式網站原型。

## 目前功能

- 接受 Instagram、Facebook 與 fb.watch 網址
- 展示貼文圖片、帳號與文案結果
- 顯示從圖片與文案辨識出的地點線索
- 使用免 API Key 的 OpenStreetMap 顯示座標
- 支援手機與桌面版面

目前解析結果使用清楚標示的範例資料；未來可串接 Meta API 取得貼文內容，再透過圖片地點辨識與視覺地標比對找出位置。

## 本機執行

需要 Node.js 22.13 以上版本。

```bash
npm install
npm run dev
```

建置正式版本：

```bash
npm run build
```

## GitHub Pages

網站由 GitHub Actions 自動部署到：

https://waydefu.github.io/mata/

推送到 `main` 分支後，工作流程會自動建置並更新 GitHub Pages。
