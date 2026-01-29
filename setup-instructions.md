
# Google Sheets Setup Instructions (Optimized)

Follow these steps to enable the Google Sheets backend with full UMS support and high-performance data retrieval.

## 1. Prepare the Spreadsheet
1. Create a new Google Sheet.
2. Rename/Create the following tabs (exact names):
   - **Users**: Headers: `Email`, `Password`, `Verified`, `Name`, `Apps`, `Roles`, `School`
   - **Stories**: Headers: `ID`, `Title`, `Description`, `BA_Email`, `QA_Email`, `School`, `Status`, `Expected_Req_Signoff`, `Expected_UAT_Signoff`, `Created_At`, `Updated_At`, `Req_Signoffs`, `Uat_Signoffs`
   - **Comments**: Headers: `ID`, `Story_Id`, `User_Email`, `Text`, `Timestamp`
   - **History**: Headers: `ID`, `Story_Id`, `User_Email`, `Action`, `Details`, `Timestamp`
   - **Tickets**: Headers: `ID`, `Story_Id`, `User_Email`, `Subject`, `Description`, `Status`, `Campus`, `Timestamp`
   - **TicketResponses**: Headers: `ID`, `Ticket_Id`, `User_Email`, `Text`, `Timestamp`
   - **Issues**: Headers: `ID`, `User_Email`, `Description`, `Screenshot_Base64`, `Timestamp`, `Status`

## 2. HOW TO CREATE THE FIRST SUPER ADMIN
1. Open your **Users** tab in the Google Sheet.
2. Find the row with your email address.
3. In the **Roles** column (6th column), type exactly: `Admin`
4. Ensure the **Verified** column (3rd column) is set to: `true`

## 3. Deploy Google Apps Script (Turbo Version)
1. In your Google Sheet, go to **Extensions** > **Apps Script**.
2. Replace the existing code with the version below. This version uses a unified data read strategy to reduce latency.
3. Click **Deploy** > **New Deployment**. Select type **Web App**.
4. Set "Execute as" to **Me** and "Who has access" to **Anyone**.
5. Copy the generated **Web App URL** and paste it into `services/googleSheets.ts`.

```javascript
const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();

function doPost(e) {
  let response = { success: false, message: 'Invalid Request', data: {} };
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    const payload = data.payload;
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (action === 'register') {
      const sheet = ss.getSheetByName('Users');
      const email = payload.email.toLowerCase().trim();
      const existing = findUser(sheet, email);
      if (!existing) {
        sheet.appendRow([email, obfuscate('indira'), 'false', '', 'calculator,content-checker,work-timer,ums-signoff', 'Viewer', 'None']);
      }
      sendVerificationEmail(email, payload.appUrl);
      response.success = true;
      response.message = "Verification link sent to " + email;
    } 
    else if (action === 'verify') {
      const sheet = ss.getSheetByName('Users');
      const row = findUserRow(sheet, payload.email.toLowerCase().trim());
      if (row > 0) {
        sheet.getRange(row, 3).setValue('true'); 
        response.success = true;
        response.message = 'Account activated successfully.';
      } else { response.message = 'User record not found.'; }
    }
    else if (action === 'login') {
      const user = findUser(ss.getSheetByName('Users'), payload.email.toLowerCase().trim());
      if (user && user.password === obfuscate(payload.password)) {
        if (user.verified === 'true' || user.verified === true) {
          response.success = true;
          response.data = { name: user.name, selectedApps: user.apps };
        } else { response.message = 'Account not verified.'; }
      } else { response.message = 'Invalid email or password.'; }
    }
    else if (action === 'getUMSData') {
      response.success = true;
      const allUsers = getSheetData(ss, 'Users');
      response.data = {
        stories: getSheetData(ss, 'Stories'),
        comments: getSheetData(ss, 'Comments'),
        history: getSheetData(ss, 'History'),
        users: allUsers.map(u => ({ email: u.email, name: u.name, roles: u.roles, school: u.school }))
      };
    } 
    else if (action === 'createStory') {
      const sheet = ss.getSheetByName('Stories');
      const id = "ST-" + Utilities.getUuid().substring(0, 8).toUpperCase();
      const now = new Date().toISOString();
      sheet.appendRow([id, payload.story.title, payload.story.description, payload.userEmail, '', payload.story.schools.join(','), 'Draft', '', '', now, now, '{}', '{}']);
      logHistory(ss, id, payload.userEmail, "Created Requirement", "New story registered");
      response.success = true;
    }
    else if (action === 'updateStoryStatus') {
      const sheet = ss.getSheetByName('Stories');
      const row = findStoryRow(sheet, payload.storyId);
      if (row > 0) {
        if (payload.status) sheet.getRange(row, 7).setValue(payload.status);
        if (payload.reqSignoffs) sheet.getRange(row, 12).setValue(payload.reqSignoffs);
        if (payload.uatSignoffs) sheet.getRange(row, 13).setValue(payload.uatSignoffs);
        sheet.getRange(row, 11).setValue(new Date().toISOString());
        logHistory(ss, payload.storyId, payload.userEmail, "Status Transition", payload.details);
        response.success = true;
      } else { response.message = "Story not found."; }
    }
    else if (action === 'addComment') {
      const sheet = ss.getSheetByName('Comments');
      const id = "CM-" + Utilities.getUuid().substring(0, 8).toUpperCase();
      sheet.appendRow([id, payload.storyId, payload.userEmail, payload.text, new Date().toISOString()]);
      response.success = true;
    }
    else if (action === 'submitIssue') {
      const sheet = ss.getSheetByName('Issues');
      if (!sheet) { response.message = "Issues sheet not found. Create a sheet named 'Issues'."; }
      else {
        const id = "ISS-" + Utilities.getUuid().substring(0, 8).toUpperCase();
        sheet.appendRow([id, payload.userEmail, payload.description, payload.screenshot || '', new Date().toISOString(), 'New']);
        response.success = true;
      }
    }
    else if (action === 'getIssues') {
      response.success = true;
      response.data = getSheetData(ss, 'Issues');
    }
    else if (action === 'respondToIssue') {
      const sheet = ss.getSheetByName('Issues');
      const data = sheet.getDataRange().getValues();
      let rowIdx = -1;
      let targetUser = '';
      for (let i = 1; i < data.length; i++) {
        if (data[i][0] === payload.issueId) {
          rowIdx = i + 1;
          targetUser = data[i][1];
          break;
        }
      }
      if (rowIdx > 0) {
        sheet.getRange(rowIdx, 6).setValue('Resolved');
        try {
          MailApp.sendEmail({
            to: targetUser,
            subject: 'IUConnect Support: Issue ' + payload.issueId + ' Resolved',
            htmlBody: '<p>Hello,</p><p>An administrator has responded to your report:</p><p style="background:#f4f4f4;padding:15px;border-radius:10px;">' + payload.responseText + '</p><p>Regards,<br>IUConnect System Admin</p>'
          });
        } catch(e) {}
        response.success = true;
      } else { response.message = "Issue not found."; }
    }
    else if (action === 'adminUpdateUser') {
      const sheet = ss.getSheetByName('Users');
      const row = findUserRow(sheet, payload.targetEmail.toLowerCase().trim());
      if (row > 0) {
        sheet.getRange(row, 6).setValue(payload.roles);
        sheet.getRange(row, 7).setValue(payload.school);
        response.success = true;
      } else { response.message = "User not found."; }
    }
  } catch (err) { response.message = err.toString(); }
  return ContentService.createTextOutput(JSON.stringify(response)).setMimeType(ContentService.MimeType.JSON);
}

function getSheetData(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) return [];
  const range = sheet.getDataRange();
  if (range.getNumRows() < 2) return [];
  const data = range.getValues();
  const headers = data.shift().map(h => h.toString().toLowerCase().replace(/_([a-z])/g, g => g[1].toUpperCase()).replace(/ ([a-z])/g, g => g[1].toUpperCase()));
  return data.map(row => {
    let obj = {};
    row.forEach((cell, i) => {
      let key = headers[i];
      // Fixed mapping for screenshots: Screenshot_Base64 becomes screenshotBase64 in headers
      if (key === 'userEmail') key = 'userEmail';
      if (key === 'storyId') key = 'storyId';
      if (key === 'screenshotBase64' || key === 'screenshot_base64') key = 'screenshot';
      obj[key] = cell;
    });
    return obj;
  });
}

function findUser(sheet, email) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0].toString().toLowerCase() === email.toLowerCase()) {
      return { email: data[i][0], password: data[i][1], verified: data[i][2], name: data[i][3], apps: data[i][4], roles: data[i][5], school: data[i][6] };
    }
  }
  return null;
}

function findUserRow(sheet, email) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0].toString().toLowerCase() === email.toLowerCase()) return i + 1;
  }
  return -1;
}

function findStoryRow(sheet, id) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0].toString() === id) return i + 1;
  }
  return -1;
}

function logHistory(ss, storyId, userEmail, action, details) {
  ss.getSheetByName('History').appendRow(["H-" + Utilities.getUuid().substring(0, 8), storyId, userEmail, action, details, new Date().toISOString()]);
}

function obfuscate(str) { return Utilities.base64Encode(str).split('').reverse().join(''); }

function sendVerificationEmail(email, appUrl) {
  const link = appUrl + "?action=verify&email=" + encodeURIComponent(email);
  try { 
    MailApp.sendEmail({
      to: email,
      subject: 'EduConnect | Identity Verification',
      htmlBody: 'Verify account link: <a href="' + link + '">Verify My Account</a>'
    }); 
  } catch(e) {}
}
```
