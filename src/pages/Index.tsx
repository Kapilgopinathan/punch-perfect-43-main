import { useState } from 'react';
import { useMultiProfile } from '@/hooks/useMultiProfile';
import { beginnerWeek, intermediateWeek } from '@/data/trainingData';
import Onboarding from '@/components/Onboarding';
import Dashboard from '@/components/Dashboard';
import SessionView from '@/components/SessionView';
import NutritionView from '@/components/NutritionView';
import StrengthView from '@/components/StrengthView';
import ProgressView from '@/components/ProgressView';
import ProfilePage from '@/components/ProfilePage';
import ProfileEditPage from '@/components/ProfileEditPage';
import AppLayout from '@/components/AppLayout';

type Tab = 'home' | 'strength' | 'progress' | 'nutrition' | 'profile';

const Index = () => {
  const { profile, profiles, updateProfile, completeSession, resetProfile, addProfile, switchProfile, deleteProfile } = useMultiProfile();
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [activeSessionIndex, setActiveSessionIndex] = useState<number | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);

  if (!profile.onboardingComplete) {
    return <Onboarding onComplete={updateProfile} />;
  }

  const weekData = profile.skillLevel === 'beginner' ? beginnerWeek : intermediateWeek;

  const handleResetPlan = () => {
    resetProfile();
    setActiveSessionIndex(null);
    setActiveTab('home');
  };

  const handleGoToProfile = () => {
    setActiveSessionIndex(null);
    setActiveTab('profile');
  };

  if (activeTab === 'profile' && editingProfile) {
    return (
      <ProfileEditPage
        profile={profile}
        onSave={(updates) => {
          updateProfile(updates);
          setEditingProfile(false);
        }}
        onCancel={() => setEditingProfile(false)}
      />
    );
  }

  if (activeTab === 'profile') {
    return (
      <ProfilePage
        profile={profile}
        profiles={profiles}
        onSwitch={(id) => { switchProfile(id); setActiveTab('home'); }}
        onAdd={() => { addProfile(); }}
        onDelete={deleteProfile}
        onBack={() => setActiveTab('home')}
        onEdit={() => setEditingProfile(true)}
      />
    );
  }

  if (activeSessionIndex !== null) {
    const session = weekData[activeSessionIndex];
    return (
      <SessionView
        session={session}
        onBack={() => setActiveSessionIndex(null)}
        onComplete={() => {
          completeSession();
          setActiveSessionIndex(null);
        }}
        onGoToProfile={handleGoToProfile}
        onResetPlan={handleResetPlan}
      />
    );
  }

  return (
    <AppLayout activeTab={activeTab} onTabChange={setActiveTab} onResetPlan={handleResetPlan} onGoToProfile={handleGoToProfile}>
      {activeTab === 'home' && (
        <Dashboard
          profile={profile}
          profiles={profiles}
          onStartSession={setActiveSessionIndex}
          onSwitchProfile={(id) => {
            if (id === '__add__') { addProfile(); }
            else { switchProfile(id); }
          }}
          onUpdateProfile={updateProfile}
        />
      )}
      {activeTab === 'strength' && <StrengthView />}
      {activeTab === 'progress' && <ProgressView profile={profile} />}
      {activeTab === 'nutrition' && <NutritionView profile={profile} />}
    </AppLayout>
  );
};

export default Index;
