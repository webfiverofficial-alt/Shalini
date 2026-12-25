// Paste into Google Sheet > Extensions > Apps Script.
const ALERT_EMAIL = "info@onestopcareersolutions.in";
const AMOUNT = 2500;

function clean(v) {
  const s = String(v || "").slice(0, 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;   // block spreadsheet formulas
}

function tab(name, headings) {
  const book = SpreadsheetApp.getActive();
  let sheet = book.getSheetByName(name);
  if (!sheet) {
    sheet = book.insertSheet(name);
    sheet.appendRow(headings);
  }
  return sheet;
}

function doPost(e) {
  const p = e.parameter;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let ok = true;
  try {
    const orders = tab("Payments", ["Date", "Order ID", "Name", "Phone", "Email",
      "Colleges", "Amount", "UTR", "Status"]);
    if (p.type === "lead") {
      tab("Leads", ["Date", "Name", "Phone", "Email", "Purpose", "Message", "Stage"])
        .appendRow([new Date(), clean(p.name), clean(p.phone), clean(p.email),
          clean(p.purpose), clean(p.message), "New"]);
    } else if (p.type === "order") {
      orders.appendRow([new Date(), clean(p.orderId), clean(p.name), clean(p.phone),
        clean(p.email), clean(p.colleges), AMOUNT, "", "Pending"]);
    } else if (p.type === "utr") {
      const rows = orders.getDataRange().getValues();
      const i = rows.findIndex(r => r[1] === p.orderId);
      if (i > 0 && rows[i][8] === "Pending" && /^\d{12}$/.test(p.utr)) {
        orders.getRange(i + 1, 8, 1, 2)
          .setValues([["'" + p.utr, "Verification pending"]]);
      } else ok = false;
    } else ok = false;
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  if (ok) MailApp.sendEmail(ALERT_EMAIL, "Website: new " + p.type,
    "Open your Google Sheet to see the details.");
  return ContentService.createTextOutput(JSON.stringify({ ok: ok }))
    .setMimeType(ContentService.MimeType.JSON);
}
