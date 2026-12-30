import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  title?: string;
  reason?: string;
};

export default function Workouts() {
  const userEmail = 'mona@example.com';
  return (
    <CapabilityCard<WorkoutSuggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      endpoint={`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`}
      dataKey="suggestions"
      emptyText="No workout suggestions found."
      renderItem={(workout) => (
        <span>{workout.title}{workout.reason ? ` - ${workout.reason}` : ''}</span>
      )}
    />
  );
}
