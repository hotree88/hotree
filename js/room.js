// 房源詳細資料頁程式：讀取網址 id，取得單筆資料並顯示在既有區塊中。
(function () {
  "use strict";

  const api = window.NANKE_API;

  function displayValue(value) {
    if (value === null || value === undefined || value === "") {
      return "資料載入後顯示";
    }
    return String(value);
  }

  function getGoogleusercontentFallback(url) {
    if (url.indexOf("https://drive.google.com/thumbnail?") !== 0) {
      return "";
    }

    const imageUrl = new URL(url);
    const fileId = imageUrl.searchParams.get("id");
    if (!fileId) {
      return "";
    }

    const size = imageUrl.searchParams.get("sz") || "w1000";
    return (
      "https://lh3.googleusercontent.com/d/" +
      encodeURIComponent(fileId) +
      "=" +
      encodeURIComponent(size)
    );
  }

  function setPhotoSource(image, url, onFailure) {
    let fallbackAttempted = false;
    image.onerror = function () {
      const fallbackUrl = getGoogleusercontentFallback(url);
      if (!fallbackAttempted && fallbackUrl) {
        fallbackAttempted = true;
        image.src = fallbackUrl;
        return;
      }

      image.onerror = null;
      onFailure();
    };
    image.src = url;
  }

  function renderDetail(room) {
    const title = document.querySelector(
      "section[aria-labelledby='room-title'] h1",
    );
    title.textContent = displayValue(api.getRoomValue(room, "房源標題"));

    document.title =
      displayValue(api.getRoomValue(room, "房源標題")) + "｜南科套房";

    const photoSection = document.querySelector(
      "section[aria-labelledby='room-photo-title']",
    );
    const mainFigure = photoSection.querySelector(":scope > figure");
    const mainImage = mainFigure.querySelector("img");

    const photoList = photoSection.querySelector("ul");
    const roomTitle = displayValue(api.getRoomValue(room, "房源標題"));
    const photos = [];

    // 只收集照片網址欄位中實際有內容的圖片，不建立空白佔位圖。
    for (let photoNumber = 1; photoNumber <= 10; photoNumber += 1) {
      const photoUrl = api.getRoomPhoto(room, photoNumber);
      if (photoUrl) {
        photos.push({ url: photoUrl, number: photoNumber });
      }
    }

    photoList.replaceChildren();

    if (photos.length === 0) {
      photoSection.hidden = true;
    } else {
      photoSection.hidden = false;

      // 第一張實際有網址的照片作為主圖。
      mainFigure.hidden = false;
      function showMainPhoto(photo) {
        mainFigure.hidden = false;
        mainImage.alt = roomTitle + "照片 " + photo.number;
        setPhotoSource(mainImage, photo.url, function () {
          mainFigure.hidden = true;
        });
      }
      showMainPhoto(photos[0]);

      // 每張實際有網址的照片都可由縮圖選取，包括目前主圖。
      photos.forEach(function (photo) {
        const item = document.createElement("li");
        const figure = document.createElement("figure");
        const button = document.createElement("button");
        const image = document.createElement("img");
        const isMainPhoto = photo.number === photos[0].number;

        button.type = "button";
        button.className = "room-photo-thumbnail";
        button.setAttribute("aria-label", "顯示照片 " + photo.number);
        button.setAttribute("aria-pressed", String(isMainPhoto));
        image.alt = roomTitle + "照片 " + photo.number;
        image.width = 320;
        image.height = 240;
        setPhotoSource(image, photo.url, function () {
          item.hidden = true;
        });

        button.appendChild(image);
        button.addEventListener("click", function () {
          showMainPhoto(photo);
          photoList.querySelectorAll("button").forEach(function (thumbnail) {
            thumbnail.setAttribute(
              "aria-pressed",
              String(thumbnail === button),
            );
          });
        });

        figure.appendChild(button);
        item.appendChild(figure);
        photoList.appendChild(item);
      });
    }

    const description = document.querySelector(
      "section[aria-labelledby='room-description-title'] .room-description-content",
    );
    const paragraphs = String(api.getRoomValue(room, "房源說明") || "")
      .replace(/\r\n?/g, "\n")
      .split(/\n+/)
      .map(function (paragraph) {
        return paragraph.trim();
      })
      .filter(Boolean);

    description.replaceChildren();
    const roomId = api.getRoomValue(room, "房源編號");
    if (roomId) {
      const roomIdParagraph = document.createElement("p");
      roomIdParagraph.className = "room-id";
      roomIdParagraph.textContent = "房源編號：" + roomId;
      description.appendChild(roomIdParagraph);
    }

    if (paragraphs.length === 0) {
      const paragraph = document.createElement("p");
      paragraph.textContent = "目前沒有房源說明。";
      description.appendChild(paragraph);
      return;
    }

    paragraphs.forEach(function (text) {
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      description.appendChild(paragraph);
    });
  }

  const params = new URLSearchParams(window.location.search);
  const roomId = params.get("id");

  if (!roomId) {
    const title = document.querySelector(
      "section[aria-labelledby='room-title'] h1",
    );
    title.textContent = "未指定房源資料";
  } else {
    api
      .getRoomDetail(roomId)
      .then(function (room) {
        renderDetail(room);
      })
      .catch(function (error) {
        const title = document.querySelector(
          "section[aria-labelledby='room-title'] h1",
        );
        title.textContent = error.message;
      });
  }
})();
