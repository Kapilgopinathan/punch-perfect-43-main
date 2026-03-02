import { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '@/lib/types';

const PROFILES_KEY = 'boxing-profiles';
const ACTIVE_KEY = 'boxing-active-profile';

const AVATAR_COLORS = [
  '40 95% 55%',   // gold
  '0 72% 51%',    // red
  '142 71% 45%',  // green
  '220 70% 55%',  // blue
  '280 65% 55%',  // purple
  '15 85% 55%',   // orange
];

function generateId() {
  return Math.random().toString(36).substring(2, 10);
}

function getDefaultProfile(): UserProfile {
  return {
    id: generateId(),
    name: '',
    avatarColor: AVATAR_COLORS[0],
    skillLevel: 'beginner',
    planWeeks: 8,
    daysPerWeek: 3,
    sessionMinutes: 35,
    goalFocus: 'fitness',
    equipment: ['none'],
    height: 175,
    weight: 75,
    onboardingComplete: false,
    completedSessions: 0,
    currentWeek: 1,
    currentDay: 0,
    streakDays: 0,
    createdAt: new Date().toISOString(),
  };
}

export function useMultiProfile() {
  const [profiles, setProfiles] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem(PROFILES_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
    // Migrate old single profile
    const oldProfile = localStorage.getItem('boxing-profile');
    if (oldProfile) {
      const parsed = JSON.parse(oldProfile);
      const migrated = { ...getDefaultProfile(), ...parsed, id: generateId(), avatarColor: AVATAR_COLORS[0], createdAt: new Date().toISOString() };
      return [migrated];
    }
    return [getDefaultProfile()];
  });

  const [activeId, setActiveId] = useState<string>(() => {
    const saved = localStorage.getItem(ACTIVE_KEY);
    if (saved) return saved;
    const profilesSaved = localStorage.getItem(PROFILES_KEY);
    if (profilesSaved) return JSON.parse(profilesSaved)[0]?.id || '';
    const oldProfile = localStorage.getItem('boxing-profile');
    if (oldProfile) return '';
    return profiles[0]?.id || '';
  });

  // Ensure activeId is valid
  const profile = profiles.find(p => p.id === activeId) || profiles[0];

  useEffect(() => {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    if (profile) {
      localStorage.setItem(ACTIVE_KEY, profile.id);
    }
  }, [profile]);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfiles(prev => prev.map(p => p.id === profile.id ? { ...p, ...updates } : p));
  }, [profile.id]);

  const completeSession = useCallback(() => {
    setProfiles(prev => prev.map(p => p.id === profile.id ? {
      ...p,
      completedSessions: p.completedSessions + 1,
      currentDay: p.currentDay + 1,
      streakDays: p.streakDays + 1,
    } : p));
  }, [profile.id]);

  const resetProfile = useCallback(() => {
    const fresh = getDefaultProfile();
    setProfiles(prev => prev.map(p => p.id === profile.id ? { ...fresh, id: p.id, avatarColor: p.avatarColor } : p));
  }, [profile.id]);

  const addProfile = useCallback(() => {
    const newP = getDefaultProfile();
    newP.avatarColor = AVATAR_COLORS[profiles.length % AVATAR_COLORS.length];
    setProfiles(prev => [...prev, newP]);
    setActiveId(newP.id);
    return newP;
  }, [profiles.length]);

  const switchProfile = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const deleteProfile = useCallback((id: string) => {
    if (profiles.length <= 1) return;
    setProfiles(prev => {
      const next = prev.filter(p => p.id !== id);
      if (id === activeId) setActiveId(next[0].id);
      return next;
    });
  }, [profiles.length, activeId]);

  return {
    profile,
    profiles,
    updateProfile,
    completeSession,
    resetProfile,
    addProfile,
    switchProfile,
    deleteProfile,
  };
}
