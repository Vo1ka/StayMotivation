import { useEffect, useState } from 'react';
import type { Goal } from '../../../entities/goal/types';

export default function useGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch('/api/goals')
      .then(res => res.json())
      .then(data => {
        setGoals(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return goals;
  // если нужен loading — возвращай {goals, loading}
}
