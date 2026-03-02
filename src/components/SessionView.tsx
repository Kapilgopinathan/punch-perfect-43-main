import { useState } from 'react';
import { DaySession, Exercise } from '@/lib/types';
import { ArrowLeft, Clock, Flame, CheckCircle2, Play, Pause, ChevronDown, ChevronUp, RotateCcw, User, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TimerPage from '@/components/TimerPage';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface SessionViewProps {
  session: DaySession;
  onBack: () => void;
  onComplete: () => void;
  onGoToProfile: () => void;
  onResetPlan: () => void;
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

const SessionView = ({ session, onBack, onComplete, onGoToProfile, onResetPlan }: SessionViewProps) => {
  const [completedExercises, setCompletedExercises] = useState<Set<number>>(new Set());
  const [expandedExercise, setExpandedExercise] = useState<number | null>(null);
  const [showTimer, setShowTimer] = useState(false);

  const toggleComplete = (index: number) => {
    setCompletedExercises(prev => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index); else next.add(index);
      return next;
    });
  };

  const allDone = completedExercises.size === session.exercises.length;
  const progress = (completedExercises.size / session.exercises.length) * 100;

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

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header */}
      <div className="sticky top-0 z-40 glass p-4">
        <div className="flex items-center gap-2 mb-3">
          <button onClick={onBack} className="p-1 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-xl text-foreground truncate">{session.title}</h1>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{session.totalMinutes} min</span>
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
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded-lg hover:bg-destructive/10" title="Reset Plan">
                  <RotateCcw className="w-4 h-4" />
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset Training Plan?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will erase all progress and take you back to onboarding. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={onResetPlan} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Reset Everything
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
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
            onToggleComplete={() => toggleComplete(i)}
            onToggleExpand={() => setExpandedExercise(expandedExercise === i ? null : i)}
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

function ExerciseCard({ exercise, index, completed, expanded, onToggleComplete, onToggleExpand }: {
  exercise: Exercise; index: number; completed: boolean; expanded: boolean; onToggleComplete: () => void; onToggleExpand: () => void;
}) {
  const colorClass = typeColors[exercise.type] || typeColors.skill;

  return (
    <div className={`rounded-xl border transition-all ${completed ? 'bg-success/5 border-success/20 opacity-70' : 'bg-card border-border'}`}>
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
          </div>
          <h3 className={`font-medium text-sm ${completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{exercise.name}</h3>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
            <span>{exercise.duration}</span>
            {exercise.rpe && <span>• RPE {exercise.rpe}</span>}
            {exercise.rounds && <span>• {exercise.rounds} rounds</span>}
          </div>
        </div>
        <button onClick={onToggleExpand} className="p-1 text-muted-foreground">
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
          </div>
        </div>
      )}
    </div>
  );
}

export default SessionView;
