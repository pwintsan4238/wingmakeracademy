/* WingMaker website editor: sign-in and saving (Google Apps Script).
   Make it a STANDALONE project at script.google.com, not one attached to the Sheet,
   so people who can open the Sheet cannot read these settings. Steps: SHEET-SETUP.md.

   Script properties (Project Settings):
     SHEET_ID      the long ID in the Sheet's address
     CLIENT_ID     the Google sign-in client ID (ends .apps.googleusercontent.com)
     ADMINS        emails allowed to edit, separated by commas
     GITHUB_TOKEN  optional: lets "Save" publish the website straight away */
var TABS = ['Settings', 'Contact', 'Schedule', 'Team', 'Airlines'];
var PUBLISH_URL = 'https://api.github.com/repos/pwintsan4238/wingmakeracademy/actions/workflows/publish.yml/dispatches';
var SESSION_SECONDS = 21600; // 6 hours, the longest the cache keeps a value

function prop(name) { return PropertiesService.getScriptProperties().getProperty(name) || ''; }
function allowed(email) {
  return prop('ADMINS').toLowerCase().split(',').map(function (s) { return s.trim(); }).indexOf(String(email).toLowerCase()) >= 0 && !!email;
}

function doPost(e) {
  var result;
  try {
    var req = JSON.parse(e.postData.contents);
    if (req.action === 'signin') result = signIn(req.idToken);
    else {
      var email = who(req.session);
      if (req.action === 'load') result = load();
      else if (req.action === 'save') result = save(req.tabs, req.revs);
      else if (req.action === 'publish') result = publish();
      else if (req.action === 'signout') { CacheService.getScriptCache().remove('s_' + req.session); result = {}; }
      else if (req.action === 'me') result = { email: email };
      else throw new Error('Unknown request.');
    }
  } catch (err) {
    result = { error: String(err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

// Google checks the sign-in token; we check it was made for this website and for an approved person
function signIn(idToken) {
  var res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken || ''), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('Google sign-in failed. Please try again.');
  var t = JSON.parse(res.getContentText());
  if (!prop('CLIENT_ID') || t.aud !== prop('CLIENT_ID') || String(t.email_verified) !== 'true' || Number(t.exp) * 1000 < Date.now() ||
      (t.iss !== 'accounts.google.com' && t.iss !== 'https://accounts.google.com')) throw new Error('Google sign-in failed. Please try again.');
  if (!allowed(t.email)) throw new Error(t.email + ' is not on the list of website editors.');
  var session = Utilities.getUuid() + Utilities.getUuid();
  CacheService.getScriptCache().put('s_' + session, t.email, SESSION_SECONDS);
  return { email: t.email, session: session };
}

// every other request needs a session; removing someone from ADMINS stops them at once
function who(session) {
  var email = session && CacheService.getScriptCache().get('s_' + session);
  if (!email || !allowed(email)) throw new Error('Please sign in again.');
  return email;
}

function sheet(name) {
  var s = SpreadsheetApp.openById(prop('SHEET_ID')).getSheetByName(name);
  if (!s) throw new Error('The Sheet has no tab called ' + name + '.');
  return s;
}
function read(name) { return sheet(name).getDataRange().getDisplayValues(); }
// a fingerprint of a tab, to notice that someone else changed it
function rev(values) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(values), Utilities.Charset.UTF_8));
}

function load() {
  var tabs = {}, revs = {};
  TABS.forEach(function (name) { tabs[name] = read(name); revs[name] = rev(tabs[name]); });
  return { tabs: tabs, revs: revs };
}

function save(tabs, revs) {
  var names = Object.keys(tabs || {});
  if (!names.length) throw new Error('Nothing to save.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    // check every tab before writing any of them
    names.forEach(function (name) {
      var rows = tabs[name];
      if (TABS.indexOf(name) < 0 || !rows || !rows.length || !rows[0].length) throw new Error('Unknown or empty tab.');
      rows.forEach(function (row) {
        if (row.length !== rows[0].length) throw new Error('Rows of different lengths in ' + name + '.');
        row.forEach(function (cell) { if (typeof cell !== 'string' || cell.length > 45000) throw new Error('A box in ' + name + ' is too long.'); });
      });
      if (rev(read(name)) !== revs[name]) throw new Error('Someone else changed the "' + name + '" tab. Reload the page, then make your change again.');
    });
    var out = {};
    names.forEach(function (name) {
      var s = sheet(name), rows = tabs[name];
      // a leading apostrophe stops = and + from being read as a formula; it is not shown or returned
      var safe = rows.map(function (row) { return row.map(function (c) { return /^[=+']/.test(c) ? "'" + c : c; }); });
      s.clearContents();
      s.getRange(1, 1, safe.length, safe[0].length).setNumberFormat('@').setValues(safe);
      SpreadsheetApp.flush();
      out[name] = rev(read(name));
    });
    return { revs: out };
  } finally {
    lock.releaseLock();
  }
}

function publish() {
  var token = prop('GITHUB_TOKEN');
  if (!token) return { published: false };
  var res = UrlFetchApp.fetch(PUBLISH_URL, {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
    payload: JSON.stringify({ ref: 'main', inputs: { reason: 'saved in the editor' } }),
    muteHttpExceptions: true,
  });
  return { published: res.getResponseCode() === 204 || res.getResponseCode() === 200 };
}
