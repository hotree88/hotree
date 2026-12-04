# 南科套房

網站以 HTML5、CSS 與原生 JavaScript 建立，提供響應式租屋資訊、房源篩選及詳細資料頁。

## 頁面

- `index.html`：首頁
- `room.html`：所有房源共用的詳細資料頁
- `life-area.html`：南科生活圈
- `about.html`：關於我們

## CSS 結構

- `css/style.css`：全站共用色彩、基礎樣式、導覽列、頁尾與 RWD。
- `css/home.css`：首頁專屬版面。
- `css/room.css`：房源詳細頁專屬版面。
- `css/life-area.css`：南科生活圈頁專屬版面。
- `css/about.css`：關於我們頁專屬版面。
- `js/life-area.js`：生活圈照片區域篩選、模態視窗與自動播放。

## 房源詳細頁格式

房源詳細資料透過網址參數傳入房源編號，例如：

```text
room.html?id=A001
```

詳細頁會讀取網址中的 `id` 並載入對應房源；識別碼只用於查詢，不顯示在頁面內容。

## 資料規則

- 只顯示「出租狀態＝可出租」的房源。
- 不公開租客姓名、租客電話、起租日期、退租日期及內部備註。

## API 串接

- `js/config.js` 集中管理 Apps Script API 網址與 LINE 網址。
- `js/api.js` 使用 JSONP 呼叫 `action=list` 與 `action=detail`，並支援 `ok` 回應格式及 `3出租狀態` 欄位名稱。
- `js/home.js` 顯示可出租房源並提供區域、房型、租金與排序篩選。
- `js/room.js` 依網址 `id` 讀取房源詳細資料，提供照片縮圖切換及分段說明。

## Apps Script 部署

- 專案根目錄的 `Code.gs` 已設定試算表 ID 與工作表 `可出租房源`。
- 在 [Google Apps Script](https://script.google.com/) 建立新專案並貼上 `Code.gs`。
- 部署成「網頁應用程式」，執行身分選「我」，存取權限選「任何人」。
- 部署後取得新的 `/exec` 網址，更新 `js/config.js` 的 `apiUrl`。

## 後續階段

- 補齊正式房源照片。
- 優化資料載入錯誤與等待畫面。
- 補齊經確認的生活圈資訊。
