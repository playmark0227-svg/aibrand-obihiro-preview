const providerOrigin = 'https://deri-ops.com';
const rosterEndpoint = `${providerOrigin}/api/public/v1/casts`;
const previewOrigin = 'https://playmark0227-svg.github.io';
const heavenShop = 'https://www.cityheaven.net/hokkaido/A0108/A010801/ibrand/';

function numericId(value) {
  const id = Number.isSafeInteger(value) ? String(value) : value;
  return typeof id === 'string' && /^[1-9]\d*$/.test(id) ? id : null;
}

function publicPhoto(value, castId) {
  if (typeof value !== 'string' || !castId) return null;
  try {
    const url = new URL(value);
    const photoPath = /^\/api\/public\/v1\/casts\/([1-9]\d*)\/photos\/\d+$/.exec(url.pathname);
    const signed = url.searchParams.size === 2 && url.searchParams.get('v') && url.searchParams.get('signature');
    if (url.origin === providerOrigin && !url.username && !url.password && !url.hash
        && photoPath?.[1] === castId && signed) {
      return url.href;
    }
  } catch {
    return null;
  }
  return null;
}

function publicRoster(casts) {
  const profiles = new Map();
  for (const cast of casts) {
    const name = typeof cast?.name === 'string' ? cast.name.trim() : '';
    const id = numericId(cast?.heaven?.girls_id);
    if (!name || !id || profiles.has(id)) continue;

    const castId = numericId(cast.id);
    const photos = Array.isArray(cast.photos) ? cast.photos : [];
    const image = publicPhoto(cast.main_photo_url, castId)
      || photos.map((photo) => publicPhoto(photo?.url, castId)).find(Boolean);
    const profile = { name, href: `${heavenShop}girlid-${id}/` };
    if (image) profile.image = image;
    profiles.set(id, profile);
  }
  return Array.from(profiles.values());
}

export default {
  async fetch(request) {
    const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin' });
    const origin = request.headers.get('Origin');
    const json = (body, status = 200) => Response.json(body, { status, headers });
    if (origin) {
      if (origin !== previewOrigin && origin !== new URL(request.url).origin) {
        return json({ error: 'origin_denied' }, 403);
      }
      headers.set('Access-Control-Allow-Origin', origin);
    }

    if (request.method === 'OPTIONS') {
      headers.set('Allow', 'GET, OPTIONS');
      headers.set('Access-Control-Allow-Methods', 'GET');
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'GET') {
      headers.set('Allow', 'GET, OPTIONS');
      return json({ error: 'method_not_allowed' }, 405);
    }

    const key = process.env.DERI_OPS_API_KEY?.trim();
    if (!key) return json({ error: 'roster_unavailable' }, 503);

    const signal = AbortSignal.timeout(5000);
    try {
      const response = await fetch(rosterEndpoint, {
        headers: { Accept: 'application/json', 'X-Api-Key': key },
        redirect: 'error',
        cache: 'no-store',
        signal,
      });
      if (!response.ok) return json({ error: 'roster_unavailable' }, 502);

      const payload = await response.json();
      if (!Array.isArray(payload?.casts)) return json({ error: 'roster_unavailable' }, 502);
      return json({ cast: publicRoster(payload.casts) });
    } catch {
      return json({ error: 'roster_unavailable' }, signal.aborted ? 504 : 502);
    }
  },
};
