import { UserProfile } from '@/lib/types';
import { levelDescriptions, progressionCriteria } from '@/data/trainingData';
import { Trophy, Flame, Target, Calendar, TrendingUp, Shield } from 'lucide-react';

interface ProgressViewProps {
  profile: UserProfile;
}

const ProgressView = ({ profile }: ProgressViewProps) => {
  const levels = ['beginner', 'intermediate', 'expert'] as const;
  const currentLevelIndex = levels.indexOf(profile.skillLevel);

  return (
    <div className="min-h-screen bg-background pb-24 p-6">
      <h1 className="font-display text-3xl text-foreground mb-1">PROGRESS</h1>
      <p className="text-muted-foreground text-sm mb-6">Your journey from beginner to champion.</p>

      {/* Overall Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <Trophy className="w-6 h-6 text-primary mx-auto mb-1" />
          <div className="font-display text-2xl text-foreground">{profile.completedSessions}</div>
          <div className="text-xs text-muted-foreground">Total Sessions</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <Flame className="w-6 h-6 text-accent mx-auto mb-1" />
          <div className="font-display text-2xl text-foreground">{profile.streakDays}</div>
          <div className="text-xs text-muted-foreground">Day Streak</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <Calendar className="w-6 h-6 text-success mx-auto mb-1" />
          <div className="font-display text-2xl text-foreground">{profile.currentWeek}</div>
          <div className="text-xs text-muted-foreground">Current Week</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <Target className="w-6 h-6 text-warning mx-auto mb-1" />
          <div className="font-display text-2xl text-foreground capitalize">{profile.goalFocus}</div>
          <div className="text-xs text-muted-foreground">Goal Focus</div>
        </div>
      </div>

      {/* Level Progression */}
      <h2 className="font-display text-2xl text-foreground mb-3">LEVEL PROGRESSION</h2>
      <div className="space-y-3 mb-6">
        {levels.map((level, i) => {
          const info = levelDescriptions[level];
          const criteria = progressionCriteria[level];
          const isUnlocked = i <= currentLevelIndex;
          const isCurrent = i === currentLevelIndex;
          const progressPct = isCurrent && criteria.sessionsRequired > 0
            ? Math.min(100, (profile.completedSessions / criteria.sessionsRequired) * 100)
            : isUnlocked ? 100 : 0;

          return (
            <div
              key={level}
              className={`rounded-xl border p-4 transition-all ${
                isCurrent ? 'bg-primary/5 border-primary/30' : isUnlocked ? 'bg-card border-border' : 'bg-card/50 border-border/50 opacity-50'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  isCurrent ? 'bg-primary/20' : isUnlocked ? 'bg-success/20' : 'bg-secondary'
                }`}>
                  {isUnlocked ? (
                    <TrendingUp className={`w-5 h-5 ${isCurrent ? 'text-primary' : 'text-success'}`} />
                  ) : (
                    <Shield className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`font-display text-lg ${info.color}`}>{info.label}</span>
                    {isCurrent && <span className="text-[10px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded font-medium">CURRENT</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">{info.description}</p>
                </div>
              </div>
              {criteria.sessionsRequired > 0 && (
                <>
                  <div className="h-1.5 bg-secondary rounded-full overflow-hidden mt-2">
                    <div className="h-full bg-gradient-gold rounded-full transition-all" style={{ width: `${progressPct}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{criteria.description}</p>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Safety Reminders */}
      <h2 className="font-display text-2xl text-foreground mb-3">SAFETY REMINDERS</h2>
      <div className="bg-card border border-border rounded-xl p-4 space-y-3">
        {[
          { title: 'Hands & Wrists', desc: 'Always wrap hands before bag work. Stop if you feel sharp pain in wrists or knuckles.' },
          { title: 'Overtraining', desc: 'Rest days are mandatory. If RPE consistently feels 2+ higher than prescribed, take an extra rest day.' },
          { title: 'Head Safety', desc: 'Never spar without proper supervision and headgear. Shadow boxing is safe — no contact needed for this program.' },
          { title: 'Pain Rule', desc: 'Sharp pain = stop immediately. Dull soreness = normal. If pain persists 48+ hours, consult a professional.' },
        ].map((item, i) => (
          <div key={i}>
            <span className="text-sm font-medium text-foreground">{item.title}</span>
            <p className="text-xs text-muted-foreground">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProgressView;
