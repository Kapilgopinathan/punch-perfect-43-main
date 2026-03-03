import { useState, useRef, useEffect, useCallback } from 'react';
import { DaySession, Exercise } from '@/lib/types';
import {
  ArrowLeft, Clock, Flame, CheckCircle2, Play, Pause,
  ChevronDown, ChevronUp, RotateCcw, User, Timer, X,
  AlertTriangle, RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import TimerPage from '@/components/TimerPage';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface SessionViewProps {
  session: DaySession;
  onBack: () => void;
  onComplete: () => void;
  onGoToProfile: () => void;
}

const typeColors: Record<string, string> = {
  warmup: 'bg-accent/15 text-accent border-accent/20',
  mobility: 'bg-success/15 text-success border-success/20',
  skill: 'bg-primary/15 text-primary border-primary/20',
  conditioning: 'bg-destructive/15 text-destructive border-destructive/20',
  cooldown: 'bg-muted text-muted-foreground border-border',
  strength: 'bg-warning/15 text-warning border-warning/20',
};

const typeIcons: Record<string, string> = {
  warmup: '🔥', mobility: '🧘', skill: '🥊', conditioning: '💪', cooldown: '🧊', strength: '🏋️',
};

/** Parse "3 min" / "4 min" strings into seconds */
function parseDurationToSeconds(d: string): number {
  const match = d.match(/(\d+)\s*min/i);
  return match ? parseInt(match[1], 10) * 60 : 180; // default 3 min
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

/* ==================== Main SessionView ==================== */

const SessionView = ({ session, onBack, onComplete, onGoToProfile }: SessionViewProps) => {
  const [completedExercises, setCompletedExercises] = useState<Set<number>>(new Set());
  const [expandedExercise, setExpandedExercise] = useState<number | null>(null);
  const [showTimer, setShowTimer] = useState(false);

  // Active exercise player state
  const [activeExercise, setActiveExercise] = useState<number | null>(null);

  // Per-exercise elapsed time (seconds) — tracks total time spent per exercise
  const [exerciseTimes, setExerciseTimes] = useState<Record<number, number>>({});
  // Per-exercise repeat count
  const [exerciseRepeats, setExerciseRepeats] = useState<Record<number, number>>({});

  // Extra time added to session from repeats
  const [extraSessionSeconds, setExtraSessionSeconds] = useState(0);

  // Approval dialog state
  const [pendingRepeat, setPendingRepeat] = useState<{
    index: number;
    extraSeconds: number;
  } | null>(null);

  const toggleComplete = (index: number) => {
    setCompletedExercises(prev => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index); else next.add(index);
      return next;
    });
  };

  const allDone = completedExercises.size === session.exercises.length;
  const progress = (completedExercises.size / session.exercises.length) * 100;
  const adjustedTotalMinutes = session.totalMinutes + Math.ceil(extraSessionSeconds / 60);

  // Called when stopwatch finishes or user marks done from player
  const handleExerciseDone = useCallback((index: number, elapsed: number) => {
    setExerciseTimes(prev => ({ ...prev, [index]: (prev[index] || 0) + elapsed }));
    setCompletedExercises(prev => {
      const next = new Set(prev);
      next.add(index);
      return next;
    });
    setActiveExercise(null);
  }, []);

  // Called when user wants to restart/repeat an already-completed exercise
  const handleRepeatRequest = useCallback((index: number) => {
    const exercise = session.exercises[index];
    const extraSeconds = parseDurationToSeconds(exercise.duration);
    setPendingRepeat({ index, extraSeconds });
  }, [session.exercises]);

  const confirmRepeat = useCallback(() => {
    if (!pendingRepeat) return;
    const { index, extraSeconds } = pendingRepeat;
    setExtraSessionSeconds(prev => prev + extraSeconds);
    setExerciseRepeats(prev => ({ ...prev, [index]: (prev[index] || 0) + 1 }));
    // Unmark completed so it can be re-done
    setCompletedExercises(prev => {
      const next = new Set(prev);
      next.delete(index);
      return next;
    });
    setActiveExercise(index);
    setPendingRepeat(null);
  }, [pendingRepeat]);

  const cancelRepeat = useCallback(() => {
    setPendingRepeat(null);
  }, []);

  const handlePlayExercise = useCallback((index: number) => {
    const isCompleted = completedExercises.has(index);
    if (isCompleted) {
      handleRepeatRequest(index);
    } else {
      setActiveExercise(index);
    }
  }, [completedExercises, handleRepeatRequest]);

  if (showTimer) {
    return (
      <TimerPage
        session={session}
        completedCount={completedExercises.size}
        totalCount={session.exercises.length}
        onBack={() => setShowTimer(false)}
      />
    );
  }

  // Full-screen exercise player
  if (activeExercise !== null) {
    return (
      <ExercisePlayer
        exercise={session.exercises[activeExercise]}
        index={activeExercise}
        repeatCount={exerciseRepeats[activeExercise] || 0}
        onDone={(elapsed) => handleExerciseDone(activeExercise, elapsed)}
        onClose={() => setActiveExercise(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Repeat Approval Dialog */}
      <AlertDialog open={!!pendingRepeat} onOpenChange={(open) => { if (!open) cancelRepeat(); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-primary" />
              Repeat Exercise?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingRepeat && (
                <>
                  Restarting <strong>{session.exercises[pendingRepeat.index].name}</strong> will add
                  {' '}<strong>{Math.ceil(pendingRepeat.extraSeconds / 60)} min</strong> to your session total
                  (new total: <strong>{adjustedTotalMinutes + Math.ceil(pendingRepeat.extraSeconds / 60)} min</strong>).
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelRepeat}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRepeat} className="bg-gradient-gold text-primary-foreground">
              Repeat Exercise
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Header */}
      <div className="sticky top-0 z-40 glass p-4">
        <div className="flex items-center gap-2 mb-3">
          <button onClick={onBack} className="p-1 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-xl text-foreground truncate">{session.title}</h1>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {adjustedTotalMinutes} min
                {extraSessionSeconds > 0 && (
                  <span className="relative group">
                    <AlertTriangle className="w-3 h-3 text-accent ml-0.5 cursor-help" />
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-popover text-popover-foreground border border-border rounded-md text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-50">
                      +{Math.ceil(extraSessionSeconds / 60)} min added from repeated exercises
                    </span>
                  </span>
                )}
              </span>
              <span className="flex items-center gap-1"><Flame className="w-3 h-3" />{session.focus}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setShowTimer(true)} className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-primary/10" title="Open Timer">
              <Timer className="w-4 h-4" />
            </button>
            <button onClick={onGoToProfile} className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-primary/10" title="Go to Profile">
              <User className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-gradient-gold rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-xs font-medium text-primary">{completedExercises.size}/{session.exercises.length}</span>
        </div>
      </div>

      {/* Exercise List */}
      <div className="p-4 space-y-2">
        {session.exercises.map((exercise, i) => (
          <ExerciseCard
            key={i}
            exercise={exercise}
            index={i}
            completed={completedExercises.has(i)}
            expanded={expandedExercise === i}
            repeatCount={exerciseRepeats[i] || 0}
            totalTime={exerciseTimes[i] || 0}
            onToggleComplete={() => toggleComplete(i)}
            onToggleExpand={() => setExpandedExercise(expandedExercise === i ? null : i)}
            onPlay={() => handlePlayExercise(i)}
          />
        ))}
      </div>

      {/* Complete Button */}
      <div className="fixed bottom-20 left-0 right-0 p-4 bg-gradient-to-t from-background via-background to-transparent">
        <Button
          onClick={onComplete}
          disabled={!allDone}
          size="lg"
          className={`w-full font-display text-lg h-14 max-w-lg mx-auto block ${allDone ? 'bg-gradient-gold text-primary-foreground animate-pulse-gold' : 'bg-secondary text-muted-foreground'}`}
        >
          {allDone ? '🏆 COMPLETE SESSION' : `${session.exercises.length - completedExercises.size} exercises remaining`}
        </Button>
      </div>
    </div>
  );
};

/* ==================== Exercise Card ==================== */

function ExerciseCard({ exercise, index, completed, expanded, repeatCount, totalTime, onToggleComplete, onToggleExpand, onPlay }: {
  exercise: Exercise; index: number; completed: boolean; expanded: boolean;
  repeatCount: number; totalTime: number;
  onToggleComplete: () => void; onToggleExpand: () => void; onPlay: () => void;
}) {
  const colorClass = typeColors[exercise.type] || typeColors.skill;

  return (
    <div className={`rounded-xl border transition-all ${completed ? 'bg-success/5 border-success/20' : 'bg-card border-border'}`}>
      <div className="flex items-center gap-3 p-4">
        <button onClick={onToggleComplete} className="shrink-0">
          {completed ? (
            <CheckCircle2 className="w-6 h-6 text-success" />
          ) : (
            <div className="w-6 h-6 rounded-full border-2 border-muted-foreground/30" />
          )}
        </button>
        <div className="flex-1 min-w-0" onClick={onToggleExpand}>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-sm">{typeIcons[exercise.type]}</span>
            <span className={`text-[10px] font-medium uppercase px-1.5 py-0.5 rounded border ${colorClass}`}>{exercise.type}</span>
            {repeatCount > 0 && (
              <span className="text-[10px] font-medium text-accent bg-accent/10 px-1.5 py-0.5 rounded">
                ×{repeatCount + 1}
              </span>
            )}
          </div>
          <h3 className={`font-medium text-sm ${completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{exercise.name}</h3>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
            <span>{exercise.duration}</span>
            {exercise.rpe && <span>• RPE {exercise.rpe}</span>}
            {exercise.rounds && <span>• {exercise.rounds} rounds</span>}
            {totalTime > 0 && (
              <span className="text-primary font-medium">• {formatTime(totalTime)} logged</span>
            )}
          </div>
        </div>

        {/* Play Button */}
        <button
          onClick={onPlay}
          className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
            completed
              ? 'bg-accent/15 text-accent hover:bg-accent/25'
              : 'bg-primary/15 text-primary hover:bg-primary/25'
          }`}
          title={completed ? 'Repeat exercise' : 'Start exercise'}
        >
          {completed ? <RefreshCw className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        <button onClick={onToggleExpand} className="p-1 text-muted-foreground shrink-0">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {expanded && (
        <div className="px-4 pb-4 pt-0 border-t border-border/50 mt-0">
          <div className="pt-3 space-y-3">
            <p className="text-sm text-muted-foreground">{exercise.description}</p>
            {exercise.cues.length > 0 && (
              <div>
                <span className="text-xs font-medium text-foreground block mb-1">Key Cues:</span>
                <ul className="space-y-1">
                  {exercise.cues.map((cue, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <Play className="w-3 h-3 mt-0.5 text-primary shrink-0" />
                      {cue}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {exercise.restSeconds && (
              <div className="text-xs text-muted-foreground">
                Rest: {exercise.restSeconds}s between rounds
              </div>
            )}
            <Button
              onClick={onPlay}
              size="sm"
              className="w-full bg-gradient-gold text-primary-foreground font-display tracking-wider mt-2"
            >
              {completed ? (
                <><RefreshCw className="w-4 h-4 mr-2" /> REPEAT EXERCISE</>
              ) : (
                <><Play className="w-4 h-4 mr-2" /> START EXERCISE</>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== Full-Screen Exercise Player ==================== */

const CIRCLE_RADIUS = 110;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

function ExercisePlayer({ exercise, index, repeatCount, onDone, onClose }: {
  exercise: Exercise; index: number; repeatCount: number;
  onDone: (elapsed: number) => void; onClose: () => void;
}) {
  const targetSeconds = parseDurationToSeconds(exercise.duration);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true); // auto-start
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const colorClass = typeColors[exercise.type] || typeColors.skill;

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setElapsed(s => s + 1), 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const progress = Math.min(elapsed / targetSeconds, 1);
  const strokeDashoffset = CIRCLE_CIRCUMFERENCE * (1 - progress);
  const isOvertime = elapsed > targetSeconds;

  const handleRestart = () => {
    setRunning(false);
    setElapsed(0);
    setTimeout(() => setRunning(true), 50);
  };

  const handleDone = () => {
    setRunning(false);
    onDone(elapsed);
  };

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <div className="glass p-4 flex items-center gap-3">
        <button onClick={onClose} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors">
          <X className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span>{typeIcons[exercise.type]}</span>
            <span className={`text-[10px] font-medium uppercase px-1.5 py-0.5 rounded border ${colorClass}`}>{exercise.type}</span>
            {repeatCount > 0 && (
              <span className="text-[10px] font-medium text-accent bg-accent/10 px-1.5 py-0.5 rounded">
                Repeat #{repeatCount}
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl text-foreground truncate">{exercise.name}</h1>
        </div>
      </div>

      {/* Timer Circle */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <div className="relative w-64 h-64 mb-8">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 260 260">
            <circle
              cx="130" cy="130" r={CIRCLE_RADIUS}
              fill="none"
              stroke="hsl(var(--secondary))"
              strokeWidth="8"
            />
            <circle
              cx="130" cy="130" r={CIRCLE_RADIUS}
              fill="none"
              stroke={isOvertime ? 'hsl(0 72% 51%)' : 'url(#exGoldGradient)'}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={CIRCLE_CIRCUMFERENCE}
              strokeDashoffset={isOvertime ? 0 : strokeDashoffset}
              className="transition-all duration-1000"
            />
            <defs>
              <linearGradient id="exGoldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="hsl(40 95% 55%)" />
                <stop offset="100%" stopColor="hsl(30 85% 65%)" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`font-display text-5xl tabular-nums tracking-wider ${isOvertime ? 'text-destructive' : 'text-foreground'}`}>
              {formatTime(elapsed)}
            </span>
            <span className="text-sm text-muted-foreground mt-1">
              / {formatTime(targetSeconds)}
            </span>
            {isOvertime && (
              <span className="text-xs text-destructive mt-1 font-medium animate-pulse">
                +{formatTime(elapsed - targetSeconds)} overtime
              </span>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6 mb-8">
          <button
            onClick={handleRestart}
            className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
            title="Restart timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <button
            onClick={() => setRunning(!running)}
            className="w-20 h-20 rounded-full bg-gradient-gold flex items-center justify-center text-primary-foreground shadow-gold transition-transform hover:scale-105 active:scale-95"
          >
            {running ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
          </button>
          <button
            onClick={handleDone}
            className="w-14 h-14 rounded-full bg-success/20 flex items-center justify-center text-success hover:bg-success/30 transition-colors"
            title="Mark done"
          >
            <CheckCircle2 className="w-6 h-6" />
          </button>
        </div>

        {/* Exercise Details */}
        <div className="w-full max-w-sm space-y-3">
          <div className="bg-card border border-border rounded-xl p-4">
            <p className="text-sm text-muted-foreground">{exercise.description}</p>
          </div>

          {exercise.cues.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-4">
              <span className="text-xs font-medium text-foreground block mb-2">Key Cues</span>
              <ul className="space-y-1.5">
                {exercise.cues.map((cue, i) => (
                  <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <span className="text-primary font-bold">→</span>
                    {cue}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(exercise.rounds || exercise.restSeconds) && (
            <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
              {exercise.rounds && (
                <div className="text-center flex-1">
                  <div className="font-display text-2xl text-foreground">{exercise.rounds}</div>
                  <div className="text-xs text-muted-foreground">rounds</div>
                </div>
              )}
              {exercise.restSeconds && (
                <div className="text-center flex-1">
                  <div className="font-display text-2xl text-foreground">{exercise.restSeconds}s</div>
                  <div className="text-xs text-muted-foreground">rest</div>
                </div>
              )}
              {exercise.rpe && (
                <div className="text-center flex-1">
                  <div className="font-display text-2xl text-foreground">{exercise.rpe}</div>
                  <div className="text-xs text-muted-foreground">RPE</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Done Button at bottom */}
      <div className="p-4 pb-8">
        <Button
          onClick={handleDone}
          size="lg"
          className="w-full max-w-sm mx-auto block bg-gradient-gold text-primary-foreground font-display text-lg h-14"
        >
          ✅ MARK COMPLETE
        </Button>
      </div>
    </div>
  );
}

export default SessionView;
