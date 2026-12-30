import { CapabilityCard } from './CapabilityCard.js';
import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = {
  name?: string;
  members?: string[];
};

export default function Teams() {
  const [items, setItems] = useState<Team[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => {
        if (active) setItems(data.teams);
      })
      .catch(() => {
        if (active) setError('Unable to load teams.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      items={items}
      error={error}
      emptyText="No teams found."
      renderItem={(team) => (
        <span>{team.name}{team.members?.length ? ` - ${team.members.join(', ')}` : ''}</span>
      )}
    />
  );
}
