import { UserProfile } from '@/lib/types';
import { Droplets, Beef, Flame, Apple, AlertTriangle } from 'lucide-react';

interface NutritionViewProps {
  profile: UserProfile;
}

const NutritionView = ({ profile }: NutritionViewProps) => {
  // Basic calorie estimation (Mifflin-St Jeor for males as default assumption)
  const bmr = 10 * profile.weight + 6.25 * profile.height - 5 * 28 + 5; // age assumed 28
  const activityMultiplier = profile.daysPerWeek >= 4 ? 1.55 : profile.daysPerWeek >= 3 ? 1.45 : 1.35;
  const tdee = Math.round(bmr * activityMultiplier);
  const goalCalories = profile.goalFocus === 'weight-loss' ? tdee - 400 : profile.goalFocus === 'power' ? tdee + 300 : tdee;
  const proteinG = Math.round(profile.weight * (profile.goalFocus === 'power' ? 2.2 : 1.8));
  const waterL = Math.round((profile.weight * 0.033 + 0.5) * 10) / 10;

  const meals = [
    { time: 'Pre-Training (1-2h before)', items: ['Oatmeal with banana & honey', 'Or: Toast with peanut butter', 'Water: 500ml'], macros: '45g carbs, 15g protein' },
    { time: 'Post-Training (within 30min)', items: ['Protein shake with fruit', 'Or: Greek yogurt with berries', 'Water: 500ml'], macros: '30g protein, 30g carbs' },
    { time: 'Main Meal', items: ['Chicken/fish with rice & vegetables', 'Or: Lean beef stir-fry with noodles', 'Mixed salad on the side'], macros: '40g protein, 50g carbs, 15g fat' },
    { time: 'Snack', items: ['Mixed nuts & dried fruit', 'Or: Protein bar', 'Or: Boiled eggs with avocado'], macros: '15g protein, 20g fat' },
  ];

  return (
    <div className="min-h-screen bg-background pb-24 p-6">
      <h1 className="font-display text-3xl text-foreground mb-1">NUTRITION</h1>
      <p className="text-muted-foreground text-sm mb-6">Fuel your fight. Personalized to your profile.</p>

      {/* Macro Targets */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <MacroCard icon={<Flame className="w-5 h-5 text-accent" />} value={`${goalCalories}`} unit="kcal" label="Daily Target" />
        <MacroCard icon={<Beef className="w-5 h-5 text-primary" />} value={`${proteinG}g`} unit="" label="Protein" />
        <MacroCard icon={<Droplets className="w-5 h-5 text-ring" />} value={`${waterL}L`} unit="" label="Water" />
      </div>

      {/* Meal Templates */}
      <h2 className="font-display text-2xl text-foreground mb-3">MEAL TEMPLATES</h2>
      <div className="space-y-3 mb-6">
        {meals.map((meal, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Apple className="w-4 h-4 text-primary" />
              <span className="font-display text-lg text-foreground">{meal.time}</span>
            </div>
            <ul className="space-y-1 mb-2">
              {meal.items.map((item, j) => (
                <li key={j} className="text-sm text-muted-foreground">• {item}</li>
              ))}
            </ul>
            <span className="text-xs text-primary bg-primary/10 px-2 py-1 rounded">{meal.macros}</span>
          </div>
        ))}
      </div>

      {/* Hydration Guide */}
      <h2 className="font-display text-2xl text-foreground mb-3">HYDRATION</h2>
      <div className="bg-card border border-border rounded-xl p-4 mb-6">
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>• <span className="text-foreground font-medium">Before training:</span> 500ml water 1-2 hours prior</li>
          <li>• <span className="text-foreground font-medium">During training:</span> 200-300ml every 15-20 minutes</li>
          <li>• <span className="text-foreground font-medium">After training:</span> 500ml within 30 minutes</li>
          <li>• <span className="text-foreground font-medium">Daily total:</span> {waterL}L minimum (more on training days)</li>
        </ul>
      </div>

      {/* Disclaimer */}
      <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 flex gap-3">
        <AlertTriangle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-foreground mb-1">Not Medical Advice</p>
          <p className="text-xs text-muted-foreground">
            This nutrition guidance is for general informational purposes only. Consult a registered dietitian or healthcare professional before making significant dietary changes, especially if you have medical conditions, food allergies, or specific nutritional needs.
          </p>
        </div>
      </div>
    </div>
  );
};

function MacroCard({ icon, value, unit, label }: { icon: React.ReactNode; value: string; unit: string; label: string }) {
  return (
    <div className="bg-card border border-border rounded-xl p-3 text-center">
      <div className="flex justify-center mb-1">{icon}</div>
      <div className="font-display text-xl text-foreground">{value}<span className="text-sm text-muted-foreground">{unit}</span></div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

export default NutritionView;
