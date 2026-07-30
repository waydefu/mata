# MATA

把 Facebook 或 Instagram 收藏貼文整理成地圖地點的一頁式網站原型。

## 目前功能

- 接受 Instagram、Facebook 與 fb.watch 網址
- 透過 Meta oEmbed v25.0 即時讀取公開貼文與 Reels
- 顯示原始貼文中的圖片、影片與文案
- 辨識私人、已刪除或禁止嵌入的內容並顯示錯誤
- 支援手機與桌面版面

公開內容讀取不需要 Meta Access Token。Meta oEmbed 不會可靠提供座標；地圖功能需再串接圖片地點辨識與視覺地標比對服務。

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
