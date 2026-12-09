import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

// How everyone who played this puzzle on its day did. games-api sends only counts and
// averages, and only once 5 people have played, so nobody's score can be worked out.
interface Community {
  players: number;
  perfect: number | null;
  average: number | null;
  beat: number | null;
}

export default function CommunityStats({ date }: { date: string }) {
  const { user } = useAuth();
  const [stats, setStats] = useState<Community | null>(null);

  useEffect(() => {
    if (!user) return;
    api<Community>(`/borderline/community?date=${date}`).then(setStats).catch(() => {});
  }, [user, date]);

  if (!stats || stats.players === 0) return null;

  const d = new Date(date + 'T00:00:00');
  const isToday = d.toDateString() === new Date().toDateString();
  const heading = isToday ? "Today's community" : `Community on ${d.toLocaleDateString('default', { month: 'long', day: 'numeric' })}`;
  const players = `${stats.players} ${stats.players === 1 ? 'player' : 'players'}`;
  return (
    <div className='community-stats'>
      <h3>{heading}</h3>
      {stats.average === null ? (
        <p>{isToday ? `${players} so far. Stats appear once 5 people have played.` : `${players} on the day.`}</p>
      ) : (
        <>
          <p>
            <strong>{stats.players}</strong> played · <strong>{stats.perfect}</strong> perfect ·
            average <strong>{stats.average}%</strong>
          </p>
          {!!stats.beat && <p>You scored higher than <strong>{stats.beat}%</strong> of them.</p>}
        </>
      )}
    </div>
  );
}
