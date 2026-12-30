import { CapabilityCard } from './CapabilityCard.js';
import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = {
  type?: string;
  minutes?: number;
  points?: number;
};

export default function Activities() {
  const [items, setItems] = useState<Activity[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => {
        if (active) setItems(data.activities);
      })
      .catch(() => {
        if (active) setError('Unable to load activities.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard<Activity>
      title="Activities"
      description="Track student activity minutes and points."
      items={items}
      error={error}
      emptyText="No activities found."
      renderItem={(activity) => (
        <span>{activity.type} - {activity.minutes} minutes, {activity.points} points</span>
      )}
    />
  );
}
