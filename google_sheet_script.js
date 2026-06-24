/**
 * Google Apps Script — Pang Sida Butterfly Hub → Google Sheets logger
 * Target Sheet: https://docs.google.com/spreadsheets/d/1EQziuziYoUjndSgircSq2JTY3yuS5asJUjsknKCNchk/edit
 *
 * ── DEPLOY (one-time) ──────────────────────────────────────────────
 * 1. เปิด Google Sheet เป้าหมาย (ลิงก์ด้านบน)
 * 2. เมนู Extensions → Apps Script
 * 3. ลบโค้ดเดิมทั้งหมด แล้ววางโค้ดนี้ → กด Save (💾)
 * 4. กด Deploy → New deployment
 * 5. เลือก type: "Web app"
 * 6. Execute as: "Me"  |  Who has access: "Anyone"
 * 7. กด Deploy → อนุญาตสิทธิ์ (Authorize) ถ้าถูกถาม
 * 8. คัดลอก "Web app URL" (ลงท้าย /exec) → ส่งให้ Hermes หรือวางใน Settings ⚙️
 * ──────────────────────────────────────────────────────────────────
 */

var SHEET_ID = "1EQziuziYoUjndSgircSq2JTY3yuS5asJUjsknKCNchk";
var SHEET_NAME = "Observations";  // tab name; created automatically if missing

function _sheet() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow([
      "Timestamp", "ชื่อไทย", "Scientific Name", "English Name",
      "Species ID", "Confidence (%)", "Top-3 (สำรอง)",
      "ชื่อไฟล์", "ผู้รายงาน", "หมายเหตุ/พิกัด", "Model"
    ]);
    sh.getRange(1, 1, 1, 11).setFontWeight("bold")
      .setBackground("#1B4332").setFontColor("#FFFFFF");
    sh.setFrozenRows(1);
  }
  return sh;
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sh = _sheet();
    var top3 = "";
    if (Array.isArray(data.top_predictions)) {
      top3 = data.top_predictions.slice(0, 3).map(function (p) {
        return (p.name_th || p.species_id || "?") + " " +
               (p.confidence != null ? p.confidence + "%" : "");
      }).join(" | ");
    }
    sh.appendRow([
      new Date(),
      data.name_th || "ไม่ระบุ",
      data.name_sci || "",
      data.name_en || "",
      data.species_id || "",
      (data.confidence != null ? data.confidence : ""),
      top3,
      data.filename || "",
      data.reporter || "Web Scanner",
      data.notes || "",
      data.model || ""
    ]);
    return ContentService.createTextOutput(JSON.stringify({
      status: "success", row: sh.getLastRow()
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error", message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: "success",
    message: "Pang Sida Butterfly Sheets logger online",
    sheet: SHEET_NAME
  })).setMimeType(ContentService.MimeType.JSON);
}
