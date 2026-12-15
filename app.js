const heavenShop = new URL('https://www.cityheaven.net/hokkaido/A0108/A010801/ibrand/');
const tokyoDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' });
const weekday = new Intl.DateTimeFormat('ja-JP', { timeZone: 'UTC', weekday: 'short' });
const tokyoTimestamp = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

const scheduleDates = document.querySelector('#schedule-dates');
const scheduleResults = document.querySelector('#schedule-results');
const scheduleNote = document.querySelector('#schedule-note');
const castGrid = document.querySelector('#cast-grid');
const castMore = document.querySelector('#cast-more');
const diaryGrid = document.querySelector('#diary-grid');
const diaryNote = document.querySelector('#diary-note');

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
  const todayKey = tokyoDate.format(new Date());
  scheduleNote.textContent = checkedAt ? `${tokyoTimestamp.format(checkedAt)} 確認` : '';

  if (!checkedAt || tokyoDate.format(checkedAt) !== todayKey) {
    scheduleDates.replaceChildren();
    empty(scheduleResults, '最新の出勤時間はシティヘブンでご確認ください。');
    return;
  }

  const days = Array.isArray(schedule?.days) ? schedule.days : [];
  const today = new Date(`${todayKey}T00:00:00Z`);
  const buttons = [];

  function selectDay(dateKey) {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.date === dateKey));
    }
    const day = days.find((entry) => entry?.date === dateKey);

    if (!Array.isArray(day?.shifts)) {
      empty(scheduleResults, '最新の予定はシティヘブンの出勤表をご覧ください。');
      return;
    }

    const shifts = day.shifts.filter((shift) => shift?.name && shift?.time);
    if (!shifts.length) {
      empty(scheduleResults, '確認時点で出勤予定の掲載はありません。');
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

function renderCast(cast) {
  const profiles = Array.isArray(cast) ? cast : [];
  const rows = profiles.flatMap((profile) => {
    const href = verifiedHeavenLink(profile?.href);
    if (!href || typeof profile.name !== 'string' || !profile.name.trim()) return [];

    const row = externalLink(href, 'cast-entry');
    row.setAttribute('aria-label', `${profile.name}のプロフィール`);
    row.append(element('span', 'cast-name', profile.name), element('span', 'cast-action', 'プロフィール'));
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

function renderDiary(diary) {
  const checkedAt = parseDate(diary?.checkedAt);
  const entries = Array.isArray(diary?.entries) ? diary.entries : [];
  diaryNote.textContent = checkedAt ? `${tokyoTimestamp.format(checkedAt)} 確認` : '';
  const cards = entries.flatMap((entry) => {
    const href = verifiedHeavenLink(entry?.href);
    const postedAt = parseDate(entry?.datetime);
    if (!href || !postedAt || !entry.name || !entry.title) return [];

    const card = externalLink(href, 'diary-card');
    const date = element('time', 'diary-date', tokyoTimestamp.format(postedAt));
    date.dateTime = postedAt.toISOString();
    card.append(date, element('span', 'diary-title', entry.title),
      element('span', 'diary-author', entry.name), decoration('diary-arrow', '↗'));
    return [{ card, postedAt }];
  });

  if (cards.length) {
    cards.sort((a, b) => b.postedAt - a.postedAt);
    diaryGrid.replaceChildren(...cards.map(({ card }) => card));
  } else {
    empty(diaryGrid, '写メ日記はシティヘブンの一覧をご覧ください。');
  }
}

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
