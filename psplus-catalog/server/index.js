import express from 'express';
import cors from 'cors';
import NodeCache from 'node-cache';
import { fetchPsPlusCatalog } from './psplus.js';
import { fetchOpenCriticForTitles } from './opencritic.js';

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 5050;
const cache = new NodeCache({ stdTTL: 60 * 60 }); // 1 hour

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/psplus', async (req, res) => {
  try {
    const region = typeof req.query.region === 'string' ? req.query.region : 'us';
    const cacheKey = `psplus:${region}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const baseList = await fetchPsPlusCatalog(region);
    const withScores = await fetchOpenCriticForTitles(baseList.map((g) => g.title));

    const games = baseList.map((g) => ({
      id: g.id,
      title: g.title,
      platform: g.platform,
      tier: g.tier,
      openCritic: withScores[g.title] ?? null,
    }));

    const response = { region, count: games.length, games };
    cache.set(cacheKey, response);
    res.json(response);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load PS Plus catalog' });
  }
});

app.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
  console.log('Health:', `http://localhost:${port}/api/health`);
});