import { UserProfile } from '@/lib/types';
import { levelDescriptions, progressionCriteria } from '@/data/trainingData';
import { User, Plus, Trash2, ChevronRight, Ruler, Weight, Flame, Trophy, Calendar, Target, Zap, Pencil, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface ProfilePageProps {
  profile: UserProfile;
  profiles: UserProfile[];
  onSwitch: (id: string) => void;
  onAdd: () => void;
  onDelete: (id: string) => void;
  onBack: () => void;
  onEdit: () => void;
  onResetPlan: () => void;
}

const goalLabels: Record<string, string> = {
  fitness: 'Fitness', skills: 'Skills', 'weight-loss': 'Weight Loss', power: 'Power',
};

const ProfilePage = ({ profile, profiles, onSwitch, onAdd, onDelete, onBack, onEdit, onResetPlan }: ProfilePageProps) => {
  const levelInfo = levelDescriptions[profile.skillLevel];
  const progression = progressionCriteria[profile.skillLevel];
  const progressPct = progression.sessionsRequired > 0
    ? Math.min(100, (profile.completedSessions / progression.sessionsRequired) * 100)
    : 100;

  const initials = (profile.name || 'U').slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 glass p-4 flex items-center gap-3">
        <button onClick={onBack} className="text-muted-foreground hover:text-foreground transition-colors">
          <ChevronRight className="w-5 h-5 rotate-180" />
        </button>
        <h1 className="font-display text-2xl text-foreground">PROFILE</h1>
      </div>

      {/* Avatar & Name */}
      <div className="flex flex-col items-center pt-8 pb-6">
        <div className="relative">
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-display overflow-hidden"
            style={{ backgroundColor: `hsl(${profile.avatarColor} / 0.2)`, color: `hsl(${profile.avatarColor})` }}
          >
            {profile.photoUrl ? (
              <img src={profile.photoUrl} alt={profile.name} className="w-full h-full object-cover" />
            ) : (
              initials
            )}
          </div>
        </div>
        <h2 className="font-display text-3xl text-foreground mt-4">{profile.name || 'Fighter'}</h2>
        <span className={`text-sm font-medium mt-1 ${levelInfo.color}`}>{levelInfo.label}</span>
        <Button
          onClick={onEdit}
          variant="outline"
          size="sm"
          className="mt-3 gap-1.5 text-primary border-primary/30 hover:bg-primary/10"
        >
          <Pencil className="w-3.5 h-3.5" /> Edit Profile
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="px-6 grid grid-cols-2 gap-3 mb-6">
        <InfoCard icon={<Ruler className="w-4 h-4 text-primary" />} label="Height" value={`${profile.height} cm`} />
        <InfoCard icon={<Weight className="w-4 h-4 text-primary" />} label="Weight" value={`${profile.weight} kg`} />
        <InfoCard icon={<Target className="w-4 h-4 text-accent" />} label="Goal" value={goalLabels[profile.goalFocus] || profile.goalFocus} />
        <InfoCard icon={<Calendar className="w-4 h-4 text-success" />} label="Plan" value={`${profile.planWeeks} weeks`} />
        <InfoCard icon={<Flame className="w-4 h-4 text-accent" />} label="Streak" value={`${profile.streakDays} days`} />
        <InfoCard icon={<Trophy className="w-4 h-4 text-primary" />} label="Sessions" value={`${profile.completedSessions}`} />
      </div>

      {/* Level Progress */}
      <div className="px-6 mb-4">
        <div className="bg-gradient-card rounded-xl p-4 border border-border">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display text-xl text-foreground">LEVEL PROGRESS</h3>
            <span className="text-sm text-muted-foreground">{Math.round(progressPct)}%</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-gradient-gold rounded-full transition-all duration-700" style={{ width: `${progressPct}%` }} />
          </div>
          <p className="text-xs text-muted-foreground mt-2">{progression.description}</p>
        </div>
      </div>

      {/* Reset Plan — applies only to current profile */}
      <div className="px-6 mb-8">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-destructive/20 bg-destructive/5 text-destructive hover:bg-destructive/10 hover:border-destructive/40 transition-all">
              <RotateCcw className="w-4 h-4" />
              <span className="font-display text-base">RESET {(profile.name || 'Fighter').toUpperCase()}'S TRAINING PLAN</span>
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset {profile.name || 'Fighter'}'s Training Plan?</AlertDialogTitle>
              <AlertDialogDescription>
                All saved progress for <strong>{profile.name || 'Fighter'}</strong> will be lost. This will erase their sessions, streaks, and level progress, and take them back to onboarding. Other family profiles will not be affected. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={onResetPlan} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Reset {profile.name || 'Fighter'}'s Plan
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* Family Profiles */}
      <div className="px-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-2xl text-foreground">FAMILY PROFILES</h3>
          <Button variant="ghost" size="sm" onClick={onAdd} className="text-primary hover:text-primary/80 gap-1">
            <Plus className="w-4 h-4" /> Add
          </Button>
        </div>

        <div className="space-y-2">
          {profiles.map(p => {
            const isActive = p.id === profile.id;
            const pInitials = (p.name || 'U').slice(0, 2).toUpperCase();
            return (
              <button
                key={p.id}
                onClick={() => onSwitch(p.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                  isActive ? 'bg-primary/10 border-2 border-primary/30' : 'bg-card border border-border hover:border-muted-foreground/30'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-display shrink-0"
                  style={{ backgroundColor: `hsl(${p.avatarColor} / 0.2)`, color: `hsl(${p.avatarColor})` }}
                >
                  {pInitials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">{p.name || 'New Fighter'}</div>
                  <div className="text-xs text-muted-foreground capitalize">{p.skillLevel} • {p.completedSessions} sessions</div>
                </div>
                {isActive && <Zap className="w-4 h-4 text-primary shrink-0" />}
                {!isActive && profiles.length > 1 && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button onClick={e => e.stopPropagation()} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded-lg hover:bg-destructive/10">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Profile?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently remove {p.name || 'this profile'} and all their progress.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onDelete(p.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

function InfoCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-card border border-border rounded-xl p-3">
      <div className="flex items-center gap-2 mb-1">{icon}<span className="text-xs text-muted-foreground">{label}</span></div>
      <div className="font-display text-lg text-foreground">{value}</div>
    </div>
  );
}

export default ProfilePage;
