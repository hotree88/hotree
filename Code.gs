const SPREADSHEET_ID = "1X34Xi7hX9ICzo6mWq5ipAUSe-xAcyeh7EZWN7OYRsTY";
const SHEET_NAME = "可出租房源";

function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = params.action || "list";
    let payload;

    if (action === "detail") {
      payload = getRoomDetail(params.id);
    } else {
      payload = getRoomList();
    }

    return respond(params.callback, payload);
  } catch (error) {
    return respond(
      e && e.parameter ? e.parameter.callback : "",
      {
        success: false,
        error: {
          code: "SERVER_ERROR",
          message: String(error && error.message ? error.message : error),
        },
      },
    );
  }
}

function getSheet() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheets = spreadsheet.getSheets();
  const sheet = sheets.find(function (item) {
    return item.getName().trim() === SHEET_NAME;
  });

  if (!sheet) {
    const availableNames = sheets.map(function (item) {
      return item.getName();
    });
    throw new Error(
      "找不到工作表：" +
        SHEET_NAME +
        "；此試算表目前的工作表：" +
        availableNames.join("、"),
    );
  }

  return sheet;
}

function getRoomRows() {
  const sheet = getSheet();
  const values = sheet.getDataRange().getDisplayValues();

  if (values.length < 2) {
    return [];
  }

  const headers = values[0].map(function (header) {
    return String(header).trim();
  });

  return values.slice(1).filter(function (row) {
    return row.some(function (value) {
      return String(value).trim() !== "";
    });
  }).map(function (row) {
    const room = {};
    headers.forEach(function (header, index) {
      if (header) {
        room[header] = row[index] || "";
      }
    });
    return room;
  });
}

function getRoomList() {
  const rooms = getRoomRows().filter(function (room) {
    return room["出租狀態"] === "可出租";
  });

  return {
    success: true,
    count: rooms.length,
    data: rooms,
  };
}

function getRoomDetail(roomId) {
  const rooms = getRoomRows();
  const room = rooms.find(function (item) {
    return item["房源編號"] === String(roomId);
  });

  if (!room) {
    throw new Error("找不到指定房源資料");
  }

  if (room["出租狀態"] !== "可出租") {
    throw new Error("此房源目前不是可出租狀態");
  }

  return {
    success: true,
    data: room,
  };
}

function respond(callback, payload) {
  const output = JSON.stringify(payload);
  const mime = ContentService.MimeType.JSON;

  if (callback) {
    return ContentService.createTextOutput(callback + "(" + output + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService.createTextOutput(output).setMimeType(mime);
}
