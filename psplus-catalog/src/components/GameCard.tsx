import React from 'react';

export type Game = {
  id: string;
  title: string;
  platform?: string;
  tier?: string;
  openCritic?: {
    id?: number;
    url?: string;
    topCriticScore?: number | null;
    medianScore?: number | null;
    percentRecommended?: number | null;
    imageUrl?: string | null;
  };
};

type Props = {
  game: Game;
};

export default function GameCard({ game }: Props) {
  const score = game.openCritic?.topCriticScore ?? null;
  const badgeColor = score == null ? 'bg-zinc-700' : score >= 85 ? 'bg-green-600' : score >= 70 ? 'bg-amber-600' : 'bg-red-600';

  return (
    <div className="rounded-lg overflow-hidden border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-900 transition-colors">
      <div className="aspect-video bg-zinc-800/70 flex items-center justify-center overflow-hidden">
        {game.openCritic?.imageUrl ? (
          <img src={game.openCritic.imageUrl} alt={game.title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-zinc-400 text-sm">No image</span>
        )}
      </div>
      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-tight line-clamp-2">{game.title}</h3>
          <span className={`shrink-0 text-xs px-2 py-1 rounded ${badgeColor}`}>
            {score == null ? '—' : Math.round(score)}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          {game.platform && <span>{game.platform}</span>}
          {game.tier && <span className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700">{game.tier}</span>}
        </div>
        <div className="pt-1">
          {game.openCritic?.url && (
            <a className="text-xs text-sky-400 hover:underline" href={game.openCritic.url} target="_blank" rel="noreferrer">
              View on OpenCritic
            </a>
          )}
        </div>
      </div>
    </div>
  );
}