const heavenShop = new URL('https://www.cityheaven.net/hokkaido/A0108/A010801/ibrand/');
const castGrid = document.querySelector('#cast-grid');
const castMore = document.querySelector('#cast-more');
const castExamples = document.querySelector('#cast-photo-examples');
const castNote = document.querySelector('#cast-note');

const menuButton = document.querySelector('.menu-trigger');
const menu = document.querySelector('#site-menu');
const narrow = window.matchMedia('(max-width: 900px)');

function showMenu(open) {
  menu.hidden = narrow.matches && !open;
  menuButton.hidden = !narrow.matches;
  menuButton.setAttribute('aria-expanded', String(open));
}

showMenu(false);
narrow.addEventListener('change', () => showMenu(false));
menuButton.addEventListener('click', () => {
  showMenu(menu.hidden);
  if (!menu.hidden) menu.querySelector('a').focus({ preventScroll: true });
});
document.addEventListener('click', (event) => {
  if (narrow.matches && !menu.hidden && !menuButton.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && narrow.matches && !menu.hidden) {
    showMenu(false);
    menuButton.focus();
  }
});

// Heaven's dispatch listings roll over at 06:00 JST. The weekly notes are
// a dated manual check. On the day itself only Heaven supplies the schedule.
const upcoming = document.querySelector('.upcoming');
const dayLength = 24 * 60 * 60 * 1000;
const boundary = Date.parse('1970-01-01T06:00:00+09:00');
let currentDay;
let rolloverTimer;

function updateSchedule() {
  const now = Date.now();
  const dayStart = now - (now - boundary) % dayLength;
  if (currentDay !== undefined && currentDay !== dayStart) {
    for (const frame of document.querySelectorAll('#schedule iframe, .cast-heaven-frame iframe')) {
      frame.src = frame.src;
    }
  }
  currentDay = dayStart;
  for (const row of upcoming.querySelectorAll('li')) {
    const date = row.querySelector('time').dateTime;
    row.hidden = !(Date.parse(date + 'T06:00:00+09:00') > now);
  }
  upcoming.hidden = !upcoming.querySelector('li:not([hidden])');
  clearTimeout(rolloverTimer);
  rolloverTimer = setTimeout(updateSchedule, dayStart + dayLength - now);
}

updateSchedule();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateSchedule();
});

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function verifiedHeavenLink(value) {
  if (typeof value !== 'string') return null;
  try {
    const link = new URL(value);
    if (link.origin === heavenShop.origin && !link.username && !link.password
        && link.pathname.startsWith(heavenShop.pathname)) {
      return link.href;
    }
  } catch {
    return null;
  }
  return null;
}

function externalLink(href, className, label) {
  const link = element('a', className, label);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function empty(container, message) {
  container.replaceChildren(element('p', 'empty-message', message));
}

function castPhoto(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    if (url.origin !== 'https://deri-ops.com' || url.username || url.password
        || !/^\/api\/public\/v1\/casts\/[^/]+\/photos\/\d+$/.test(url.pathname)
        || !url.searchParams.get('signature')) return null;

    const image = element('img', 'cast-image');
    image.src = url.href;
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    return image;
  } catch {
    return null;
  }
}

function renderCast(cast) {
  const profiles = Array.isArray(cast) ? cast : [];
  const rows = profiles.flatMap((profile) => {
    const href = verifiedHeavenLink(profile?.href);
    if (!href || typeof profile.name !== 'string' || !profile.name.trim()) return [];

    const row = externalLink(href, 'cast-entry');
    row.setAttribute('aria-label', `${profile.name}のプロフィール`);
    const details = element('span', 'cast-details');
    details.append(element('span', 'cast-name', profile.name), element('span', 'cast-action', 'プロフィール'));
    const photo = castPhoto(profile.image);
    if (photo) {
      row.classList.add('cast-entry-photo');
      photo.addEventListener('error', () => {
        photo.remove();
        row.classList.remove('cast-entry-photo');
      }, { once: true });
      row.append(photo);
    }
    row.append(details);
    return [row];
  });
  const visibleCount = 4;
  if (!rows.length) {
    empty(castGrid, '在籍情報はシティヘブンの一覧をご覧ください。');
    return;
  }

  castGrid.replaceChildren(...rows.slice(0, visibleCount));
  const extraRows = rows.slice(visibleCount);
  if (!extraRows.length) return;

  castMore.hidden = false;
  const originalLabel = castMore.textContent;
  castMore.addEventListener('click', () => {
    const expanded = castMore.getAttribute('aria-expanded') === 'true';
    castMore.setAttribute('aria-expanded', String(!expanded));
    if (expanded) {
      extraRows.forEach((row) => row.remove());
      castMore.textContent = originalLabel;
    } else {
      castGrid.append(...extraRows);
      castMore.textContent = '表示を戻す';
      extraRows[0].focus();
    }
  });
}

async function readRoster(url, options = {}) {
  const response = await fetch(url, { cache: 'no-cache', ...options });
  if (!response.ok) throw new Error('在籍データを読み込めませんでした。');
  const content = await response.json();
  if (!Array.isArray(content?.cast)) throw new Error('在籍データの形式が違います。');
  return content;
}

async function loadCast() {
  const configuredEndpoint = castGrid.dataset.rosterEndpoint;
  if (configuredEndpoint) {
    castExamples.hidden = true;
    try {
      const endpoint = new URL(configuredEndpoint, window.location.href);
      if ((endpoint.protocol !== 'https:' && endpoint.origin !== window.location.origin)
          || endpoint.username || endpoint.password) throw new Error('在籍データのURLが無効です。');

      const live = await readRoster(endpoint, { credentials: 'omit', signal: AbortSignal.timeout(5500) });
      renderCast(live.cast);
    } catch {
      renderCast();
    }
    return;
  }

  try {
    const snapshot = await readRoster('./content.json');
    renderCast(snapshot.cast);
    if (typeof snapshot.checkedAt === 'string' && Number.isFinite(Date.parse(snapshot.checkedAt))) {
      const date = new Intl.DateTimeFormat('ja-JP', {
        timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      }).format(new Date(snapshot.checkedAt));
      castNote.textContent = `${date}時点の掲載名です。`;
      castNote.hidden = false;
    }
  } catch {
    renderCast();
  }
}

await loadCast();
