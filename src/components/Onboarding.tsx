import { useState } from 'react';
import { UserProfile, SkillLevel, GoalFocus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Flame, Target, Zap, Trophy, Dumbbell, Timer, Calendar, ChevronRight, ChevronLeft, User } from 'lucide-react';
import heroImage from '@/assets/hero-boxing.jpg';

interface OnboardingProps {
  onComplete: (updates: Partial<UserProfile>) => void;
}

const steps = ['welcome', 'name', 'level', 'goal', 'schedule', 'body'] as const;
type Step = typeof steps[number];

const Onboarding = ({ onComplete }: OnboardingProps) => {
  const [step, setStep] = useState<Step>('welcome');
  const [name, setName] = useState('');
  const [level, setLevel] = useState<SkillLevel>('beginner');
  const [goal, setGoal] = useState<GoalFocus>('fitness');
  const [weeks, setWeeks] = useState(8);
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [sessionMin, setSessionMin] = useState(35);
  const [height, setHeight] = useState(175);
  const [weight, setWeight] = useState(75);

  const currentIndex = steps.indexOf(step);
  const next = () => setStep(steps[currentIndex + 1]);
  const prev = () => setStep(steps[currentIndex - 1]);

  const finish = () => {
    onComplete({
      name,
      skillLevel: level,
      goalFocus: goal,
      planWeeks: weeks,
      daysPerWeek,
      sessionMinutes: sessionMin,
      height,
      weight,
      onboardingComplete: true,
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Progress bar */}
      {step !== 'welcome' && (
        <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-secondary">
          <div
            className="h-full bg-gradient-gold transition-all duration-500"
            style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
          />
        </div>
      )}

      {step === 'welcome' && (
        <div className="relative flex-1 flex flex-col">
          <div className="absolute inset-0">
            <img src={heroImage} alt="Boxing ring" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/30" />
          </div>
          <div className="relative flex-1 flex flex-col justify-end p-6 pb-12 max-w-lg mx-auto w-full">
            <h1 className="font-display text-6xl sm:text-7xl leading-none text-gradient-gold mb-3">
              FIGHT<br />READY
            </h1>
            <p className="text-foreground/70 text-lg mb-8 max-w-xs">
              Your personal boxing coach. One session a day. From fundamentals to championship level.
            </p>
            <Button onClick={next} size="lg" className="w-full bg-gradient-gold text-primary-foreground font-display text-xl tracking-wider h-14 animate-pulse-gold">
              START YOUR JOURNEY
            </Button>
          </div>
        </div>
      )}

      {step === 'name' && (
        <StepContainer title="WHAT'S YOUR NAME?" subtitle="Let's make this personal." onBack={prev}>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Your name"
            className="w-full bg-secondary border border-border rounded-lg px-4 py-4 text-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
            autoFocus
          />
          <Button onClick={next} disabled={!name.trim()} size="lg" className="w-full bg-gradient-gold text-primary-foreground font-display text-lg h-12 mt-6">
            CONTINUE <ChevronRight className="ml-2 w-5 h-5" />
          </Button>
        </StepContainer>
      )}

      {step === 'level' && (
        <StepContainer title="YOUR EXPERIENCE" subtitle="Where are you in your boxing journey?" onBack={prev}>
          <div className="space-y-3">
            <LevelCard selected={level === 'beginner'} onClick={() => setLevel('beginner')} icon={<User />} title="Beginner" desc="New to boxing. Learning stance, guard, and basic punches." />
            <LevelCard selected={level === 'intermediate'} onClick={() => setLevel('intermediate')} icon={<Target />} title="Intermediate" desc="Know the basics. Ready for combos, defense, and bag work." />
            <LevelCard selected={level === 'expert'} onClick={() => setLevel('expert')} icon={<Trophy />} title="Expert" desc="Experienced. Advanced strategy, counters, and peak conditioning." />
          </div>
          <Button onClick={next} size="lg" className="w-full bg-gradient-gold text-primary-foreground font-display text-lg h-12 mt-6">
            CONTINUE <ChevronRight className="ml-2 w-5 h-5" />
          </Button>
        </StepContainer>
      )}

      {step === 'goal' && (
        <StepContainer title="YOUR GOAL" subtitle="What drives you?" onBack={prev}>
          <div className="grid grid-cols-2 gap-3">
            <GoalCard selected={goal === 'fitness'} onClick={() => setGoal('fitness')} icon={<Flame />} title="Fitness" />
            <GoalCard selected={goal === 'skills'} onClick={() => setGoal('skills')} icon={<Target />} title="Skills" />
            <GoalCard selected={goal === 'weight-loss'} onClick={() => setGoal('weight-loss')} icon={<Zap />} title="Weight Loss" />
            <GoalCard selected={goal === 'power'} onClick={() => setGoal('power')} icon={<Dumbbell />} title="Power" />
          </div>
          <Button onClick={next} size="lg" className="w-full bg-gradient-gold text-primary-foreground font-display text-lg h-12 mt-6">
            CONTINUE <ChevronRight className="ml-2 w-5 h-5" />
          </Button>
        </StepContainer>
      )}

      {step === 'schedule' && (
        <StepContainer title="YOUR SCHEDULE" subtitle="We'll build your plan around your life." onBack={prev}>
          <div className="space-y-6">
            <SelectField label="Plan Duration" icon={<Calendar className="w-4 h-4" />} value={weeks} options={[4, 8, 12, 16, 24]} labels={['4 weeks', '8 weeks', '12 weeks', '16 weeks', '24 weeks']} onChange={setWeeks} />
            <SelectField label="Days per Week" icon={<Timer className="w-4 h-4" />} value={daysPerWeek} options={[2, 3, 4, 5]} labels={['2 days', '3 days', '4 days', '5 days']} onChange={setDaysPerWeek} />
            <SelectField label="Session Length" icon={<Zap className="w-4 h-4" />} value={sessionMin} options={[20, 30, 35, 45, 60]} labels={['20 min', '30 min', '35 min', '45 min', '60 min']} onChange={setSessionMin} />
          </div>
          <Button onClick={next} size="lg" className="w-full bg-gradient-gold text-primary-foreground font-display text-lg h-12 mt-6">
            CONTINUE <ChevronRight className="ml-2 w-5 h-5" />
          </Button>
        </StepContainer>
      )}

      {step === 'body' && (
        <StepContainer title="ABOUT YOU" subtitle="For personalized nutrition guidance." onBack={prev}>
          <div className="space-y-6">
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Height (cm)</label>
              <input type="number" value={height} onChange={e => setHeight(Number(e.target.value))} className="w-full bg-secondary border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Weight (kg)</label>
              <input type="number" value={weight} onChange={e => setWeight(Number(e.target.value))} className="w-full bg-secondary border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans" />
            </div>
          </div>
          <Button onClick={finish} size="lg" className="w-full bg-gradient-gold text-primary-foreground font-display text-xl h-14 mt-8 animate-pulse-gold">
            LET'S FIGHT 🥊
          </Button>
        </StepContainer>
      )}
    </div>
  );
};

function StepContainer({ title, subtitle, children, onBack }: { title: string; subtitle: string; children: React.ReactNode; onBack?: () => void }) {
  return (
    <div className="flex-1 flex flex-col p-6 pt-12 max-w-lg mx-auto w-full animate-slide-up">
      {onBack && (
        <button onClick={onBack} className="flex items-center gap-1 text-muted-foreground mb-6 hover:text-foreground transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
      )}
      <h2 className="font-display text-4xl text-foreground mb-1">{title}</h2>
      <p className="text-muted-foreground mb-8">{subtitle}</p>
      <div className="flex-1">{children}</div>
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

export default Onboarding;
