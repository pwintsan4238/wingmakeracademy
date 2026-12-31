/* Website content from a Google Sheet (see SHEET-SETUP.md).
   The publish step reads one tab per section and turns it into the same rows the
   rest of the build already understands: [{ key, value, updated_at }].
   toTabs() is the reverse, used to fill a new Sheet with the built-in content. */

const BI = (name) => [`${name}_en`, `${name}_km`];
const SETTINGS = ['intake_date', ...BI('intake_days'), ...BI('intake_time'), ...BI('intake_duration'),
  'offline_program', 'online_program', 'offline_form', 'online_form'];
const CONTACT = ['phone', 'email', 'address', 'mapUrl', 'telegram', 'messenger', 'facebook', 'instagram', 'tiktok'];

export const HEADERS = {
  Settings: ['setting', 'value'],
  Contact: ['setting', 'value'],
  Schedule: [...BI('day'), ...BI('time'), ...BI('tag')],
  Team: ['name', 'tabName', 'short', 'photo', 'photoFit', 'avatarFocus', ...BI('tab'), ...BI('role'), ...BI('chips'),
    ...BI('bio'), ...BI('creds'), ...BI('spec'), 'badgeNum', ...BI('badgeLabel')],
  Airlines: ['name', 'code', 'region', 'status', 'base', 'note', 'role', 'url', 'urlLabel', 'checked', 'dates', 'reqs'],
};

/* ---------------- content → tabs ---------------- */
const pair = (o, name, v) => { o[`${name}_en`] = (v && v.en) || ''; o[`${name}_km`] = (v && v.km) || ''; };
// a list of { en, km } → two cells, one item per line
const lines = (o, name, items) => {
  o[`${name}_en`] = (items || []).map((t) => t.en || '').join('\n');
  o[`${name}_km`] = (items || []).map((t) => t.km || '').join('\n');
};
const table = (tab, objects) => [HEADERS[tab], ...objects.map((o) => HEADERS[tab].map((h) => String(o[h] ?? '')))];

export const toTabs = (D) => {
  const s = D.settings;
  const settings = {
    intake_date: s.intake.date, offline_program: s.programs.offline, online_program: s.programs.online,
    offline_form: s.enrollForms.offline, online_form: s.enrollForms.online,
  };
  pair(settings, 'intake_days', s.intake.days);
  pair(settings, 'intake_time', s.intake.time);
  pair(settings, 'intake_duration', s.intake.duration);
  return {
    Settings: table('Settings', SETTINGS.map((k) => ({ setting: k, value: settings[k] }))),
    Contact: table('Contact', CONTACT.map((k) => ({ setting: k, value: D.contact[k] }))),
    Schedule: table('Schedule', D.schedule.map((r) => {
      const o = {}; pair(o, 'day', r.day); pair(o, 'time', r.time); pair(o, 'tag', r.tag); return o;
    })),
    Team: table('Team', D.team.map((m) => {
      const o = { ...m };
      ['tab', 'role', 'bio', 'spec', 'badgeLabel'].forEach((k) => pair(o, k, m[k]));
      lines(o, 'chips', m.chips); lines(o, 'creds', m.creds);
      return o;
    })),
    Airlines: table('Airlines', D.airlines.map((a) => ({
      ...a,
      dates: (a.dates || []).map((d) => [d.date, d.city, d.country, d.note].join(' | ')).join('\n'),
      reqs: (a.reqs || []).map((r) => (Array.isArray(r) ? r : [r.icon, r.title, r.detail]).join(' | ')).join('\n'),
    }))),
  };
};

/* ---------------- tabs → content ---------------- */
export const parseCsv = (text) => {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i += 1; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
};

// rows of cells → objects keyed by the header row; a missing column stops the publish
const objects = (tab, rows) => {
  const head = (rows[0] || []).map((h) => h.trim());
  const missing = HEADERS[tab].filter((h) => !head.includes(h));
  if (missing.length) throw new Error(`Sheet tab "${tab}": missing column(s) ${missing.join(', ')}`);
  return rows.slice(1)
    .map((r) => Object.fromEntries(head.map((h, i) => [h, String(r[i] ?? '').replace(/\r/g, '').replace(/^[ \t]+|[ \t]+$/g, '')])))
    .filter((o) => Object.values(o).some(Boolean));
};
const bi = (o, name) => ({ en: o[`${name}_en`] || '', km: o[`${name}_km`] || '' });
const split = (v) => String(v || '').split('\n');
const biList = (o, name) => {
  const en = split(o[`${name}_en`]), km = split(o[`${name}_km`]);
  return Array.from({ length: Math.max(en.length, km.length) }, (_, i) => ({ en: (en[i] || '').trim(), km: (km[i] || '').trim() }))
    .filter((t) => t.en || t.km);
};
const parts = (v) => split(v).filter((l) => l.trim()).map((l) => l.split('|').map((p) => p.trim()));
const checkDate = (v, where) => {
  if (v && !(/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)))) throw new Error(`Sheet ${where}: write the date as YYYY-MM-DD, not "${v}"`);
  return v;
};

const READ = {
  Settings: (list) => {
    const v = Object.fromEntries(list.map((o) => [o.setting, o.value]));
    return ['settings', {
      programs: { offline: v.offline_program, online: v.online_program },
      intake: { date: checkDate(v.intake_date || '', 'Settings intake_date'), days: bi(v, 'intake_days'), time: bi(v, 'intake_time'), duration: bi(v, 'intake_duration') },
      enrollForms: { offline: v.offline_form || '', online: v.online_form || '' },
    }];
  },
  Contact: (list) => ['contact', Object.fromEntries(list.map((o) => [o.setting, o.value]))],
  Schedule: (list) => ['schedule', list.map((o) => ({ day: bi(o, 'day'), time: bi(o, 'time'), tag: bi(o, 'tag') }))],
  Team: (list) => ['team', list.map((o) => ({
    ...o, tab: bi(o, 'tab'), role: bi(o, 'role'), bio: bi(o, 'bio'), spec: bi(o, 'spec'), badgeLabel: bi(o, 'badgeLabel'),
    chips: biList(o, 'chips'), creds: biList(o, 'creds'),
  }))],
  Airlines: (list) => ['airlines', list.map((o) => ({
    ...o,
    dates: parts(o.dates).map(([date, city, country, note]) => ({ date: checkDate(date, `Airlines "${o.name}"`), city, country, note })),
    reqs: parts(o.reqs).map(([icon, title, detail]) => ({ icon, title, detail })),
  }))],
};

export const rowsFromTabs = (tabs) => Object.keys(HEADERS).flatMap((tab) => {
  const list = objects(tab, tabs[tab] || []);
  // an empty tab keeps the built-in content instead of emptying that part of the website
  if (!list.length) return [];
  const [key, value] = READ[tab](list);
  return [{ key, value }];
});

export const loadSheet = async (id) => {
  const tabs = {};
  for (const tab of Object.keys(HEADERS)) {
    const res = await fetch(`https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/gviz/tq?tqx=out:csv&headers=1&sheet=${tab}`);
    // a failed request stops the build: the last good website stays online
    if (!res.ok || !/text\/csv/.test(res.headers.get('content-type') || '')) {
      throw new Error(`Sheet tab "${tab}": could not be read (HTTP ${res.status}). Is the Sheet shared as "Anyone with the link: Viewer"?`);
    }
    tabs[tab] = parseCsv(await res.text());
  }
  return rowsFromTabs(tabs);
};
