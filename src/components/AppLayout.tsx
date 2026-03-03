import { ReactNode } from 'react';
import { Home, Dumbbell, TrendingUp, Apple, User } from 'lucide-react';

type Tab = 'home' | 'strength' | 'progress' | 'nutrition' | 'profile';

interface AppLayoutProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  onGoToProfile: () => void;
  children: ReactNode;
}

const tabs: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: 'home', label: 'Train', icon: <Home className="w-5 h-5" /> },
  { id: 'strength', label: 'Strength', icon: <Dumbbell className="w-5 h-5" /> },
  { id: 'progress', label: 'Progress', icon: <TrendingUp className="w-5 h-5" /> },
  { id: 'nutrition', label: 'Nutrition', icon: <Apple className="w-5 h-5" /> },
  { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
];

const AppLayout = ({ activeTab, onTabChange, onGoToProfile, children }: AppLayoutProps) => {
  return (
    <div className="min-h-screen bg-background">
      {children}

      <nav className="fixed bottom-0 left-0 right-0 z-50 glass border-t border-border">
        <div className="flex max-w-lg mx-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => tab.id === 'profile' ? onGoToProfile() : onTabChange(tab.id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-3 px-2 transition-colors ${
                activeTab === tab.id ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              {tab.icon}
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default AppLayout;
