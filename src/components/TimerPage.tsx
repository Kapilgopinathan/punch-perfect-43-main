import { useState, useRef, useEffect } from 'react';
import { DaySession } from '@/lib/types';
import { ArrowLeft, Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TimerPageProps {
  session: DaySession;
  completedCount: number;
  totalCount: number;
  onBack: () => void;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

const CIRCLE_RADIUS = 120;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

const TimerPage = ({ session, completedCount, totalCount, onBack }: TimerPageProps) => {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const targetSeconds = session.totalMinutes * 60;
  const progress = Math.min(seconds / targetSeconds, 1);
  const strokeDashoffset = CIRCLE_CIRCUMFERENCE * (1 - progress);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const reset = () => { setRunning(false); setSeconds(0); };

  const exerciseProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-40 glass p-4 flex items-center gap-3">
        <button onClick={onBack} className="p-1 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-xl text-foreground truncate">{session.title}</h1>
          <p className="text-xs text-muted-foreground">{session.focus} • {session.totalMinutes} min target</p>
        </div>
      </div>

      {/* Timer Circle */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 -mt-8">
        <div className="relative w-72 h-72 mb-8">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 280 280">
            {/* Background circle */}
            <circle
              cx="140" cy="140" r={CIRCLE_RADIUS}
              fill="none"
              stroke="hsl(var(--secondary))"
              strokeWidth="8"
            />
            {/* Progress circle */}
            <circle
              cx="140" cy="140" r={CIRCLE_RADIUS}
              fill="none"
              stroke="url(#goldGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={CIRCLE_CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000"
            />
            <defs>
              <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="hsl(40 95% 55%)" />
                <stop offset="100%" stopColor="hsl(30 85% 65%)" />
              </linearGradient>
            </defs>
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-5xl text-foreground tabular-nums tracking-wider">
              {formatTime(seconds)}
            </span>
            <span className="text-sm text-muted-foreground mt-1">
              / {formatTime(targetSeconds)}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6 mb-8">
          <button
            onClick={reset}
            className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <button
            onClick={() => setRunning(!running)}
            className="w-20 h-20 rounded-full bg-gradient-gold flex items-center justify-center text-primary-foreground shadow-gold transition-transform hover:scale-105 active:scale-95"
          >
            {running ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
          </button>
          <div className="w-14 h-14" /> {/* Spacer for symmetry */}
        </div>

        {/* Session Info */}
        <div className="w-full max-w-sm space-y-3">
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Exercises Completed</span>
              <span className="text-sm font-medium text-primary">{completedCount}/{totalCount}</span>
            </div>
            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-gradient-gold rounded-full transition-all duration-500" style={{ width: `${exerciseProgress}%` }} />
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-4">
            <span className="text-xs text-muted-foreground block mb-2">Session Focus</span>
            <div className="flex flex-wrap gap-2">
              {session.exercises.slice(0, 4).map((ex, i) => (
                <span key={i} className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded">
                  {ex.name}
                </span>
              ))}
              {session.exercises.length > 4 && (
                <span className="text-xs text-muted-foreground">+{session.exercises.length - 4} more</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Back to session button */}
      <div className="p-4 pb-8">
        <Button onClick={onBack} variant="outline" className="w-full max-w-sm mx-auto block font-display text-lg h-12">
          ← BACK TO EXERCISES
        </Button>
      </div>
    </div>
  );
};

export default TimerPage;
