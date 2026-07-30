# MATA

[![Deploy to GitHub Pages](https://github.com/waydefu/mata/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/waydefu/mata/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-cce854.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-17211b.svg)](https://nextjs.org/)

把 Instagram 或 Facebook 公開貼文中的圖片、作者文案與地址，整理成地圖地點的開源網站原型。

**線上網站：<https://waydefu.github.io/mata/>**

![MATA 網站預覽](public/og.png)

## 專案特色

- 接受 Instagram Posts、Reels、Facebook 與 fb.watch 公開網址
- 擷取公開網頁提供的作者、日期、預覽圖片與介紹文案
- 使用 MATA 原生卡片呈現，不使用 Instagram／Facebook 內嵌
- 從「店名：」「地址：」「店址：」等文案欄位擷取地點
- 以 Photon 將地址轉成 OpenStreetMap 座標
- 完整門牌沒有地圖資料時，明確標示並顯示該縣市的街道附近
- 允許使用者修正文案，再重新分析地址
- 響應式支援手機與桌面
- 靜態匯出並由 GitHub Actions 自動部署至 GitHub Pages

## 運作方式

```mermaid
flowchart LR
    A["貼上公開貼文網址"] --> B["Microlink 讀取公開預覽資料"]
    B --> C["MATA 整理圖片與作者文案"]
    C --> D["解析店名與地址"]
    D --> E["Photon 地址搜尋"]
    E --> F["OpenStreetMap 顯示位置"]
```

目前所有分析均由瀏覽器端觸發，不需要安裝瀏覽器擴充套件，也不需要 Meta Access Token。

## 使用技術

| 類別 | 技術／服務 | 用途 |
| --- | --- | --- |
| 前端 | Next.js 16、React 19、TypeScript | 網站與互動流程 |
| 樣式 | Tailwind CSS 4、原生 CSS | 響應式視覺設計 |
| 公開內容 | [Microlink Metadata API](https://microlink.io/docs/api/getting-started/overview) | 將公開網址轉成作者、圖片與描述 |
| 地理編碼 | [Photon](https://github.com/komoot/photon) | 以 OpenStreetMap 資料搜尋地址 |
| 地圖 | [OpenStreetMap](https://www.openstreetmap.org/) | 顯示地點 |
| 部署 | GitHub Actions、GitHub Pages | 自動建置與發布 |

## 本機開發

### 環境需求

- Node.js 22.13.0 以上
- npm

### 安裝與啟動

```bash
git clone https://github.com/waydefu/mata.git
cd mata
npm install
npm run dev
```

開啟 <http://localhost:3000>。

### 品質檢查

```bash
npm run lint
npm run build
```

`npm run build` 會依照 `next.config.ts` 產生可部署的靜態網站。

## GitHub Pages 部署

`.github/workflows/deploy-pages.yml` 會在每次推送至 `main` 時：

1. 安裝鎖定版本的依賴
2. 執行 Next.js 靜態建置
3. 上傳 `out/` 產物
4. 部署至 GitHub Pages

若是 fork：

1. 前往 repository 的 **Settings → Pages**
2. 在 **Build and deployment → Source** 選擇 **GitHub Actions**
3. 推送一次 `main`，或在 Actions 手動執行 workflow

`next.config.ts` 會在 GitHub Actions 中自動套用 repository 名稱作為 `basePath`，因此 fork 後不需要手動修改網址路徑。

## 已知限制

- 僅能處理公開網頁可提供預覽資料的貼文
- 私人貼文、需要登入、已刪除或關閉公開預覽的內容無法擷取
- 不使用 OCR，因此不會讀取圖片內印刷的地址
- 本專案不使用 Instagram／Facebook oEmbed
- Microlink 免費公開端點目前為每日 25 次請求，僅適合原型與小量測試
- Photon 公開服務要求合理用量，正式或大量使用應改為自架服務
- OpenStreetMap 不一定包含每個門牌；這時會顯示同縣市的街道附近
- 社群網站可能修改公開頁面結構，公開預覽資料的可用性無法保證

## 資料與隱私

使用者送出分析時：

- 貼文網址會傳送至 Microlink，以取得公開預覽資料
- 從文案擷取的地址會傳送至 Photon，以取得座標
- 地圖由 OpenStreetMap 載入
- MATA 本身目前沒有資料庫，也不會將分析紀錄寫入伺服器

請勿提交私人貼文、敏感地址或不希望交由第三方服務處理的資料。

## Roadmap

- [ ] 自有後端代理與快取
- [ ] Meta 官方 API 的可用內容來源
- [ ] 多張圖片與 Carousel 顯示
- [ ] 收藏地點與個人地圖
- [ ] 分享至 MATA 的行動裝置流程
- [ ] 可替換的地理編碼提供者
- [ ] 自動化測試

本專案沒有規劃 OCR；地點主要從作者貼文文案取得。

## 貢獻

歡迎回報問題、提出功能建議或送出 Pull Request。開始前請先閱讀 [CONTRIBUTING.md](CONTRIBUTING.md)。

- Bug 或資料解析失敗：使用 Bug report 範本，並提供可公開測試的網址
- 新功能建議：使用 Feature request 範本描述使用情境
- 安全問題：請依照 [SECURITY.md](SECURITY.md) 私下回報，不要建立公開 Issue

參與本專案即代表同意遵守 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。

## 授權

本專案採用 [MIT License](LICENSE) 開源。

地圖與第三方資料仍分別受 OpenStreetMap、Microlink、Photon、Meta 及原始內容作者的條款與授權約束；MIT License 不授權重新散布第三方貼文內容或圖片。
