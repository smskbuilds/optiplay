import { fetch as undiciFetch } from 'undici';

const OPENCRITIC_SEARCH = 'https://api.opencritic.com/api/game/search?criteria=';
const OPENCRITIC_GAME = 'https://api.opencritic.com/api/game/';

async function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchOpenCriticForTitles(titles) {
  const results = {};
  for (const title of titles) {
    try {
      const best = await searchBestMatch(title);
      if (!best) {
        results[title] = null;
        continue;
      }
      const details = await fetchGameDetails(best.id);
      results[title] = {
        id: details.id,
        url: `https://opencritic.com/game/${details.id}/${slugify(details.name)}`,
        topCriticScore: details.topCriticScore ?? null,
        medianScore: details.medianScore ?? null,
        percentRecommended: details.percentRecommended ?? null,
        imageUrl: details.images?.squareSmall || details.images?.square || null,
      };
      // Gentle rate limiting
      await delay(150);
    } catch (e) {
      results[title] = null;
    }
  }
  return results;
}

async function searchBestMatch(title) {
  const url = OPENCRITIC_SEARCH + encodeURIComponent(title);
  const res = await undiciFetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; PSPlusCatalogBot/1.0)' } });
  if (!res.ok) return null;
  const list = await res.json();
  if (!Array.isArray(list) || list.length === 0) return null;
  // Prefer exact/startsWith then highest score
  const normalized = title.toLowerCase();
  const exact = list.find((g) => g.name?.toLowerCase() === normalized);
  if (exact) return exact;
  const starts = list.find((g) => g.name?.toLowerCase().startsWith(normalized));
  if (starts) return starts;
  // Fallback: highest topCriticScore
  return list.sort((a, b) => (b.topCriticScore ?? 0) - (a.topCriticScore ?? 0))[0];
}

async function fetchGameDetails(id) {
  const res = await undiciFetch(OPENCRITIC_GAME + id, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; PSPlusCatalogBot/1.0)' } });
  if (!res.ok) throw new Error('OpenCritic details failed');
  return await res.json();
}

function slugify(str) {
  return String(str).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}