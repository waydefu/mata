# MATA

把 Instagram 或 Facebook 公開貼文中的圖片、作者文案與地址，整理成地圖地點的一頁式網站原型。

## 目前功能

- 接受 Instagram Posts、Reels、Facebook 與 fb.watch 公開網址
- 擷取公開網頁提供的作者、日期、預覽圖片與介紹文案
- 使用 MATA 原生卡片顯示內容，不使用 Instagram／Facebook 內嵌
- 從文案中的「店名：」「地址：」「店址：」等欄位擷取地點
- 使用 Photon 將地址轉成 OpenStreetMap 座標
- 完整門牌沒有地圖資料時，會標示並改顯示該縣市的街道附近
- 文案可直接修正，再重新分析地址
- 支援手機與桌面版面

## 使用的公開服務

- [Microlink Metadata API](https://microlink.io/docs/api/getting-started/overview)：將公開貼文網址轉成圖片、作者與描述等預覽資料。免費公開端點目前為每日 25 次請求，適合原型測試。
- [Photon](https://github.com/komoot/photon)：以 OpenStreetMap 資料進行地址與地名搜尋。公開示範服務僅適合合理的小量使用。
- [OpenStreetMap](https://www.openstreetmap.org/)：顯示地圖。

目前版本不使用 Meta oEmbed，也不會從圖片做 OCR。私人貼文、登入後才看得到的內容、已刪除貼文或關閉公開預覽的貼文無法擷取。正式上線並有較大流量時，應把預覽擷取與地理編碼換成自有後端及快取。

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
