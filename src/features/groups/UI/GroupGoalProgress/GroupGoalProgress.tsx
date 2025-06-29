
import { useState } from "react";
import { useUpdateGroupGoalProgressMutation } from "../../groupsApi";
import './groupprogressform.css'

export function GroupGoalProgress({ groupId, goalId }: { groupId: number; goalId: number }) {
  const [progress, setProgress] = useState(0);
  const [updateProgress, { isLoading }] = useUpdateGroupGoalProgressMutation();

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProgress({ groupId, goalId, progress });
  };

  return (
    <form onSubmit={handleUpdate} className="group-goal-progress-form">
      <input
        type="number"
        value={progress}
        onChange={e => setProgress(Number(e.target.value))}
        min={0}
        placeholder="Ваш прогресс"
      />
      <button type="submit" disabled={isLoading}>Обновить прогресс</button>
    </form>
  );
}