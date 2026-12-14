const heavenShop = new URL('https://www.cityheaven.net/hokkaido/A0108/A010801/ibrand/');
const heavenRoster = new URL('girllist/', heavenShop).href;
const tokyoDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' });
const tokyoTimestamp = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo', year: 'numeric', month: 'numeric', day: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const weekday = new Intl.DateTimeFormat('ja-JP', { timeZone: 'UTC', weekday: 'short' });
const monthDay = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

const scheduleDates = document.querySelector('#schedule-dates');
const scheduleResults = document.querySelector('#schedule-results');
const scheduleNote = document.querySelector('#schedule-note');
const castGrid = document.querySelector('#cast-grid');
const castMore = document.querySelector('#cast-more');
const castDialog = document.querySelector('#cast-detail');
const profileBody = castDialog.querySelector('[data-profile-body]');
const dialogClose = castDialog.querySelector('[data-dialog-close]');
const diaryGrid = document.querySelector('#diary-grid');
const diaryNote = document.querySelector('#diary-note');
const menuToggle = document.querySelector('#menu-toggle');
const siteMenu = document.querySelector('#site-menu');
document.body.classList.add('has-js');

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function parseDate(value) {
  if (typeof value !== 'string' || !value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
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

function decoration(className, symbol) {
  const icon = element('span', className, symbol);
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

function empty(container, message) {
  container.replaceChildren(element('p', 'empty-message', message));
}

function renderSchedule(schedule) {
  const checkedAt = parseDate(schedule?.checkedAt);
  const days = Array.isArray(schedule?.days) ? schedule.days : [];
  const today = new Date(`${tokyoDate.format(new Date())}T00:00:00Z`);
  const buttons = [];

  function selectDay(dateKey) {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.date === dateKey));
    }
    const checkedToday = checkedAt && tokyoDate.format(checkedAt) === tokyoDate.format(new Date());
    const day = days.find((entry) => entry?.date === dateKey);

    scheduleNote.textContent = checkedAt
      ? `シティヘブン確認 ${tokyoTimestamp.format(checkedAt)} ／ 日本時間`
      : '';

    if (!checkedToday || !Array.isArray(day?.shifts)) {
      empty(scheduleResults, 'この日の最新の出勤予定は、シティヘブンでご確認いただけます。');
      return;
    }

    const shifts = day.shifts.filter((shift) => shift?.name && shift?.time);
    if (!shifts.length) {
      empty(scheduleResults, '確認時点で、この日の出勤予定の掲載はありませんでした。');
      return;
    }

    scheduleResults.replaceChildren(...shifts.map((shift) => {
      const row = element('div', 'shift-row');
      const href = verifiedHeavenLink(shift.href);
      const name = href
        ? externalLink(href, 'shift-name', shift.name)
        : element('span', 'shift-name', shift.name);
      row.append(name, element('span', 'shift-time', shift.time));
      return row;
    }));
  }

  for (let offset = 0; offset < 7; offset += 1) {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + offset);
    const dateKey = date.toISOString().slice(0, 10);
    const displayDate = `${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
    const dayLabel = weekday.format(date);
    const label = offset === 0 ? '今日' : dayLabel;
    const button = element('button', 'date-button');
    button.type = 'button';
    button.dataset.date = dateKey;
    button.setAttribute('aria-label', `${displayDate}（${dayLabel}）${offset === 0 ? ' 今日' : ''}`);
    button.setAttribute('aria-controls', 'schedule-results');
    button.append(element('span', 'date-kicker', label), element('span', 'date-number', displayDate));
    button.addEventListener('click', () => selectDay(dateKey));
    buttons.push(button);
  }

  scheduleDates.replaceChildren(...buttons);
  selectDay(buttons[0].dataset.date);
}

function profilePhoto(profile, className) {
  const picture = element('span', className);
  const image = typeof profile.image === 'string' && /^\.\/assets\/[a-z0-9][a-z0-9_-]*\.(?:webp|png|jpe?g|avif)$/i.test(profile.image);
  const placeholder = decoration('cast-placeholder', profile.name.slice(0, 1));

  if (image) {
    const photo = element('img');
    photo.src = profile.image;
    photo.alt = '';
    photo.loading = 'lazy';
    photo.decoding = 'async';
    if (typeof profile.imagePosition === 'string' && CSS.supports('object-position', profile.imagePosition)) {
      photo.style.objectPosition = profile.imagePosition;
    }
    photo.addEventListener('error', () => picture.replaceChildren(placeholder), { once: true });
    picture.append(photo);
  } else {
    picture.append(placeholder);
  }

  return picture;
}

function showProfile(profile) {
  const heading = element('h2', 'profile-name', profile.name);
  heading.id = 'cast-detail-title';
  castDialog.setAttribute('aria-labelledby', heading.id);
  const details = [profilePhoto(profile, 'profile-photo'), heading];
  if (profile.note) details.push(element('p', 'profile-note', profile.note));

  const href = verifiedHeavenLink(profile.href);
  details.push(externalLink(href || heavenRoster, 'profile-link', href ? 'ヘブンでプロフィールを見る ↗' : 'ヘブンで在籍一覧を見る ↗'));
  profileBody.replaceChildren(...details);
  castDialog.showModal();
  dialogClose.focus();
}

function renderCast(cast) {
  const profiles = Array.isArray(cast)
    ? cast.filter((profile) => typeof profile?.name === 'string' && profile.name.trim())
    : [];
  const visibleCount = 4;
  if (!profiles.length) {
    empty(castGrid, '最新の在籍情報はシティヘブンでご確認いただけます。');
    return;
  }

  const cards = profiles.map((profile) => {
    const card = element('button', 'cast-card');
    card.type = 'button';
    card.setAttribute('aria-label', `${profile.name}のプロフィール`);
    card.setAttribute('aria-haspopup', 'dialog');
    const caption = element('span', 'cast-caption');
    caption.append(element('span', 'cast-name', profile.name), decoration('cast-arrow', '↗'));
    card.append(profilePhoto(profile, 'cast-photo'), caption);
    card.addEventListener('click', () => showProfile(profile));
    return card;
  });

  castGrid.replaceChildren(...cards.slice(0, visibleCount));
  if (cards.length <= visibleCount) return;

  castMore.hidden = false;
  castMore.setAttribute('aria-expanded', 'false');
  castMore.setAttribute('aria-controls', 'cast-grid');
  const label = castMore.querySelector('[data-more-label]') || castMore;
  const originalLabel = label.textContent.trim();
  castMore.addEventListener('click', () => {
    const extraCards = cards.slice(visibleCount);
    const expanded = castMore.getAttribute('aria-expanded') === 'true';
    castMore.setAttribute('aria-expanded', String(!expanded));
    if (expanded) {
      extraCards.forEach((card) => card.remove());
      label.textContent = originalLabel;
    } else {
      castGrid.append(...extraCards);
      label.textContent = '在籍一覧を閉じる';
      extraCards[0].focus();
    }
  });
}

function renderDiary(diary) {
  const checkedAt = parseDate(diary?.checkedAt);
  const entries = Array.isArray(diary?.entries) ? diary.entries : [];
  if (checkedAt) diaryNote.textContent = `シティヘブン確認 ${tokyoTimestamp.format(checkedAt)} ／ 日本時間`;
  const cards = entries.flatMap((entry) => {
    const href = verifiedHeavenLink(entry?.href);
    const postedAt = parseDate(entry?.datetime);
    if (!href || !postedAt || !entry.name || !entry.title) return [];

    const card = externalLink(href, 'diary-card');
    const date = element('time', 'diary-date', monthDay.format(postedAt));
    date.dateTime = postedAt.toISOString();
    card.append(date, element('span', 'diary-title', entry.title),
      element('span', 'diary-author', entry.name), decoration('diary-arrow', '↗'));
    return [{ card, postedAt }];
  });

  if (cards.length) {
    cards.sort((a, b) => b.postedAt - a.postedAt);
    diaryGrid.replaceChildren(...cards.map(({ card }) => card));
  } else {
    empty(diaryGrid, '公開中の写メ日記はシティヘブンでご覧いただけます。');
  }
}

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  siteMenu.toggleAttribute('data-open', open);
}

menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
siteMenu.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});
window.matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));
dialogClose.addEventListener('click', () => castDialog.close());
castDialog.addEventListener('click', (event) => {
  if (event.target === castDialog) castDialog.close();
});

try {
  const response = await fetch('./content.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Content status ${response.status}`);
  const content = await response.json();
  renderSchedule(content.schedule);
  renderCast(content.cast);
  renderDiary(content.diary);
} catch {
  renderSchedule();
  renderCast();
  renderDiary();
}
