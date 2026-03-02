import { ReactNode } from 'react';
import { Home, Dumbbell, TrendingUp, Apple, RotateCcw, User } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

type Tab = 'home' | 'strength' | 'progress' | 'nutrition' | 'profile';

interface AppLayoutProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  onResetPlan: () => void;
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

const AppLayout = ({ activeTab, onTabChange, onResetPlan, onGoToProfile, children }: AppLayoutProps) => {
  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="sticky top-0 z-40 glass flex items-center justify-end gap-2 px-4 py-2">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button className="flex items-center gap-1.5 text-xs text-destructive hover:text-destructive/80 transition-colors px-2 py-1.5 rounded-lg hover:bg-destructive/10">
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Plan
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset Training Plan?</AlertDialogTitle>
              <AlertDialogDescription>
                This will erase all progress and take you back to onboarding. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={onResetPlan} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Reset Everything
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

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
