import { strengthSessions } from '@/data/trainingData';
import { useState } from 'react';
import { Dumbbell, Clock, ChevronDown, ChevronUp, TrendingUp, AlertCircle } from 'lucide-react';

const StrengthView = () => {
  const [expandedSession, setExpandedSession] = useState<number>(0);

  return (
    <div className="min-h-screen bg-background pb-24 p-6">
      <h1 className="font-display text-3xl text-foreground mb-1">STRENGTH</h1>
      <p className="text-muted-foreground text-sm mb-6">Supplement your boxing with machine-based strength work. 2-3x per week.</p>

      {/* Progressive Overload */}
      <div className="bg-card border border-border rounded-xl p-4 mb-6">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          <span className="font-display text-lg text-foreground">PROGRESSIVE OVERLOAD</span>
        </div>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li>• Increase weight by 2.5-5kg when you complete all sets at the top of the rep range</li>
          <li>• If you can't hit the bottom of the rep range, reduce weight by 10%</li>
          <li>• Track your weights — consistency beats intensity</li>
          <li>• Rest at least 48 hours between strength sessions</li>
        </ul>
      </div>

      {/* Sessions */}
      <div className="space-y-3 mb-6">
        {strengthSessions.map((session, i) => (
          <div key={i} className="bg-card border border-border rounded-xl overflow-hidden">
            <button
              onClick={() => setExpandedSession(expandedSession === i ? -1 : i)}
              className="w-full p-4 flex items-center gap-3 text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center">
                <Dumbbell className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-display text-lg text-foreground">{session.title}</h3>
                <p className="text-xs text-muted-foreground">{session.focus} • {session.exercises.length} exercises</p>
              </div>
              {expandedSession === i ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
            </button>

            {expandedSession === i && (
              <div className="border-t border-border px-4 pb-4">
                <div className="space-y-3 pt-3">
                  {session.exercises.map((ex, j) => (
                    <div key={j} className="flex items-start gap-3 p-3 bg-secondary/50 rounded-lg">
                      <span className="text-xs font-medium text-muted-foreground mt-0.5 w-5">{j + 1}</span>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-foreground">{ex.name}</div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                          <span>{ex.sets} × {ex.reps}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{ex.rest}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{ex.notes}</p>
                        <span className="text-[10px] text-primary bg-primary/10 px-1.5 py-0.5 rounded mt-1 inline-block">{ex.machine}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Safety Note */}
      <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 flex gap-3">
        <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-foreground mb-1">Safety First</p>
          <p className="text-xs text-muted-foreground">
            Always warm up before strength training. Use proper form — if unsure, start light and ask gym staff. Stop immediately if you feel sharp pain. Strength training should complement, not replace, your boxing recovery days.
          </p>
        </div>
      </div>
    </div>
  );
};

export default StrengthView;
