/**
 * JCHATT - GOOGLE SHEETS UNLIMITED WORLDWIDE DATABASE (APPS SCRIPT)
 * =================================================================
 * Instructions to Deploy:
 * 1. Open Google Sheets (https://sheets.new)
 * 2. Name your sheet "JChatt Database"
 * 3. In the menu, go to: Extensions > Apps Script
 * 4. Paste this ENTIRE file into Code.gs (replacing everything)
 * 5. Click "Deploy" > "New deployment"
 * 6. Select type: "Web app"
 * 7. Set:
 *    - Description: "JChatt Worldwide Realtime DB"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone" (allows JChatt clients & servers to sync)
 * 8. Click "Deploy" and copy your Web App URL (e.g. https://script.google.com/macros/s/AKfycb.../exec)
 * 9. Paste that URL into JChatt Settings > Google Sheets Database Sync,
 *    or set GOOGLE_SHEETS_DB_URL in signaling_server.cjs environment.
 */

const SHEET_NAMES = {
  USERS: 'Users',
  MESSAGES: 'Messages',
  CHATS: 'Chats',
  STATUSES: 'Statuses',
  CALLS: 'Calls'
};

const SCHEMAS = {
  [SHEET_NAMES.USERS]: ['id', 'handle', 'display_name', 'password_hash', 'public_key', 'created_at', 'avatar_index', 'status_text'],
  [SHEET_NAMES.MESSAGES]: ['id', 'chat_id', 'sender_handle', 'recipient_handle', 'ciphertext', 'type', 'timestamp', 'ephemeral_sec', 'burn_after_reading', 'reply_to_id'],
  [SHEET_NAMES.CHATS]: ['chat_id', 'user_a', 'user_b', 'created_at', 'last_message_at', 'unread_count'],
  [SHEET_NAMES.STATUSES]: ['id', 'user_handle', 'text', 'media_url', 'expires_at', 'created_at'],
  [SHEET_NAMES.CALLS]: ['id', 'caller', 'callee', 'call_type', 'duration_sec', 'started_at', 'status']
};

function ensureSheetsInitialized(ss) {
  Object.keys(SCHEMAS).forEach(name => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      const headers = SCHEMAS[name];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#0a2230').setFontColor('#82d82f');
      sheet.setFrozenRows(1);
    }
  });
}

function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureSheetsInitialized(ss);
    
    const params = e ? e.parameter : {};
    const action = params.action || 'ping';

    if (action === 'ping') {
      return jsonResponse({ status: 'ok', service: 'JChatt Google Sheets DB', timestamp: new Date().toISOString() });
    }

    if (action === 'get_users') {
      const users = getSheetObjects(ss, SHEET_NAMES.USERS);
      // Strip password hash for security
      const safeUsers = users.map(u => ({
        id: u.id,
        handle: u.handle,
        display_name: u.display_name,
        public_key: u.public_key,
        created_at: u.created_at,
        avatar_index: u.avatar_index,
        status_text: u.status_text
      }));
      return jsonResponse({ status: 'success', count: safeUsers.length, users: safeUsers });
    }

    if (action === 'get_messages') {
      const chatId = params.chat_id;
      const allMsgs = getSheetObjects(ss, SHEET_NAMES.MESSAGES);
      const filtered = chatId ? allMsgs.filter(m => String(m.chat_id) === String(chatId)) : allMsgs;
      return jsonResponse({ status: 'success', count: filtered.length, messages: filtered });
    }

    if (action === 'get_chats') {
      const handle = params.user_handle;
      const allChats = getSheetObjects(ss, SHEET_NAMES.CHATS);
      const userChats = handle ? allChats.filter(c => c.user_a === handle || c.user_b === handle) : allChats;
      return jsonResponse({ status: 'success', count: userChats.length, chats: userChats });
    }

    if (action === 'get_statuses') {
      const statuses = getSheetObjects(ss, SHEET_NAMES.STATUSES);
      const now = new Date().toISOString();
      const active = statuses.filter(s => !s.expires_at || s.expires_at > now);
      return jsonResponse({ status: 'success', count: active.length, statuses: active });
    }

    return jsonResponse({ status: 'error', message: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({ status: 'error', message: err.toString() });
  }
}

function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureSheetsInitialized(ss);

    let data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (ex) {
        data = e.parameter || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    const action = data.action;

    if (action === 'save_user') {
      const user = data.user;
      if (!user || !user.handle) return jsonResponse({ status: 'error', message: 'Missing user handle' });
      
      const sheet = ss.getSheetByName(SHEET_NAMES.USERS);
      const rows = getSheetObjects(ss, SHEET_NAMES.USERS);
      const existingIdx = rows.findIndex(r => r.handle === user.handle);

      const rowValues = [
        user.id || 'u_' + Date.now(),
        user.handle,
        user.display_name || user.handle,
        user.password_hash || '',
        user.public_key || '',
        user.created_at || new Date().toISOString(),
        user.avatar_index || 0,
        user.status_text || 'Privacy is better than WhatsApp.'
      ];

      if (existingIdx >= 0) {
        // Update existing row (+2 because index 0 is row 2)
        sheet.getRange(existingIdx + 2, 1, 1, rowValues.length).setValues([rowValues]);
      } else {
        sheet.appendRow(rowValues);
      }
      return jsonResponse({ status: 'success', action: 'save_user', handle: user.handle });
    }

    if (action === 'save_message') {
      const msg = data.message;
      if (!msg || !msg.sender_handle) return jsonResponse({ status: 'error', message: 'Missing message details' });

      const sheet = ss.getSheetByName(SHEET_NAMES.MESSAGES);
      const rowValues = [
        msg.id || 'm_' + Date.now(),
        msg.chat_id || '',
        msg.sender_handle,
        msg.recipient_handle || '',
        msg.ciphertext || msg.text || '',
        msg.type || 'text',
        msg.timestamp || new Date().toISOString(),
        msg.ephemeral_sec || 0,
        msg.burn_after_reading ? 1 : 0,
        msg.reply_to_id || ''
      ];
      sheet.appendRow(rowValues);

      // Also ensure/update chat entry
      if (msg.chat_id && msg.recipient_handle) {
        updateOrInsertChat(ss, msg.chat_id, msg.sender_handle, msg.recipient_handle, msg.timestamp);
      }

      return jsonResponse({ status: 'success', action: 'save_message', id: rowValues[0] });
    }

    if (action === 'save_status') {
      const status = data.status;
      if (!status || !status.user_handle) return jsonResponse({ status: 'error', message: 'Missing status details' });
      const sheet = ss.getSheetByName(SHEET_NAMES.STATUSES);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      const rowValues = [
        status.id || 'st_' + Date.now(),
        status.user_handle,
        status.text || '',
        status.media_url || '',
        status.expires_at || expiresAt,
        status.created_at || new Date().toISOString()
      ];
      sheet.appendRow(rowValues);
      return jsonResponse({ status: 'success', action: 'save_status', id: rowValues[0] });
    }

    if (action === 'save_call') {
      const call = data.call;
      const sheet = ss.getSheetByName(SHEET_NAMES.CALLS);
      const rowValues = [
        call.id || 'c_' + Date.now(),
        call.caller,
        call.callee,
        call.call_type || 'voice',
        call.duration_sec || 0,
        call.started_at || new Date().toISOString(),
        call.status || 'ended'
      ];
      sheet.appendRow(rowValues);
      return jsonResponse({ status: 'success', action: 'save_call', id: rowValues[0] });
    }

    if (action === 'batch_sync') {
      // Sync multiple items at once (offline sync when reconnecting)
      let syncedCount = 0;
      if (data.messages && Array.isArray(data.messages)) {
        const msgSheet = ss.getSheetByName(SHEET_NAMES.MESSAGES);
        data.messages.forEach(msg => {
          msgSheet.appendRow([
            msg.id || 'm_' + Date.now(),
            msg.chat_id || '',
            msg.sender_handle,
            msg.recipient_handle || '',
            msg.ciphertext || msg.text || '',
            msg.type || 'text',
            msg.timestamp || new Date().toISOString(),
            msg.ephemeral_sec || 0,
            msg.burn_after_reading ? 1 : 0,
            msg.reply_to_id || ''
          ]);
          syncedCount++;
        });
      }
      return jsonResponse({ status: 'success', action: 'batch_sync', synced: syncedCount });
    }

    return jsonResponse({ status: 'error', message: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({ status: 'error', message: err.toString() });
  }
}

function updateOrInsertChat(ss, chatId, userA, userB, timestamp) {
  const sheet = ss.getSheetByName(SHEET_NAMES.CHATS);
  const chats = getSheetObjects(ss, SHEET_NAMES.CHATS);
  const idx = chats.findIndex(c => String(c.chat_id) === String(chatId));
  const ts = timestamp || new Date().toISOString();

  if (idx >= 0) {
    sheet.getRange(idx + 2, 5).setValue(ts);
  } else {
    sheet.appendRow([chatId, userA, userB, ts, ts, 0]);
  }
}

function getSheetObjects(ss, sheetName) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  const rows = [];
  for (let i = 1; i < data.length; i++) {
    const row = {};
    for (let j = 0; j < headers.length; j++) {
      row[headers[j]] = data[i][j];
    }
    rows.push(row);
  }
  return rows;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
