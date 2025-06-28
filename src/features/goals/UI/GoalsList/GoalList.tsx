import type { Goal } from "../../../../entities/goal/types";
import { GoalCard } from "../GoalCard";


interface GoalListProps {
  goals: Goal[];
  onAddStep: (goalId: number, value: number, note?: string) => void;
  onEditGoal: (goal: Goal) => void;
  onDeleteGoal: (goalId: number) => void;
  isAddingStep?: boolean;
}

export function GoalList({ goals, onAddStep, onEditGoal, onDeleteGoal, isAddingStep }: GoalListProps) {
  return (
    <ul className="dashboard__goals-list">
      {goals.map(goal => (
        <li key={goal.id} className="dashboard__goals-item">
          <GoalCard
            goal={goal}
            onAddStep={(value, note) => onAddStep(goal.id, value, note)}
            onEditGoal={() => onEditGoal(goal)}
            onDeleteGoal={() => onDeleteGoal(goal.id)}
            isAddingStep={isAddingStep}
          />
        </li>
      ))}
    </ul>
  );
}
