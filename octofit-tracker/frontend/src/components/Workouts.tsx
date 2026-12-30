import { CapabilityCard } from './CapabilityCard.js';
import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type WorkoutSuggestion = {
  title?: string;
  reason?: string;
};

export default function Workouts() {
  const userEmail = 'mona@example.com';
  const [items, setItems] = useState<WorkoutSuggestion[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: WorkoutSuggestion[] }>(
      `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
    )
      .then((data) => {
        if (active) setItems(data.suggestions);
      })
      .catch(() => {
        if (active) setError('Unable to load workout suggestions.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard<WorkoutSuggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      items={items}
      error={error}
      emptyText="No workout suggestions found."
      renderItem={(workout) => (
        <span>{workout.title}{workout.reason ? ` - ${workout.reason}` : ''}</span>
      )}
    />
  );
}
