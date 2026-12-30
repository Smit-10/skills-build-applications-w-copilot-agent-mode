import { CapabilityCard } from './CapabilityCard.js';
import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = {
  rank?: number;
  teamName?: string;
  totalPoints?: number;
};

export default function Leaderboard() {
  const [items, setItems] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => {
        if (active) setItems(data.leaderboard);
      })
      .catch(() => {
        if (active) setError('Unable to load leaderboard.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard<LeaderboardEntry>
      title="Leaderboard"
      description="Compare team point totals."
      items={items}
      error={error}
      emptyText="No leaderboard rankings found."
      renderItem={(entry) => (
        <span>{entry.rank}. {entry.teamName} - {entry.totalPoints} points</span>
      )}
    />
  );
}
