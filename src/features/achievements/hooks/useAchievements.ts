import { useEffect, useState } from 'react';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  criteria: string;
  value: number;
  progress: number;
  achievedAt: string;
}

export default function useAchievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch('/api/achievements')
      .then(res => res.json())
      .then(data => {
        setAchievements(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return achievements;
}
