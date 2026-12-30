import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = {
  rank?: number;
  teamName?: string;
  totalPoints?: number;
};

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardEntry>
      title="Leaderboard"
      description="Compare team point totals."
      endpoint="/api/leaderboard"
      dataKey="leaderboard"
      emptyText="No leaderboard rankings found."
      renderItem={(entry) => (
        <span>{entry.rank}. {entry.teamName} - {entry.totalPoints} points</span>
      )}
    />
  );
}
