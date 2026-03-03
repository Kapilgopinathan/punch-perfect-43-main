import { useState, useRef, useEffect } from 'react';
import { UserProfile } from '@/lib/types';
import { beginnerWeek, intermediateWeek, levelDescriptions, progressionCriteria } from '@/data/trainingData';
import { Flame, Trophy, Clock, Zap, ChevronRight, Calendar, ChevronDown, UserPlus, Camera, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DashboardProps {
  profile: UserProfile;
  profiles: UserProfile[];
  onStartSession: (dayIndex: number) => void;
  onSwitchProfile: (id: string) => void;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
}

const Dashboard = ({ profile, profiles, onStartSession, onSwitchProfile, onUpdateProfile }: DashboardProps) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDark, setIsDark] = useState(() => {
    return !document.documentElement.classList.contains('light');
  });

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.add('light');
      localStorage.setItem('theme', 'light');
    }
  };

  // Sync theme on mount
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light') {
      document.documentElement.classList.add('light');
      setIsDark(false);
    } else {
      document.documentElement.classList.remove('light');
      setIsDark(true);
    }
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      onUpdateProfile({ photoUrl: reader.result as string });
    };
    reader.readAsDataURL(file);
  };
  const weekData = profile.skillLevel === 'beginner' ? beginnerWeek : intermediateWeek;
  const todayIndex = profile.currentDay % weekData.length;
  const todaySession = weekData[todayIndex];
  const levelInfo = levelDescriptions[profile.skillLevel];
  const progression = progressionCriteria[profile.skillLevel];
  const progressPct = progression.sessionsRequired > 0
    ? Math.min(100, (profile.completedSessions / progression.sessionsRequired) * 100)
    : 100;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="p-6 pt-8">
        <div className="flex items-center gap-4">
          {/* Avatar with photo upload */}
          <div className="relative group">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary"
              title="Change profile photo"
            >
              {profile.photoUrl ? (
                <img src={profile.photoUrl} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-white font-display text-xl"
                  style={{ background: `hsl(${profile.avatarColor})` }}
                >
                  {(profile.name || 'F').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-4 h-4 text-white" />
              </div>
            </button>
          </div>

          {/* Name + Profile Switcher */}
          <div className="flex-1 min-w-0" ref={dropdownRef}>
            <p className="text-muted-foreground text-sm">Welcome back,</p>
            <button
              onClick={() => setDropdownOpen(prev => !prev)}
              className="flex items-center gap-1.5 group"
            >
              <h1 className="font-display text-3xl text-foreground truncate">{profile.name || 'Fighter'}</h1>
              <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown */}
            {dropdownOpen && (
              <div className="absolute z-50 mt-2 w-64 bg-card border border-border rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-2 space-y-1">
                  {profiles
                    .filter(p => p.onboardingComplete)
                    .map(p => (
                    <button
                      key={p.id}
                      onClick={() => { onSwitchProfile(p.id); setDropdownOpen(false); }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                        p.id === profile.id
                          ? 'bg-primary/10 border border-primary/30'
                          : 'hover:bg-secondary'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border border-border">
                        {p.photoUrl ? (
                          <img src={p.photoUrl} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <div
                            className="w-full h-full flex items-center justify-center text-white font-display text-sm"
                            style={{ background: `hsl(${p.avatarColor})` }}
                          >
                            {(p.name || 'F').charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">{p.name || 'Fighter'}</div>
                        <div className="text-xs text-muted-foreground capitalize">{p.skillLevel}</div>
                      </div>
                      {p.id === profile.id && (
                        <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="border-t border-border p-2">
                  <button
                    onClick={() => { setDropdownOpen(false); onSwitchProfile('__add__'); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-secondary transition-colors"
                  >
                    <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center">
                      <UserPlus className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">Add Family Member</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-secondary border border-border text-foreground hover:bg-secondary/80 transition-colors"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="w-5 h-5 text-accent" /> : <Moon className="w-5 h-5 text-primary" />}
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="px-6 grid grid-cols-3 gap-3 mb-6">
        <StatCard icon={<Flame className="w-4 h-4 text-accent" />} value={`${profile.streakDays}`} label="Day Streak" />
        <StatCard icon={<Trophy className="w-4 h-4 text-primary" />} value={`${profile.completedSessions}`} label="Sessions" />
        <StatCard icon={<Calendar className="w-4 h-4 text-success" />} value={`Wk ${profile.currentWeek}`} label={`of ${profile.planWeeks}`} />
      </div>

      {/* Level Progress */}
      <div className="px-6 mb-6">
        <div className="bg-gradient-card rounded-xl p-4 border border-border">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className={`text-xs font-medium ${levelInfo.color}`}>{levelInfo.subtitle}</span>
              <h3 className="font-display text-xl text-foreground">{levelInfo.label}</h3>
            </div>
            <div className="text-right">
              <span className="text-sm text-muted-foreground">{Math.round(progressPct)}%</span>
            </div>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-gradient-gold rounded-full transition-all duration-700" style={{ width: `${progressPct}%` }} />
          </div>
          <p className="text-xs text-muted-foreground mt-2">{progression.description}</p>
        </div>
      </div>

      {/* Today's Session */}
      <div className="px-6 mb-6">
        <h2 className="font-display text-2xl text-foreground mb-3">TODAY'S SESSION</h2>
        <button
          onClick={() => onStartSession(todayIndex)}
          className="w-full bg-gradient-card rounded-xl p-5 border border-border hover:border-primary/50 transition-all group text-left"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded">{todaySession.focus}</span>
            <div className="flex items-center gap-1 text-muted-foreground text-sm">
              <Clock className="w-3.5 h-3.5" />
              {todaySession.totalMinutes} min
            </div>
          </div>
          <h3 className="font-display text-2xl text-foreground mb-1">{todaySession.title}</h3>
          <p className="text-sm text-muted-foreground mb-4">{todaySession.day} • {todaySession.exercises.length} exercises</p>
          <div className="flex items-center gap-2 flex-wrap mb-4">
            {['warmup', 'skill', 'conditioning', 'cooldown'].map(type => {
              const count = todaySession.exercises.filter(e => e.type === type || (type === 'skill' && e.type === 'mobility')).length;
              if (count === 0) return null;
              return (
                <span key={type} className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded">
                  {type === 'warmup' ? '🔥' : type === 'skill' ? '🥊' : type === 'conditioning' ? '💪' : '🧊'} {type}
                </span>
              );
            })}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-primary">Start Session</span>
            <ChevronRight className="w-5 h-5 text-primary group-hover:translate-x-1 transition-transform" />
          </div>
        </button>
      </div>

      {/* Week Overview */}
      <div className="px-6">
        <h2 className="font-display text-2xl text-foreground mb-3">THIS WEEK</h2>
        <div className="space-y-2">
          {weekData.map((session, i) => {
            const isToday = i === todayIndex;
            const isCompleted = i < todayIndex;
            return (
              <button
                key={i}
                onClick={() => onStartSession(i)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left ${
                  isToday ? 'bg-primary/10 border border-primary/30' : 'bg-card border border-border hover:border-muted-foreground/30'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-display ${
                  isCompleted ? 'bg-success/20 text-success' : isToday ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'
                }`}>
                  {isCompleted ? '✓' : session.day.slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">{session.title}</div>
                  <div className="text-xs text-muted-foreground">{session.totalMinutes} min • {session.focus}</div>
                </div>
                {isToday && <Zap className="w-4 h-4 text-primary" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="bg-card border border-border rounded-xl p-3 text-center">
      <div className="flex justify-center mb-1">{icon}</div>
      <div className="font-display text-xl text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

export default Dashboard;
