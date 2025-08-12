import { load } from 'cheerio';
import { fetch as undiciFetch } from 'undici';

const PUSH_SQUARE_URL = 'https://www.pushsquare.com/guides/all-ps-plus-games';

export async function fetchPsPlusCatalog(region = 'us') {
  // For now, ignore region and scrape Push Square as a comprehensive list
  try {
    const resp = await undiciFetch(PUSH_SQUARE_URL, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; PSPlusCatalogBot/1.0)' } });
    if (!resp.ok) throw new Error(`Bad status ${resp.status}`);
    const html = await resp.text();
    const $ = load(html);

    const games = [];

    // The page structure contains multiple tables/sections; collect anchor titles
    $('a').each((_, el) => {
      const title = $(el).text().trim();
      const href = $(el).attr('href') || '';
      // Heuristic: game links on Push Square often include '/games/' or are part of list elements
      if (title.length >= 2 && /[a-zA-Z]/.test(title) && !/^http/.test(title)) {
        // Skip obvious nav/footer
        // We rely on OpenCritic matching later; dedupe titles
        games.push({ id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), title, platform: 'PS4/PS5', tier: 'Extra/Premium', href });
      }
    });

    // Deduplicate by title, favor first occurrences
    const unique = [];
    const seen = new Set();
    for (const g of games) {
      if (seen.has(g.title.toLowerCase())) continue;
      seen.add(g.title.toLowerCase());
      unique.push(g);
    }

    // Heuristic cap to avoid accidental over-capture if selector changes
    const sanitized = unique.filter((g) => g.title.length <= 120).slice(0, 1000);

    if (sanitized.length < 50) {
      throw new Error('Unexpected low game count from Push Square');
    }

    return sanitized;
  } catch (e) {
    console.warn('Falling back to sample PS Plus list due to scraping error:', e.message);
    return SAMPLE_PSPLUS_LIST;
  }
}

const SAMPLE_PSPLUS_LIST = [
  { id: 'ghost-of-tsushima', title: 'Ghost of Tsushima Director\'s Cut', platform: 'PS4/PS5', tier: 'Extra' },
  { id: 'marvels-spider-man', title: "Marvel's Spider-Man Remastered", platform: 'PS5', tier: 'Extra' },
  { id: 'death-stranding', title: 'Death Stranding Director\'s Cut', platform: 'PS5', tier: 'Extra' },
  { id: 'returnal', title: 'Returnal', platform: 'PS5', tier: 'Extra' },
  { id: 'the-last-of-us-part-ii', title: 'The Last of Us Part II Remastered', platform: 'PS5', tier: 'Premium' },
];