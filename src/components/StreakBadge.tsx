import { useEffect, useState } from 'react';
import { api, type Stats } from '../lib/api';

export default function StreakBadge() {
  const [stats, setStats] = useState<Stats | null>(null);

  function fetchStats() {
    api<Stats>('/borderline/stats')
      .then(setStats)
      .catch(err => console.error('stats error:', err));
  }

  useEffect(() => {
    fetchStats();
    window.addEventListener('streak-updated', fetchStats);
    return () => window.removeEventListener('streak-updated', fetchStats);
  }, []);

  if (!stats || stats.current_streak === 0) return null;

  return (
    <div className="streak-badge" title={`Best: ${stats.max_streak}`}>
      <span className="streak-fire">&#x1F525;</span>
      <span className="streak-count">{stats.current_streak}</span>
    </div>
  );
}
