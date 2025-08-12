import React, { useEffect, useMemo, useState } from 'react';
import GameCard, { Game } from './components/GameCard';

export default function App() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [minScore, setMinScore] = useState<number | ''>('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch('/api/psplus?region=us');
        const data = await res.json();
        setGames(data.games ?? []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    return games.filter((g) => {
      const matchesQuery = query.trim().length === 0 || g.title.toLowerCase().includes(query.toLowerCase());
      const score = g.openCritic?.topCriticScore ?? null;
      const meetsScore = minScore === '' || (score != null && score >= minScore);
      return matchesQuery && meetsScore;
    });
  }, [games, query, minScore]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 backdrop-blur bg-zinc-950/70 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <div className="text-lg font-semibold">PS Plus Game Catalog</div>
          <input
            placeholder="Search games..."
            className="flex-1 max-w-md rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-600"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="flex items-center gap-2 text-sm">
            <label className="text-zinc-400">Min score</label>
            <input
              type="number"
              min={0}
              max={100}
              className="w-24 rounded border border-zinc-700 bg-zinc-900 px-2 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-600"
              value={minScore}
              onChange={(e) => setMinScore(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {loading ? (
          <div className="text-zinc-400">Loading games…</div>
        ) : (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}