/* The publish step's side of the Google Sheet (see SHEET-SETUP.md). */
import { HEADERS, parseCsv, rowsFromTabs } from '../admin/sheet-format.mjs';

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
