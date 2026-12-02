// Apps Script API 載入工具。
// 支援 { success|ok, data } 回應；詳細資料可回傳物件或陣列。

(function (window) {
  "use strict";

  let callbackNumber = 0;

  function requestJsonp(params) {
    return new Promise(function (resolve, reject) {
      callbackNumber += 1;
      const callbackName = "nankeJsonpCallback" + callbackNumber;

      const script = document.createElement("script");
      const query = new URLSearchParams(params);
      query.set("callback", callbackName);
      let callbackCalled = false;

      function cleanup() {
        delete window[callbackName];
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
      }

      window[callbackName] = function (response) {
        callbackCalled = true;
        cleanup();
        resolve(response);
      };

      script.onerror = function () {
        cleanup();
        reject(new Error("無法載入房源資料 API，請檢查部署網址與存取權限。"));
      };

      script.onload = function () {
        if (!callbackCalled) {
          cleanup();
          reject(
            new Error(
              "房源 API 未回傳 JSONP 資料；請確認 Apps Script 已部署正確版本，且 doGet 支援 callback 參數。",
            ),
          );
        }
      };

      script.src = NANKE_CONFIG.apiUrl + "?" + query.toString();
      document.body.appendChild(script);
    });
  }

  function getRoomValue(room, fieldName) {
    // 欄位名稱直接對應 Google Sheet A～U 的中文欄位，不自行增加假欄位。
    return room && room[fieldName] !== undefined ? room[fieldName] : "";
  }

  function normalizePhotoUrl(value) {
    if (!value || typeof value !== "string") return "";

    const url = value.trim();

    // thumbnail 網址本身已可公開顯示，應保留原網址及其 sz 圖片尺寸參數。
    if (/^https?:\/\/drive\.google\.com\/thumbnail/i.test(url)) {
      return url;
    }

    // 支援一般分享網址，避免把圖片分享頁直接放進 img。
    const fileMatch = url.match(/\/file\/d\/([^/?]+)/);
    const openMatch = url.match(/[?&]id=([^&]+)/);
    let fileId = "";
    if (fileMatch) fileId = fileMatch[1];
    if (!fileId && openMatch) fileId = openMatch[1];

    if (fileId) {
      return (
        "https://drive.google.com/thumbnail?id=" +
        encodeURIComponent(fileId) +
        "&sz=w1000"
      );
    }

    return url;
  }

  function getRoomPhoto(room, photoNumber) {
    const fieldName = "照片網址" + photoNumber;
    return normalizePhotoUrl(getRoomValue(room, fieldName));
  }

  function isSuccessful(response) {
    return response && (response.success === true || response.ok === true);
  }

  function normalizeRoom(room) {
    if (
      room &&
      room["出租狀態"] === undefined &&
      room["3出租狀態"] !== undefined
    ) {
      return Object.assign({}, room, {
        出租狀態: room["3出租狀態"],
      });
    }

    return room;
  }

  function throwApiError(response) {
    if (!response || !response.error) return;

    const error = response.error;
    const message =
      typeof error === "string"
        ? error
        : error.message || error.code || "房源資料 API 發生錯誤。";
    throw new Error(message);
  }

  function getRoomList() {
    return requestJsonp({ action: "list" }).then(function (response) {
      throwApiError(response);

      if (
        !isSuccessful(response) ||
        !Array.isArray(response.data)
      ) {
        throw new Error("房源列表回傳格式不符合預期。");
      }

      // 前端再次確認「可出租」，避免 API 或資料更新時顯示已出租房源。
      return response.data.map(normalizeRoom).filter(function (room) {
        return getRoomValue(room, "出租狀態") === "可出租";
      });
    });
  }

  function getRoomDetail(roomId) {
    return requestJsonp({ action: "detail", id: roomId }).then(
      function (response) {
        throwApiError(response);

        if (!isSuccessful(response) || !response.data) {
          throw new Error("找不到指定房源資料。");
        }

        const rooms = Array.isArray(response.data)
          ? response.data
          : [response.data];
        const room = rooms
          .map(normalizeRoom)
          .find(function (item) {
            return (
              String(getRoomValue(item, "房源編號")) === String(roomId)
            );
          });

        if (!room) {
          throw new Error("找不到指定房源資料。");
        }

        if (getRoomValue(room, "出租狀態") !== "可出租") {
          throw new Error("此房源目前不是可出租狀態。");
        }

        return room;
      },
    );
  }

  window.NANKE_API = {
    getRoomList: getRoomList,
    getRoomDetail: getRoomDetail,
    getRoomValue: getRoomValue,
    normalizePhotoUrl: normalizePhotoUrl,
    getRoomPhoto: getRoomPhoto,
  };
})(window);
