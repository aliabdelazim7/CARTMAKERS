// Where a visit came from, kept for this browser tab only, so a request can say which ad or site brought it.
const KEY = 'cm_source';
const CLICK_IDS = [
  ['gclid', 'إعلان جوجل'],
  ['ttclid', 'إعلان تيك توك'],
  // Facebook and Instagram add fbclid to ordinary links as well as ads.
  ['fbclid', 'لينك أو إعلان على فيسبوك أو إنستجرام'],
];

// Returns a short label, or '' when neither the link nor the referrer says anything.
export function describeSource(search, referrer, host) {
  const query = new URLSearchParams(search);
  const tag = (name) => (query.get(name) || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const click = CLICK_IDS.find(([id]) => query.has(id));
  const tags = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(tag).filter(Boolean);
  if (tags.length) return tags.join(' / ');
  if (click) return click[1];
  try {
    const from = new URL(referrer).hostname.replace(/^www\./, '');
    return from === host.replace(/^www\./, '') ? '' : from;
  } catch {
    return '';
  }
}

// The first page of a visit knows the source; later pages only see our own site as the referrer.
export function rememberSource() {
  try {
    const found = describeSource(window.location.search, document.referrer, window.location.hostname);
    if (found && !sessionStorage.getItem(KEY)) sessionStorage.setItem(KEY, found);
  } catch { /* storage is blocked: the request is sent without a source */ }
}

export function visitSource() {
  try { return sessionStorage.getItem(KEY) || ''; } catch { return ''; }
}
