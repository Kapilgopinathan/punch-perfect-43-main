export type SkillLevel = 'beginner' | 'intermediate' | 'expert';
export type GoalFocus = 'fitness' | 'skills' | 'weight-loss' | 'power';
export type Equipment = 'none' | 'bag' | 'mitts' | 'ring' | 'gym';

export interface UserProfile {
  id: string;
  name: string;
  avatarColor: string;
  photoUrl?: string;
  skillLevel: SkillLevel;
  planWeeks: number;
  daysPerWeek: number;
  sessionMinutes: number;
  goalFocus: GoalFocus;
  equipment: Equipment[];
  height: number; // cm
  weight: number; // kg
  onboardingComplete: boolean;
  completedSessions: number;
  currentWeek: number;
  currentDay: number;
  streakDays: number;
  createdAt: string;
}

export interface Exercise {
  name: string;
  duration: string;
  type: 'warmup' | 'mobility' | 'skill' | 'conditioning' | 'cooldown' | 'strength';
  description: string;
  cues: string[];
  rpe?: number;
  rounds?: number;
  restSeconds?: number;
}

export interface DaySession {
  day: string;
  title: string;
  totalMinutes: number;
  focus: string;
  exercises: Exercise[];
}

export interface WeekPlan {
  level: SkillLevel;
  weekNumber: number;
  sessions: DaySession[];
}

export interface StrengthExercise {
  name: string;
  sets: number;
  reps: string;
  machine: string;
  rest: string;
  notes: string;
}

export interface StrengthSession {
  title: string;
  focus: string;
  exercises: StrengthExercise[];
}
