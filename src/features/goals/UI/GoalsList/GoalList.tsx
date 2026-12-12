import type { Goal } from "../../../../entities/goal/types";
import { GoalCard } from "../GoalCard";

interface GoalListProps {
  goals: Goal[];
  onAddStep: (goalId: number, value: number, note?: string) => Promise<void>;
  onEditGoal: (goal: Goal) => void;
  onDeleteGoal: (goalId: number) => void;
  onDeleteStep?: (stepId: number, goalId: number) => void; // << ДОБАВЛЕНО
  isAddingStep?: boolean;
}

export function GoalList({ 
  goals, 
  onAddStep, 
  onEditGoal, 
  onDeleteGoal,
  onDeleteStep, // << ДОБАВЛЕНО
  isAddingStep 
}: GoalListProps) {
  return (
    <ul className="dashboard__goals-list">
      {goals.map(goal => (
        <li key={goal.id} className="dashboard__goals-item">
          <GoalCard
            goal={goal}
            onAddStep={onAddStep} // << FIX: просто передаём как есть
            onEditGoal={onEditGoal}
            onDeleteGoal={onDeleteGoal}
            onDeleteStep={onDeleteStep} // << ДОБАВЛЕНО
            isAddingStep={isAddingStep}
          />
        </li>
      ))}
    </ul>
  );
}
