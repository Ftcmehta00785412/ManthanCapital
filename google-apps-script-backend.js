/**
 * MANTHAN CAPITAL PTE — FREE SERVERLESS APPS SCRIPT BACKEND
 * 
 * Free serverless webhook handler for Google Sheets & Gmail/Email notifications.
 * Automatically saves incoming form leads to categorized Google Sheet tabs
 * and sends instant email alerts to your investment committee.
 * 
 * SETUP INSTRUCTIONS (Takes < 2 minutes):
 * 1. Open a new Google Sheet at https://sheets.new (e.g. "Manthan Capital Inquiries & Pitches").
 * 2. Click "Extensions" > "Apps Script".
 * 3. Delete any default code in Code.gs, paste this entire file, and click Save (💾).
 * 4. Click "Deploy" > "New deployment".
 * 5. Select type: "Web app".
 * 6. Configuration:
 *    - Description: "Manthan Capital Webhook"
 *    - Execute as: "Me" (your Google account)
 *    - Who has access: "Anyone" (allows website forms to submit)
 * 7. Click "Deploy", authorize permissions, and copy the Web App URL (ends in /exec).
 * 8. Paste your URL into `SHEET_ENDPOINT_URL` in `assets/js/main.js`.
 */

// Target email address for notifications (default recipient)
const DEFAULT_NOTIFICATION_EMAIL = 'ventures@manthanworld.com';

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'online',
    service: 'Manthan Capital Form Handler',
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  // Wait up to 30 seconds for concurrent submissions
  lock.tryLock(30000);

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var params = e.parameter || {};
    var timestamp = new Date();
    
    // Determine submission category
    var formCategory = 'General Inquiry';
    var sheetName = 'General Inquiries';
    var recipientEmail = DEFAULT_NOTIFICATION_EMAIL;

    if (params.companyName || params.pitchDeckLink || params.fundingStage) {
      formCategory = 'Startup Pitch Application';
      sheetName = 'Startup Pitches';
      recipientEmail = 'ventures@manthanworld.com';
    } else if (params.fundingNeed || params.liquidNetWorth || params.accreditedInvestor) {
      formCategory = 'Personal Funding Request';
      sheetName = 'Personal Funding';
      recipientEmail = 'private@manthanworld.com';
    } else if (params.department_email) {
      recipientEmail = params.department_email;
    }

    // Optional override from dropdown
    if (params.department) {
      sheetName = 'Contact — ' + params.department;
    }

    // Get or create dedicated sheet tab
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    // If sheet is empty, write clean headers
    if (sheet.getLastRow() === 0) {
      var initialHeaders = ['Timestamp', 'Category', 'Full Name', 'Email', 'Phone', 'Company / Role', 'Details', 'Deck / Doc Link', 'IP Address', 'Status'];
      sheet.appendRow(initialHeaders);
      sheet.getRange(1, 1, 1, initialHeaders.length).setFontWeight('bold').setBackground('#0b1d33').setFontColor('#ffffff');
      sheet.setFrozenRows(1);
    }

    // Handle PDF upload if Base64 was sent
    var driveFileUrl = '';
    if (params.PDF_Base64 && params.PDF_Name) {
      try {
        var contentType = 'application/pdf';
        var base64Data = params.PDF_Base64.replace(/^data:application\/pdf;base64,/, '');
        var decoded = Utilities.base64Decode(base64Data);
        var blob = Utilities.newBlob(decoded, contentType, params.PDF_Name);
        
        // Find or create "Manthan Capital Pitch Decks" folder
        var folders = DriveApp.getFoldersByName('Manthan Capital Pitch Decks');
        var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('Manthan Capital Pitch Decks');
        var file = folder.createFile(blob);
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        driveFileUrl = file.getUrl();
      } catch (pdfErr) {
        driveFileUrl = 'PDF Error: ' + pdfErr.toString();
      }
    }

    // Prepare row data
    var applicantName = params.fullName || params.name || 'Anonymous';
    var email = params.workEmail || params.email || '—';
    var phone = params.phone || '—';
    var entity = params.companyName || params.jobTitle || params.entity || '—';
    var details = params.pitchSummary || params.useOfProceeds || params.message || '—';
    var deckOrDoc = driveFileUrl || params.pitchDeckLink || '—';
    var ip = params['IP Address'] || '—';

    sheet.appendRow([
      timestamp,
      formCategory,
      applicantName,
      email,
      phone,
      entity,
      details,
      deckOrDoc,
      ip,
      'New'
    ]);

    // Send instant email notification via free Gmail / MailApp
    try {
      var emailSubject = '🔔 [Manthan Capital] New ' + formCategory + ': ' + applicantName;
      if (params.companyName) {
        emailSubject += ' (' + params.companyName + ')';
      }

      var htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 620px; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden;">
          <div style="background: #0b1d33; padding: 20px; color: #ffffff;">
            <h2 style="margin: 0; color: #b8956a; font-size: 20px;">Manthan Capital PTE</h2>
            <p style="margin: 5px 0 0; color: #cbd5e1; font-size: 14px;">Incoming ${formCategory}</p>
          </div>
          <div style="padding: 24px; background: #ffffff;">
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 8px 0; color: #64748b; width: 140px;"><strong>Applicant Name:</strong></td><td style="color: #0f172a;">${applicantName}</td></tr>
              <tr><td style="padding: 8px 0; color: #64748b;"><strong>Email:</strong></td><td style="color: #0f172a;"><a href="mailto:${email}">${email}</a></td></tr>
              <tr><td style="padding: 8px 0; color: #64748b;"><strong>Phone:</strong></td><td style="color: #0f172a;">${phone}</td></tr>
              <tr><td style="padding: 8px 0; color: #64748b;"><strong>Company / Role:</strong></td><td style="color: #0f172a;">${entity}</td></tr>
              <tr><td style="padding: 8px 0; color: #64748b;"><strong>Deck / Document:</strong></td><td style="color: #0f172a;"><a href="${deckOrDoc}">${deckOrDoc}</a></td></tr>
              <tr><td style="padding: 8px 0; color: #64748b;"><strong>Submitted IP:</strong></td><td style="color: #0f172a;">${ip}</td></tr>
              <tr><td style="padding: 8px 0; color: #64748b; vertical-align: top;"><strong>Summary / Notes:</strong></td><td style="color: #0f172a; white-space: pre-wrap;">${details}</td></tr>
            </table>
            <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8;">
              Logged into active Google Sheet at ${timestamp.toUTCString()}.
            </div>
          </div>
        </div>
      `;

      MailApp.sendEmail({
        to: recipientEmail,
        subject: emailSubject,
        htmlBody: htmlBody
      });
    } catch (mailErr) {
      console.warn('Mail notification notice:', mailErr);
    }

    return ContentService.createTextOutput(JSON.stringify({
      result: 'success',
      row: sheet.getLastRow()
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      result: 'error',
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
