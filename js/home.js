// 首頁房源列表與篩選程式。
(function () {
  "use strict";

  const api = window.NANKE_API;
  const roomListElement = document.querySelector(
    "#available-rental > div[aria-label='可出租房源列表']",
  );
  const form = document.querySelector("#available-rental form");
  const areaFilter = document.querySelector("#area-filter");
  const roomTypeFilter = document.querySelector("#room-type");
  const minimumRent = document.querySelector("#minimum-rent");
  const maximumRent = document.querySelector("#maximum-rent");
  const sortFilter = document.querySelector("#sort-rental");
  let allRooms = [];

  function displayValue(value) {
    if (value === null || value === undefined || value === "") {
      return "資料載入後顯示";
    }
    return String(value);
  }

  function getPhoto(room) {
    return api.getRoomPhoto(room, 1) || NANKE_CONFIG.defaultRoomImage;
  }

  function createRoomCard(room) {
    const article = document.createElement("article");
    const roomId = api.getRoomValue(room, "房源編號");
    const detailUrl = "room.html?id=" + encodeURIComponent(roomId);

    const photoFigure = document.createElement("figure");
    const photo = document.createElement("img");
    photo.src = getPhoto(room);
    photo.alt = displayValue(api.getRoomValue(room, "房源標題"));
    photo.addEventListener("error", function () {
      if (!photo.src.endsWith(NANKE_CONFIG.defaultRoomImage)) {
        photo.src = NANKE_CONFIG.defaultRoomImage;
      }
    });
    photo.width = 640;
    photo.height = 480;
    const caption = document.createElement("figcaption");
    caption.textContent = displayValue(api.getRoomValue(room, "房源標題"));
    photoFigure.append(photo, caption);

    const photoLink = document.createElement("a");
    photoLink.className = "room-photo-link";
    photoLink.href = detailUrl;
    photoLink.setAttribute(
      "aria-label",
      "查看" + displayValue(api.getRoomValue(room, "房源標題")) + "詳細資料",
    );
    photoLink.appendChild(photoFigure);

    const roomNumber = document.createElement("p");
    roomNumber.textContent = "房源編號：" + displayValue(roomId);

    const title = document.createElement("h3");
    title.textContent = displayValue(api.getRoomValue(room, "房源標題"));

    const details = document.createElement("dl");
    const fields = [
      ["縣市 / 區域", ["縣市", "區域"]],
      ["房型", ["房型"]],
      ["樓層 / 坪數", ["樓層", "坪數"]],
      ["月租金", ["月租金"]],
    ];

    fields.forEach(function (field) {
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = field[0];
      dd.textContent = field[1]
        .map(function (key) {
          let value = api.getRoomValue(room, key);
          if (key === "月租金" && value !== "") {
            value = "NT$ " + Number(value).toLocaleString("zh-TW") + " / 月";
          } else if ((key === "樓層" || key === "坪數") && value !== "") {
            value = displayValue(value) + (key === "坪數" ? " 坪" : " 樓");
          } else {
            value = displayValue(value);
          }
          return value;
        })
        .join(" / ");
      details.append(dt, dd);
    });

    const detailLink = document.createElement("a");
    detailLink.href = detailUrl;
    detailLink.textContent = "查看詳細資料";

    article.append(roomNumber, photoLink, title, details, detailLink);
    return article;
  }

  function populateRoomTypes(rooms) {
    const types = [];
    rooms.forEach(function (room) {
      const type = api.getRoomValue(room, "房型");
      if (type && types.indexOf(type) === -1) {
        types.push(type);
      }
    });

    types.sort(function (a, b) {
      return a.localeCompare(b, "zh-Hant");
    });
    roomTypeFilter.innerHTML = '<option value="">全部房型</option>';
    types.forEach(function (type) {
      const option = document.createElement("option");
      option.value = type;
      option.textContent = type;
      roomTypeFilter.appendChild(option);
    });
  }

  function filterAndRender() {
    const area = areaFilter.value;
    const roomType = roomTypeFilter.value;
    const lowest = minimumRent.value === "" ? null : Number(minimumRent.value);
    const highest = maximumRent.value === "" ? null : Number(maximumRent.value);

    let rooms = allRooms.filter(function (room) {
      const roomArea = api.getRoomValue(room, "區域");
      const currentRoomType = api.getRoomValue(room, "房型");
      const rent = Number(api.getRoomValue(room, "月租金"));

      if (area && roomArea !== area) return false;
      if (roomType && currentRoomType !== roomType) return false;
      if (lowest !== null && (!Number.isFinite(rent) || rent < lowest))
        return false;
      if (highest !== null && (!Number.isFinite(rent) || rent > highest))
        return false;
      return true;
    });

    if (sortFilter.value === "rent-asc") {
      rooms.sort(function (a, b) {
        return (
          Number(api.getRoomValue(a, "月租金") || 0) -
          Number(api.getRoomValue(b, "月租金") || 0)
        );
      });
    } else if (sortFilter.value === "rent-desc") {
      rooms.sort(function (a, b) {
        return (
          Number(api.getRoomValue(b, "月租金") || 0) -
          Number(api.getRoomValue(a, "月租金") || 0)
        );
      });
    }

    roomListElement.replaceChildren();

    if (rooms.length === 0) {
      const message = document.createElement("p");
      message.textContent = "目前沒有符合條件的可出租房源。";
      roomListElement.appendChild(message);
      return;
    }

    rooms.forEach(function (room) {
      roomListElement.appendChild(createRoomCard(room));
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    filterAndRender();
  });

  form.addEventListener("reset", function () {
    window.setTimeout(function () {
      filterAndRender();
    }, 0);
  });

  api
    .getRoomList()
    .then(function (rooms) {
      allRooms = rooms;
      populateRoomTypes(rooms);
      filterAndRender();
    })
    .catch(function (error) {
      roomListElement.replaceChildren();
      const message = document.createElement("p");
      message.textContent = error.message;
      roomListElement.appendChild(message);
    });
})();
