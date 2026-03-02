import { useState, useRef } from 'react';
import { UserProfile, SkillLevel, GoalFocus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  ChevronLeft, Camera, User, Target, Trophy,
  Flame, Zap, Dumbbell, Calendar, Timer,
} from 'lucide-react';

interface ProfileEditPageProps {
  profile: UserProfile;
  onSave: (updates: Partial<UserProfile>) => void;
  onCancel: () => void;
}

const ProfileEditPage = ({ profile, onSave, onCancel }: ProfileEditPageProps) => {
  const [name, setName] = useState(profile.name);
  const [level, setLevel] = useState<SkillLevel>(profile.skillLevel);
  const [goal, setGoal] = useState<GoalFocus>(profile.goalFocus);
  const [weeks, setWeeks] = useState(profile.planWeeks);
  const [daysPerWeek, setDaysPerWeek] = useState(profile.daysPerWeek);
  const [sessionMin, setSessionMin] = useState(profile.sessionMinutes);
  const [height, setHeight] = useState(profile.height);
  const [weight, setWeight] = useState(profile.weight);
  const [photoUrl, setPhotoUrl] = useState(profile.photoUrl || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    onSave({
      name,
      skillLevel: level,
      goalFocus: goal,
      planWeeks: weeks,
      daysPerWeek,
      sessionMinutes: sessionMin,
      height,
      weight,
      photoUrl: photoUrl || undefined,
    });
  };

  const initials = (name || 'U').slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 glass p-4 flex items-center gap-3">
        <button onClick={onCancel} className="text-muted-foreground hover:text-foreground transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display text-2xl text-foreground flex-1">EDIT PROFILE</h1>
        <Button onClick={handleSave} size="sm" className="bg-gradient-gold text-primary-foreground font-display tracking-wider">
          SAVE
        </Button>
      </div>

      {/* Avatar / Photo */}
      <div className="flex flex-col items-center pt-8 pb-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handlePhotoUpload}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="relative w-28 h-28 rounded-full overflow-hidden border-2 border-primary/40 group focus:outline-none focus:ring-2 focus:ring-primary mb-3"
        >
          {photoUrl ? (
            <img src={photoUrl} alt={name} className="w-full h-full object-cover" />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-3xl font-display"
              style={{ backgroundColor: `hsl(${profile.avatarColor} / 0.2)`, color: `hsl(${profile.avatarColor})` }}
            >
              {initials}
            </div>
          )}
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Camera className="w-6 h-6 text-white" />
          </div>
        </button>
        <span className="text-sm text-muted-foreground">Tap to change photo</span>
      </div>

      <div className="px-6 space-y-8">
        {/* Name */}
        <Section title="NAME">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Your name"
            className="w-full bg-secondary border border-border rounded-lg px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
          />
        </Section>

        {/* Experience Level */}
        <Section title="EXPERIENCE LEVEL">
          <div className="space-y-3">
            <LevelCard selected={level === 'beginner'} onClick={() => setLevel('beginner')} icon={<User />} title="Beginner" desc="New to boxing. Learning stance, guard, and basic punches." />
            <LevelCard selected={level === 'intermediate'} onClick={() => setLevel('intermediate')} icon={<Target />} title="Intermediate" desc="Know the basics. Ready for combos, defense, and bag work." />
            <LevelCard selected={level === 'expert'} onClick={() => setLevel('expert')} icon={<Trophy />} title="Expert" desc="Experienced. Advanced strategy, counters, and peak conditioning." />
          </div>
        </Section>

        {/* Goal */}
        <Section title="YOUR GOAL">
          <div className="grid grid-cols-2 gap-3">
            <GoalCard selected={goal === 'fitness'} onClick={() => setGoal('fitness')} icon={<Flame />} title="Fitness" />
            <GoalCard selected={goal === 'skills'} onClick={() => setGoal('skills')} icon={<Target />} title="Skills" />
            <GoalCard selected={goal === 'weight-loss'} onClick={() => setGoal('weight-loss')} icon={<Zap />} title="Weight Loss" />
            <GoalCard selected={goal === 'power'} onClick={() => setGoal('power')} icon={<Dumbbell />} title="Power" />
          </div>
        </Section>

        {/* Schedule */}
        <Section title="SCHEDULE">
          <div className="space-y-6">
            <SelectField label="Plan Duration" icon={<Calendar className="w-4 h-4" />} value={weeks} options={[4, 8, 12, 16, 24]} labels={['4 wk', '8 wk', '12 wk', '16 wk', '24 wk']} onChange={setWeeks} />
            <SelectField label="Days per Week" icon={<Timer className="w-4 h-4" />} value={daysPerWeek} options={[2, 3, 4, 5]} labels={['2 days', '3 days', '4 days', '5 days']} onChange={setDaysPerWeek} />
            <SelectField label="Session Length" icon={<Zap className="w-4 h-4" />} value={sessionMin} options={[20, 30, 35, 45, 60]} labels={['20 min', '30 min', '35 min', '45 min', '60 min']} onChange={setSessionMin} />
          </div>
        </Section>

        {/* Body Metrics */}
        <Section title="BODY METRICS">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Height (cm)</label>
              <input
                type="number"
                value={height}
                onChange={e => setHeight(Number(e.target.value))}
                className="w-full bg-secondary border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Weight (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={e => setWeight(Number(e.target.value))}
                className="w-full bg-secondary border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
              />
            </div>
          </div>
        </Section>

        {/* Save Button (bottom) */}
        <Button onClick={handleSave} size="lg" className="w-full bg-gradient-gold text-primary-foreground font-display text-xl h-14 animate-pulse-gold">
          SAVE CHANGES
        </Button>
      </div>
    </div>
  );
};

/* ---------- Sub-components ---------- */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-display text-lg text-muted-foreground mb-3">{title}</h3>
      {children}
    </div>
  );
}

function LevelCard({ selected, onClick, icon, title, desc }: { selected: boolean; onClick: () => void; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <button
      onClick={onClick}
      className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
        selected ? 'border-primary bg-primary/10 shadow-gold' : 'border-border bg-card hover:border-muted-foreground/30'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${selected ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'}`}>{icon}</div>
        <div>
          <div className="font-display text-xl text-foreground">{title}</div>
          <div className="text-sm text-muted-foreground">{desc}</div>
        </div>
      </div>
    </button>
  );
}

function GoalCard({ selected, onClick, icon, title }: { selected: boolean; onClick: () => void; icon: React.ReactNode; title: string }) {
  return (
    <button
      onClick={onClick}
      className={`p-5 rounded-lg border-2 flex flex-col items-center gap-2 transition-all ${
        selected ? 'border-primary bg-primary/10 shadow-gold' : 'border-border bg-card hover:border-muted-foreground/30'
      }`}
    >
      <div className={`${selected ? 'text-primary' : 'text-muted-foreground'}`}>{icon}</div>
      <span className="font-display text-lg text-foreground">{title}</span>
    </button>
  );
}

function SelectField({ label, icon, value, options, labels, onChange }: { label: string; icon: React.ReactNode; value: number; options: number[]; labels: string[]; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">{icon} {label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt, i) => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              value === opt ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            {labels[i]}
          </button>
        ))}
      </div>
    </div>
  );
}

export default ProfileEditPage;
