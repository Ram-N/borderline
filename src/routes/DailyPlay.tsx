import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api, type Stats } from '../lib/api';
import { parseSvg } from '../utils/parseSvg';
import { computeCentroid } from '../utils/computeCentroid';
import { REGION_CONFIG } from '../data/regionConfig';
import { type AdjacencyData } from '../utils/generatePuzzle';
import useDailyPuzzleEngine, { DIFFICULTY_LABELS } from '../hooks/useDailyPuzzleEngine';
import { useCannedDailyPuzzles } from '../hooks/useCannedDailyEngine';
import useTimer, { type TimerPreset } from '../hooks/useTimer';
import type { RegionSlot } from '../hooks/usePuzzleEngine';
import type { Puzzle } from '../types/puzzle';
import PuzzleMapView from '../components/PuzzleMapView';
import PuzzleChoices from '../components/PuzzleChoices';
import TextAnswer from '../components/TextAnswer';
import ScorePanel from '../components/ScorePanel';
import TimerBar from '../components/TimerBar';
import CommunityStats from '../components/CommunityStats';
import { track } from '../lib/track';

function todayString(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

const LS_SCORES_KEY = 'bl_daily_scores';

function getLocalScores(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(LS_SCORES_KEY) ?? '{}'); } catch { return {}; }
}

function saveLocalScore(date: string, score: number) {
  const scores = getLocalScores();
  scores[date] = score;
  localStorage.setItem(LS_SCORES_KEY, JSON.stringify(scores));
}

export default function DailyPlay() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const activeDate = searchParams.get('date') ?? todayString();
  const isToday = activeDate === todayString();

  const [loading, setLoading] = useState(true);
  const [previousScore, setPreviousScore] = useState<number | null>(null);
  const [seed, setSeed] = useState<string | null>(null);
  const [adjacency, setAdjacency] = useState<AdjacencyData | null>(null);
  const [countryNames, setCountryNames] = useState<Record<string, string>>({});
  const [regionPool, setRegionPool] = useState<RegionSlot[] | null>(null);

  // Try canned daily puzzles
  const cannedDaily = useCannedDailyPuzzles(activeDate);

  // Check for existing attempt + fetch seed
  useEffect(() => {
    setLoading(true);
    setPreviousScore(null);
    setSeed(null);

    if (!user) {
      // Anonymous: check localStorage for this date's score, use date as seed
      const scores = getLocalScores();
      if (scores[activeDate] != null) setPreviousScore(scores[activeDate]);
      setSeed(activeDate);
      setLoading(false);
      return;
    }

    api<{ seed: string; score: number | null }>(`/borderline/daily?date=${activeDate}`)
      .then(({ seed, score }) => {
        if (score != null) setPreviousScore(score);
        setSeed(seed);
      })
      .catch(() => setSeed(activeDate))
      .finally(() => setLoading(false));
  }, [user, activeDate]);

  // Load world region data (same as "any" mode in PuzzlePlay)
  useEffect(() => {
    const worldKeys = Object.entries(REGION_CONFIG)
      .filter(([, c]) => c.group === 'world')
      .map(([key]) => key);

    Promise.all([
      fetch('/data/adjacency.json').then(r => r.json()),
      ...worldKeys.map(key =>
        parseSvg(REGION_CONFIG[key].svgMap).then(({ paths }) => ({ key, paths }))
      ),
    ]).then(([adj, ...regionData]) => {
      const worldAdj = adj as AdjacencyData;
      // Build authoritative country names from adjacency data first,
      // then fill gaps from SVG titles (SVG titles can be region-specific
      // e.g. "ES" is "Spain" in Europe but "Canary Islands" in Africa)
      const names: Record<string, string> = {};
      Object.entries(worldAdj).forEach(([code, data]) => {
        names[code] = data.name;
      });
      const pool: RegionSlot[] = regionData.map(({ key, paths }: any) => {
        const codes = paths.map((p: any) => p.id);
        paths.forEach((p: any) => { if (!names[p.id]) names[p.id] = p.title || p.id; });
        const vt = new Set<string>(paths.filter((p: any) => {
          const c = computeCentroid(p.d);
          return c.w * c.h >= 100;
        }).map((p: any) => p.id as string));
        return { adjacency: worldAdj, regionCodes: codes, svgMap: REGION_CONFIG[key].svgMap, region: key, validTargets: vt };
      });
      setAdjacency(worldAdj);
      setCountryNames(names);
      setRegionPool(pool);
    });
  }, []);

  // Wait for auth check + canned loading; runtime data only needed if no canned puzzles
  if (loading || cannedDaily.loading) {
    return <div className='loading'>Loading daily puzzle…</div>;
  }
  if (!cannedDaily.available && (!seed || !adjacency || !regionPool)) {
    return <div className='loading'>Loading daily puzzle…</div>;
  }

  // Already played this date
  if (previousScore !== null) {
    return <AlreadyPlayed score={previousScore} isToday={isToday} date={activeDate} />;
  }

  const dailyTimer = (sessionStorage.getItem('bl_timer') ?? 'regular') as TimerPreset;

  return (
    <DailyPuzzleContent
      seed={seed ?? activeDate}
      activeDate={activeDate}
      adjacency={adjacency ?? ({} as AdjacencyData)}
      countryNames={countryNames}
      regionPool={regionPool ?? []}
      preloadedPuzzles={cannedDaily.available ? cannedDaily.puzzles : undefined}
      timerPreset={dailyTimer}
    />
  );
}

function AlreadyPlayed({ score, isToday, date }: { score: number; isToday: boolean; date: string }) {
  const navigate = useNavigate();
  const [streak, setStreak] = useState<{ current: number; best: number } | null>(null);

  useEffect(() => {
    if (!isToday) return;
    api<Stats>('/borderline/stats')
      .then(d => setStreak({ current: d.current_streak, best: d.max_streak }))
      .catch(() => {});
  }, [isToday]);

  if (isToday) {
    return (
      <div className='daily-already-played'>
        <h2>Daily Puzzle</h2>
        <p>You already played today's puzzle!</p>
        <p className='daily-score'>Score: {score} / 15</p>
        {streak && (
          <p className='daily-streak-info'>
            Current streak: <strong>{streak.current}</strong> &middot; Best: <strong>{streak.best}</strong>
          </p>
        )}
        <CommunityStats date={date} />
        <p>Come back tomorrow for a new puzzle.</p>
      </div>
    );
  }

  return (
    <div className='daily-already-played'>
      <h2>Daily Puzzle</h2>
      <p>You already played this puzzle!</p>
      <p className='daily-score'>Score: {score} / 15</p>
      <CommunityStats date={date} />
      <p>
        <button className='start-btn' onClick={() => navigate('/daily')}>
          Go to today's puzzle
        </button>
      </p>
    </div>
  );
}

function DailyPuzzleContent({
  seed,
  activeDate,
  adjacency,
  countryNames,
  regionPool,
  preloadedPuzzles,
  timerPreset,
}: {
  seed: string;
  activeDate: string;
  adjacency: AdjacencyData;
  countryNames: Record<string, string>;
  regionPool: RegionSlot[];
  preloadedPuzzles?: Puzzle[];
  timerPreset: TimerPreset;
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const engine = useDailyPuzzleEngine({ seed, regionPool, adjacency, preloadedPuzzles });
  const { puzzles, index, total, phase, selected, isCorrect, score, done, results, currentDifficulty, select, next } = engine;
  const isLastPuzzle = index === total - 1;

  // Usage dashboard: the first question was answered, so the player really started (not just opened the page).
  // games-api ignores a repeat for the same browser and day.
  useEffect(() => {
    if (phase === 'reveal' && index === 0) track('start', { game: 'borderline', puzzle_date: activeDate });
  }, [phase, index, activeDate]);

  const onExpire = useCallback(() => select('__timeout__'), [select]);
  const timer = useTimer(timerPreset, onExpire);

  useEffect(() => {
    if (phase === 'reveal') timer.pause();
  }, [phase]);

  const handleNext = useCallback(() => {
    next();
    timer.reset();
  }, [next, timer.reset]);

  // Auto-advance after last puzzle correct answer — just flash green, skip the Next button
  useEffect(() => {
    if (phase === 'reveal' && isCorrect === true && isLastPuzzle) {
      const t = setTimeout(handleNext, 700);
      return () => clearTimeout(t);
    }
  }, [phase, isCorrect, isLastPuzzle]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Enter' && phase === 'reveal' && !(e.target instanceof HTMLInputElement) && !(isLastPuzzle && isCorrect)) handleNext();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, isCorrect, isLastPuzzle, handleNext]);

  useEffect(() => {
    if (!done) return;

    const correctAnswers = puzzles.map(p => countryNames[p.correctAnswer] || p.correctAnswer);
    // Level N earns N points, so the best score is 1 + 2 + ... + total (15 for 5 questions).
    track('finish', { game: 'borderline', puzzle_date: activeDate, score, max_score: (total * (total + 1)) / 2 });

    if (!user) {
      saveLocalScore(activeDate, score);
      navigate('/results', {
        state: { score, total: 15, daily: true, results, correctAnswers, date: activeDate },
      });
      return;
    }

    api('/borderline/attempts', {
      method: 'POST',
      body: JSON.stringify({ date: activeDate, score }),
    })
      .then(() => window.dispatchEvent(new Event('streak-updated')))
      .catch(err => console.error('submit attempt error:', err))
      .finally(() => navigate('/results', {
        state: { score, total: 15, daily: true, results, correctAnswers, date: activeDate },
      }));
  }, [done]);

  if (total === 0) return <div>Could not generate daily puzzles.</div>;
  if (done) return <div className='loading'>{user ? 'Saving score…' : 'Loading results…'}</div>;

  const puzzle = puzzles[index];
  const diffLabel = DIFFICULTY_LABELS[currentDifficulty - 1];

  const prompt = puzzle.type === 'hidden_country'
    ? 'Which country is shown in orange?'
    : 'Name the orange country.';

  const dateLabel = new Date(activeDate + 'T00:00:00').toLocaleDateString('default', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className='play'>
      <div className='daily-header'>
        <span className='daily-badge'>Daily Puzzle</span>
        <span className='daily-date'>{dateLabel}</span>
        <span className='daily-level'>Level {currentDifficulty} — {diffLabel}</span>
      </div>
      <ScorePanel index={index} total={total} score={score} />
      <TimerBar secondsLeft={timer.secondsLeft} totalSeconds={timer.totalSeconds} isUntimed={timer.isUntimed} />
      <p className='puzzle-prompt'>{prompt}</p>
      <PuzzleMapView
        svgMap={puzzle.svgMap}
        puzzle={puzzle}
        phase={phase}
        selectedAnswer={selected}
        countryNames={countryNames}
        difficulty={currentDifficulty}
      />
      {currentDifficulty === 5 ? (
        <TextAnswer
          key={index}
          correctAnswer={puzzle.correctAnswer}
          countryNames={countryNames}
          phase={phase}
          selected={selected}
          onSubmit={select}
        />
      ) : (
        <PuzzleChoices
          choices={puzzle.choices}
          countryNames={countryNames}
          selected={selected}
          correct={puzzle.correctAnswer}
          phase={phase}
          onSelect={select}
        />
      )}
      {phase === 'reveal' && !(isLastPuzzle && isCorrect) && (
        <div className='controls'>
          <button className='start-btn' onClick={handleNext}>Next</button>
        </div>
      )}
    </div>
  );
}
