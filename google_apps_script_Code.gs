/***************************************************
 * LIFEHUB - COMPLETE GRIEVANCE EMAIL SYSTEM (Code.gs)
 * 
 * 1. User confirmation email
 * 2. Admin notification email
 * 3. Separate responsive HTML/CSS templates
 * 4. LifeHub brand colors
 * 5. Custom LifeHub logo at the bottom
 * 6. No complaint database or browser storage
 ***************************************************/

const CONFIG = {
  // Configure ADMIN_EMAIL in Apps Script: Project Settings -> Script Properties
  ADMIN_EMAIL: (function() {
    try {
      const val = PropertiesService.getScriptProperties().getProperty("ADMIN_EMAIL");
      return (val && val.trim().length > 0) ? val.trim() : "";
    } catch (e) {
      return "";
    }
  })(),

  // Configure SHARED_SECRET in Apps Script: Project Settings -> Script Properties
  SHARED_SECRET: (function() {
    try {
      const val = PropertiesService.getScriptProperties().getProperty("SHARED_SECRET");
      return (val && val.trim().length > 0) ? val.trim() : "";
    } catch (e) {
      return "";
    }
  })(),

  // Configure SHEET_ID in Apps Script: Project Settings -> Script Properties
  SHEET_ID: (function() {
    try {
      const val = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
      return (val && val.trim().length > 0) ? val.trim() : "";
    } catch (e) {
      return "";
    }
  })(),

  SHEET_TAB_NAME: "Complaints",

  LOGO_URL: "https://cdn.phototour1.com/anon/2026-11-22-c7c85ce2-bebc-4fc6-8e10-f280a76be220.png",
  BRAND_NAME: "LifeHub",

  COLORS: {
    navy: "#06132F",
    blue: "#087BFF",
    cyan: "#13C7F4",
    orange: "#FFAC24",
    background: "#F3F7FD",
    text: "#172033",
    muted: "#64748B"
  }
};


/*********************************
 * GOOGLE SHEET HELPER
 *********************************/

function sanitizeSheetCell(value) {
  const str = String(value == null ? "" : value).replace(/\0/g, "").trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function getOrCreateSpreadsheet(createIfMissing) {
  let sheetId = CONFIG.SHEET_ID;
  if (!sheetId) {
    try {
      sheetId = (PropertiesService.getScriptProperties().getProperty("SHEET_ID") || "").trim();
    } catch (e) {
      sheetId = "";
    }
  }

  if (sheetId) {
    return SpreadsheetApp.openById(sheetId);
  }

  try {
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) {
      return active;
    }
  } catch (e) {
    // Standalone script has no active spreadsheet
  }

  if (!createIfMissing) {
    return null;
  }

  const created = SpreadsheetApp.create("LifeHub - Grievance Records");
  try {
    PropertiesService.getScriptProperties().setProperty("SHEET_ID", created.getId());
  } catch (e) {
    // Continue using created sheet even if ScriptProperties cannot persist
  }
  return created;
}

function saveToGoogleSheet(record) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = getOrCreateSpreadsheet(true);
    let sheet = ss.getSheetByName(CONFIG.SHEET_TAB_NAME);

    if (!sheet) {
      const firstSheet = ss.getSheets()[0];
      if (firstSheet && firstSheet.getLastRow() === 0 && firstSheet.getName() === "Sheet1") {
        firstSheet.setName(CONFIG.SHEET_TAB_NAME);
        sheet = firstSheet;
      } else {
        sheet = ss.insertSheet(CONFIG.SHEET_TAB_NAME);
      }
    }

    if (sheet.getLastRow() === 0) {
      const headers = [
        "Submitted At (IST)",
        "Reference ID",
        "Full Name",
        "User Email",
        "Category",
        "Subject",
        "Complaint Details",
        "Status"
      ];
      sheet.appendRow(headers);
      const headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setBackground(CONFIG.COLORS.navy);
      headerRange.setFontColor("#FFFFFF");
      headerRange.setFontWeight("bold");
      sheet.setFrozenRows(1);
      sheet.setColumnWidth(1, 180);
      sheet.setColumnWidth(2, 160);
      sheet.setColumnWidth(3, 200);
      sheet.setColumnWidth(4, 240);
      sheet.setColumnWidth(5, 200);
      sheet.setColumnWidth(6, 260);
      sheet.setColumnWidth(7, 420);
      sheet.setColumnWidth(8, 110);
    }

    sheet.appendRow([
      sanitizeSheetCell(record.submittedAt),
      sanitizeSheetCell(record.referenceId),
      sanitizeSheetCell(record.fullName),
      sanitizeSheetCell(record.email),
      sanitizeSheetCell(record.category),
      sanitizeSheetCell(record.subject),
      sanitizeSheetCell(record.details),
      "New"
    ]);

    return {
      saved: true,
      sheetUrl: ss.getUrl(),
      sheetId: ss.getId()
    };
  } finally {
    lock.releaseLock();
  }
}

/*********************************
 * MANUAL DIRECT TEST (Click ▶ Run)
 *********************************/

function testSend() {
  if (!CONFIG.ADMIN_EMAIL || !CONFIG.SHARED_SECRET) {
    throw new Error("Configure ADMIN_EMAIL, SHARED_SECRET, and SHEET_ID in Project Settings -> Script Properties before running testSend().");
  }
  Logger.log("Testing Google Sheet + Email dispatch to configured ADMIN_EMAIL");
  const nowStr = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd MMM yyyy, hh:mm a") + " IST";

  // Full name goes ONLY to Google Sheet (never in emails)
  const sheetRes = saveToGoogleSheet({
    submittedAt: nowStr,
    referenceId: "LH-DIRECT-01",
    fullName: "Test User (Sheet Only)",
    email: "user@example.com",
    category: "System Verification",
    subject: "LifeHub Live Direct Test",
    details: "This is a direct test verifying Google Sheet logging and email delivery."
  });
  Logger.log("Google Sheet saved! Open URL: " + sheetRes.sheetUrl);

  // Complaint email object intentionally excludes fullName
  var complaint = {
    email: "user@example.com",
    category: "System Verification",
    subject: "LifeHub Live Direct Test",
    details: "This is a direct test email sent from Google Apps Script editor to the configured admin recipient.",
    referenceId: "LH-DIRECT-01",
    submittedAt: nowStr
  };

  MailApp.sendEmail({
    to: CONFIG.ADMIN_EMAIL,
    subject: "[LifeHub] Direct Test Verification - " + complaint.referenceId,
    body: buildAdminText(complaint),
    htmlBody: buildAdminEmail(complaint),
    name: "LifeHub Support"
  });

  Logger.log("SUCCESS! Email sent to " + CONFIG.ADMIN_EMAIL + " (without fullName)");
}

/*********************************
 * HEALTH CHECK (GET)
 *********************************/

function doGet(e) {
  let sheetConfigured = false;
  try {
    sheetConfigured = Boolean(getOrCreateSpreadsheet(false));
  } catch (err) {
    sheetConfigured = false;
  }

  return jsonResponse({
    success: true,
    service: "LifeHub Grievance Email & Sheet Service",
    status: "Active",
    version: "2.2",
    sheetConfigured: sheetConfigured
  });
}

/*********************************
 * MAIN EMAIL HANDLER (POST)
 *********************************/

function doPost(e) {
  try {
    if (!CONFIG.ADMIN_EMAIL || !CONFIG.SHARED_SECRET) {
      throw new Error("Server configuration missing.");
    }

    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("Empty request.");
    }

    const data = JSON.parse(e.postData.contents);

    // Server-side secret verification
    if (
      typeof data.secret !== "string" ||
      data.secret !== CONFIG.SHARED_SECRET
    ) {
      throw new Error("Unauthorized request.");
    }

    const fullName = String(
      data.fullName || data.name || ""
    ).replace(/[\r\n]+/g, " ").trim();

    const email = String(
      data.email || data.userEmail || ""
    ).trim();

    const category = String(
      data.categoryLabel || data.category || data.complaintCategory || ""
    ).trim();

    const subject = String(data.subject || "")
      .replace(/[\r\n]+/g, " ")
      .trim();

    const details = String(
      data.details || data.complaintDetails || ""
    ).trim();

    // Generate or receive reference ID
    const referenceId = String(
      data.referenceId || ("LH-" + Utilities.getUuid().replace(/-/g, "").substring(0, 8).toUpperCase())
    ).trim();

    const submittedAt = Utilities.formatDate(
      new Date(),
      "Asia/Kolkata",
      "dd MMM yyyy, hh:mm a"
    ) + " IST";

    // Input validation
    if (fullName.length > 100) {
      throw new Error("Full name is too long.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Invalid user email address.");
    }

    if (email.length > 254) {
      throw new Error("Email address too long.");
    }

    if (!category || category.length > 100) {
      throw new Error("Invalid complaint category.");
    }

    if (!subject || subject.length > 200) {
      throw new Error("Invalid complaint subject.");
    }

    if (details.length < 10 || details.length > 4000) {
      throw new Error("Complaint details must be 10-4000 characters.");
    }

    // Validate admin destination
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONFIG.ADMIN_EMAIL)) {
      throw new Error("Invalid admin email configuration.");
    }

    // 1. Save a copy (WITH fullName) to Google Sheet ONLY
    let sheetSaved = false;
    let sheetError = "";
    try {
      const sheetRes = saveToGoogleSheet({
        submittedAt: submittedAt,
        referenceId: referenceId,
        fullName: fullName || "Not Provided",
        email: email,
        category: category,
        subject: subject,
        details: details
      });
      sheetSaved = Boolean(sheetRes && sheetRes.saved);
    } catch (err) {
      sheetError = String(err.message || err);
    }

    // 2. Email payload intentionally EXCLUDES fullName (sent ONLY to Google Sheet)
    const complaint = {
      email,
      category,
      subject,
      details,
      referenceId,
      submittedAt
    };

    // Build both HTML templates
    const userHtml = buildUserEmail(complaint);
    const adminHtml = buildAdminEmail(complaint);

    // Plain text alternatives
    const userText = buildUserText(complaint);
    const adminText = buildAdminText(complaint);

    // Send separately so partial failures are reported accurately
    let userSent = false;
    let adminSent = false;
    let userError = "";
    let adminError = "";

    try {
      MailApp.sendEmail({
        to: email,
        subject: "LifeHub | Grievance Received (" + referenceId + ")",
        body: userText,
        htmlBody: userHtml,
        name: "LifeHub Support"
      });
      userSent = true;
    } catch (err) {
      userError = String(err.message || err);
    }

    try {
      MailApp.sendEmail({
        to: CONFIG.ADMIN_EMAIL,
        subject: "[LifeHub] New Grievance - " + referenceId,
        body: adminText,
        htmlBody: adminHtml,
        replyTo: email,
        name: "LifeHub Support"
      });
      adminSent = true;
    } catch (err) {
      adminError = String(err.message || err);
    }

    if (!userSent || !adminSent) {
      return jsonResponse({
        success: false,
        partialFailure: userSent || adminSent,
        message: "One or more emails could not be delivered.",
        referenceId: referenceId,
        userConfirmationSent: userSent,
        adminNotificationSent: adminSent,
        sheetSaved: sheetSaved,
        sheetError: sheetError,
        userError: userError,
        adminError: adminError,
        submittedAt: submittedAt
      });
    }

    return jsonResponse({
      success: true,
      message: "Emails sent and Google Sheet copy saved.",
      referenceId: referenceId,
      userConfirmationSent: userSent,
      adminNotificationSent: adminSent,
      sheetSaved: sheetSaved,
      sheetError: sheetError,
      submittedAt: submittedAt
    });

  } catch (error) {
    return jsonResponse({
      success: false,
      message: String(error.message || error)
    });
  }
}

/*********************************
 * HTML ESCAPING & LOGO
 *********************************/

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function(char) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char];
  });
}

function emailLogo() {
  return `
    <div style="margin-top:14px;">
      <span style="font-size:18px;font-weight:bold;color:${CONFIG.COLORS.navy};letter-spacing:1px;">
        Life<span style="color:${CONFIG.COLORS.blue};">Hub</span>
      </span>
    </div>
  `;
}

/*********************************
 * USER CONFIRMATION EMAIL
 *********************************/

function buildUserEmail(c) {
  const C = CONFIG.COLORS;
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
</head>
<body style="
  margin:0;
  padding:20px 10px;
  background:#E9EEF6;
  font-family:Arial,Helvetica,sans-serif;
  color:${C.text};
">
  <div style="
    max-width:600px;
    margin:0 auto;
    background:#FFFFFF;
    border-radius:16px;
    overflow:hidden;
    border:1px solid #E5ECF5;
  ">
    <!-- Header -->
    <div style="
      background:#EAF4FF;
      padding:28px 24px;
      text-align:center;
      border-bottom:3px solid ${C.cyan};
    ">
      <div style="
        color:${C.blue};
        font-size:12px;
        font-weight:bold;
        letter-spacing:2px;
      ">
        LIFEHUB SUPPORT CENTER
      </div>
      <h1 style="
        color:${C.navy};
        font-size:26px;
        margin:17px 0 8px;
      ">
        We're listening.
      </h1>
      <p style="
        color:#52627A;
        font-size:14px;
        line-height:1.7;
        margin:0;
      ">
        Your feedback matters to us.
      </p>
    </div>

    <!-- Main -->
    <div style="padding:28px 24px;">
      <div style="
        width:54px;
        height:54px;
        line-height:54px;
        text-align:center;
        background:#E8F8F0;
        border-radius:50%;
        font-size:27px;
        margin:0 auto 18px;
        color:#16A34A;
      ">
        &#10003;
      </div>

      <h2 style="
        font-size:22px;
        text-align:center;
        color:${C.navy};
        margin:0 0 12px;
      ">
        Complaint Received!
      </h2>

      <p style="
        color:${C.muted};
        font-size:14px;
        line-height:1.8;
        text-align:center;
        margin:0 0 25px;
      ">
        Thank you for contacting LifeHub.<br>
        Your grievance has been successfully submitted.<br>
        We appreciate you taking the time to help us improve.
      </p>

      <!-- Reference Card -->
      <div style="
        background:#EDF5FF;
        border:1px solid #D5E7FF;
        border-radius:13px;
        padding:20px;
        text-align:center;
        margin-bottom:24px;
      ">
        <div style="
          color:${C.blue};
          font-size:11px;
          font-weight:bold;
          letter-spacing:1px;
        ">
          YOUR REFERENCE NUMBER
        </div>
        <div style="
          color:${C.navy};
          font-size:25px;
          font-weight:bold;
          margin-top:12px;
          letter-spacing:1px;
        ">
          ${escapeHtml(c.referenceId)}
        </div>
        <p style="
          color:${C.muted};
          font-size:12px;
          line-height:1.6;
          margin-bottom:0;
        ">
          Please keep this number for future communication.
        </p>
      </div>

      <!-- Summary -->
      <h3 style="
        color:${C.navy};
        font-size:16px;
        margin-bottom:13px;
      ">
        Submission Summary
      </h3>

      <table style="
        width:100%;
        border-collapse:collapse;
        font-size:13px;
      ">
        <tr>
          <td style="padding:12px 5px;border-bottom:1px solid #EDF0F5;color:${C.muted};width:35%;">
            Category
          </td>
          <td style="padding:12px 5px;border-bottom:1px solid #EDF0F5;text-align:right;font-weight:bold;color:${C.text};">
            ${escapeHtml(c.category)}
          </td>
        </tr>
        <tr>
          <td style="padding:12px 5px;border-bottom:1px solid #EDF0F5;color:${C.muted};">
            Subject
          </td>
          <td style="padding:12px 5px;border-bottom:1px solid #EDF0F5;text-align:right;font-weight:bold;color:${C.text};">
            ${escapeHtml(c.subject)}
          </td>
        </tr>
        <tr>
          <td style="padding:12px 5px;color:${C.muted};">
            Submitted
          </td>
          <td style="padding:12px 5px;text-align:right;color:${C.text};">
            ${escapeHtml(c.submittedAt)}
          </td>
        </tr>
      </table>

      <div style="
        margin-top:25px;
        padding:17px;
        background:#F6F9FD;
        border-radius:10px;
        color:#52627A;
        font-size:13px;
        line-height:1.8;
      ">
        Your submission has been received. Our team will review your feedback.
        If a response is necessary, we will contact you using your submitted email address.
      </div>
    </div>

    <!-- Footer -->
    <div style="
      background:#F7FAFE;
      border-top:1px solid #E6EDF5;
      padding:22px 15px;
      text-align:center;
    ">
      <div style="
        color:${C.navy};
        font-size:14px;
        font-weight:bold;
      ">
        Thank you for being with LifeHub.
      </div>
      <p style="
        color:${C.muted};
        font-size:11px;
        line-height:1.7;
        margin:6px 0 0;
      ">
        Automated confirmation for Reference ID ${escapeHtml(c.referenceId)}. Please submit a new grievance in LifeHub if you need to add details.
      </p>
      ${emailLogo()}
    </div>
  </div>
</body>
</html>
  `;
}

/*********************************
 * ADMIN NOTIFICATION EMAIL
 *********************************/

function buildAdminEmail(c) {
  const C = CONFIG.COLORS;
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
</head>
<body style="
  margin:0;
  padding:20px 10px;
  background:#E9EEF6;
  font-family:Arial,Helvetica,sans-serif;
  color:${C.text};
">
  <div style="
    max-width:650px;
    margin:0 auto;
    background:#FFFFFF;
    border-radius:16px;
    overflow:hidden;
    border:1px solid #DFE6F0;
  ">
    <!-- Dark Header -->
    <div style="
      background:${C.navy};
      padding:30px 25px;
      border-bottom:4px solid ${C.blue};
    ">
      <div style="
        color:${C.cyan};
        font-size:11px;
        font-weight:bold;
        letter-spacing:2px;
      ">
        LIFEHUB ADMIN NOTIFICATION
      </div>
      <h1 style="
        color:#FFFFFF;
        font-size:25px;
        margin:16px 0 8px;
      ">
        New Grievance Received
      </h1>
      <p style="
        color:#C6D8F1;
        font-size:13px;
        margin:0;
        line-height:1.7;
      ">
        A new complaint has been submitted through LifeHub.
      </p>
    </div>

    <div style="padding:26px 24px;">
      <!-- Status Badge -->
      <div style="
        display:inline-block;
        padding:8px 13px;
        background:#E8F3FF;
        color:${C.blue};
        border-radius:20px;
        font-size:11px;
        font-weight:bold;
        letter-spacing:1px;
      ">
        NEW SUBMISSION
      </div>

      <!-- Reference -->
      <div style="
        margin:22px 0;
        padding:19px;
        border-radius:12px;
        background:#EDF5FF;
        border:1px solid #D4E7FF;
      ">
        <div style="
          color:${C.blue};
          font-size:11px;
          font-weight:bold;
          letter-spacing:1px;
        ">
          COMPLAINT REFERENCE ID
        </div>
        <div style="
          color:${C.navy};
          font-size:24px;
          font-weight:bold;
          margin-top:10px;
        ">
          ${escapeHtml(c.referenceId)}
        </div>
      </div>

      <!-- Details -->
      <h2 style="
        font-size:17px;
        color:${C.navy};
        margin-bottom:15px;
      ">
        Complaint Information
      </h2>

      <table style="
        width:100%;
        border-collapse:collapse;
        font-size:13px;
      ">
        <tr>
          <td style="padding:13px 7px;border-bottom:1px solid #E9EDF3;color:${C.muted};width:30%;">
            User Email
          </td>
          <td style="padding:13px 7px;border-bottom:1px solid #E9EDF3;text-align:right;font-weight:bold;color:${C.navy};overflow-wrap:anywhere;">
            ${escapeHtml(c.email)}
          </td>
        </tr>
        <tr>
          <td style="padding:13px 7px;border-bottom:1px solid #E9EDF3;color:${C.muted};">
            Category
          </td>
          <td style="padding:13px 7px;border-bottom:1px solid #E9EDF3;text-align:right;color:${C.text};">
            ${escapeHtml(c.category)}
          </td>
        </tr>
        <tr>
          <td style="padding:13px 7px;border-bottom:1px solid #E9EDF3;color:${C.muted};">
            Subject
          </td>
          <td style="padding:13px 7px;border-bottom:1px solid #E9EDF3;text-align:right;color:${C.text};">
            ${escapeHtml(c.subject)}
          </td>
        </tr>
        <tr>
          <td style="padding:13px 7px;color:${C.muted};">
            Submitted
          </td>
          <td style="padding:13px 7px;text-align:right;color:${C.text};">
            ${escapeHtml(c.submittedAt)}
          </td>
        </tr>
      </table>

      <!-- Full Description -->
      <h2 style="
        font-size:17px;
        color:${C.navy};
        margin:28px 0 14px;
      ">
        Full Complaint Description
      </h2>

      <div style="
        padding:19px;
        background:#F4F7FC;
        border:1px solid #E0E7F0;
        border-radius:12px;
        font-size:14px;
        line-height:1.9;
        color:#344258;
        white-space:pre-wrap;
        overflow-wrap:anywhere;
      ">${escapeHtml(c.details)}</div>

      <!-- Reply Button -->
      <div style="text-align:center;margin:28px 0 10px;">
        <a
          href="mailto:${encodeURIComponent(c.email)}?subject=Re:%20[LifeHub]%20${encodeURIComponent(c.referenceId)}%20${encodeURIComponent(c.subject)}"
          style="
            display:inline-block;
            background:${C.blue};
            color:#FFFFFF;
            padding:14px 24px;
            border-radius:9px;
            font-size:14px;
            font-weight:bold;
            text-decoration:none;
          "
        >
          Reply to User &rarr;
        </a>
      </div>

      <p style="
        text-align:center;
        font-size:11px;
        color:${C.muted};
        line-height:1.6;
        margin:0;
      ">
        Clicking the button will open your email application.
      </p>
    </div>

    <!-- Admin Footer -->
    <div style="
      background:${C.navy};
      padding:24px 15px;
      text-align:center;
    ">
      <div style="
        color:#FFFFFF;
        font-size:14px;
        font-weight:bold;
      ">
        LifeHub Support Administration
      </div>
      <p style="
        color:#B8CBE5;
        font-size:11px;
        line-height:1.7;
        margin:6px 0 0;
      ">
        This is an automated grievance notification sent to the admin recipient.
      </p>
      ${emailLogo()}
    </div>
  </div>
</body>
</html>
  `;
}

/*********************************
 * PLAIN TEXT FALLBACKS
 *********************************/

function buildUserText(c) {
  return `
LifeHub - Grievance Confirmation

Your complaint has been received successfully.

Reference ID: ${c.referenceId}

Category: ${c.category}
Subject: ${c.subject}
Submitted: ${c.submittedAt}

Thank you for contacting LifeHub.

LifeHub Support Team
  `.trim();
}

function buildAdminText(c) {
  return `
LIFEHUB - NEW GRIEVANCE

Reference ID: ${c.referenceId}

User Email: ${c.email}
Category: ${c.category}
Subject: ${c.subject}
Submitted: ${c.submittedAt}

FULL COMPLAINT:

${c.details}

Reply to User: ${c.email}

LifeHub Support Administration
  `.trim();
}

/*********************************
 * JSON RESPONSE
 *********************************/

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
