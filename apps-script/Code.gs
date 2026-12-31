/* WingMaker website editor: sign-in and saving (Google Apps Script).
   Make it a STANDALONE project at script.google.com, not one attached to the Sheet,
   so people who can open the Sheet cannot read these settings. Steps: SHEET-SETUP.md.

   Script properties (Project Settings):
     SHEET_ID      the long ID in the Sheet's address
     ADMIN_USER      the username for the editor
     ADMIN_PASSWORD  its password: type it only here, never into the website's code
     RECOVERY_EMAIL  where "Forgot password?" sends the one-time code
     GITHUB_TOKEN  optional: lets "Save" publish the website straight away */
var TABS = ['Settings', 'Contact', 'Schedule', 'Team', 'Airlines'];
var PUBLISH_URL = 'https://api.github.com/repos/pwintsan4238/wingmakeracademy/actions/workflows/publish.yml/dispatches';
var SESSION_SECONDS = 21600; // 6 hours, the longest the cache keeps a value

function prop(name) { return PropertiesService.getScriptProperties().getProperty(name) || ''; }
function doPost(e) {
  var result;
  try {
    var req = JSON.parse(e.postData.contents);
    if (req.action === 'signin') result = signIn(req.username, req.password);
    else if (req.action === 'forgot') result = forgot();
    else if (req.action === 'reset') result = reset(req.code, req.password);
    else {
      var user = who(req.session);
      if (req.action === 'load') result = load();
      else if (req.action === 'save') result = save(req.tabs, req.revs);
      else if (req.action === 'publish') result = publish();
      else if (req.action === 'signout') { CacheService.getScriptCache().remove('s_' + req.session); result = {}; }
      else if (req.action === 'me') result = { user: user };
      else throw new Error('Unknown request.');
    }
  } catch (err) {
    result = { error: String(err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

// a fingerprint of the login, so changing the username or password ends every session
function loginMark() { return rev([prop('ADMIN_USER'), prop('ADMIN_PASSWORD')]); }

// five wrong tries lock sign-in for 15 minutes, to stop password guessing
function signIn(username, password) {
  var cache = CacheService.getScriptCache();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var fails = Number(cache.get('fails') || 0);
    if (fails >= 5) throw new Error('Too many wrong tries. Wait 15 minutes, then try again.');
    var user = prop('ADMIN_USER'), pass = prop('ADMIN_PASSWORD');
    if (!user || !pass) throw new Error('The editor login has not been set up yet.');
    if (String(username || '').toLowerCase() !== user.toLowerCase() || String(password || '') !== pass) {
      cache.put('fails', String(fails + 1), 900);
      throw new Error('Wrong username or password.');
    }
    cache.remove('fails');
    var session = Utilities.getUuid() + Utilities.getUuid();
    cache.put('s_' + session, loginMark(), SESSION_SECONDS);
    return { user: user, session: session };
  } finally {
    lock.releaseLock();
  }
}

function locked(work) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return work(CacheService.getScriptCache()); } finally { lock.releaseLock(); }
}

// emails a one-time code to the recovery address only; at most one every 2 minutes
function forgot() {
  return locked(function (cache) {
    var to = prop('RECOVERY_EMAIL');
    if (!to) throw new Error('Password reset has not been set up yet.');
    if (cache.get('codeSent')) throw new Error('A code was just sent. Check your email, or try again in 2 minutes.');
    var code = Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase();
    MailApp.sendEmail(to, 'WingMaker website editor: password reset code',
      'Your one-time code is ' + code + '\n\nIt works for 15 minutes. If you did not ask for it, ignore this email; your password has not changed.');
    cache.put('code', code, 900);
    cache.put('codeSent', '1', 120);
    cache.remove('codeFails');
    return {};
  });
}

// the code is thrown away after use or after five wrong tries
function reset(code, password) {
  return locked(function (cache) {
    var expected = cache.get('code');
    var fails = Number(cache.get('codeFails') || 0);
    if (!expected) throw new Error('That code has expired. Ask for a new one.');
    if (String(code || '').trim().toUpperCase() !== expected) {
      if (fails >= 4) { cache.remove('code'); throw new Error('Too many wrong codes. Ask for a new one.'); }
      cache.put('codeFails', String(fails + 1), 900);
      throw new Error('That code is not right.');
    }
    if (String(password || '').length < 10) throw new Error('Use at least 10 characters for the new password.');
    PropertiesService.getScriptProperties().setProperty('ADMIN_PASSWORD', String(password));
    cache.remove('code');
    cache.remove('fails');
    return { user: prop('ADMIN_USER') };
  });
}

// every other request needs a session
function who(session) {
  var mark = session && CacheService.getScriptCache().get('s_' + session);
  if (!mark || !prop('ADMIN_PASSWORD') || mark !== loginMark()) throw new Error('Please sign in again.');
  return prop('ADMIN_USER');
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
