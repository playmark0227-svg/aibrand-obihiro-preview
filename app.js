const heavenShop = new URL('https://www.cityheaven.net/hokkaido/A0108/A010801/ibrand/');
const castGrid = document.querySelector('#cast-grid');
const castMore = document.querySelector('#cast-more');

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

try {
  const response = await fetch('./content.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Content status ${response.status}`);
  const content = await response.json();
  renderCast(content.cast);
} catch {
  renderCast();
}
