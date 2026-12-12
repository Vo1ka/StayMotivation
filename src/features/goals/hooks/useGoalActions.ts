import { useDeleteStepMutation, useCreateGoalMutation, useAddStepMutation, useUpdateGoalMutation, useDeleteGoalMutation, type CreateGoalPayload } from '../api/goalsApi';
import { PROGRESS_TEMPLATES } from '../../../entities/goal/progressTemplate';
import { formValuesToCreateGoalPayload, formValuesToGoal } from '../helpers/goalFormMapping';
import type { GoalFormValues } from '../UI/GoalForm';

export function useGoalActions() {
  const [createGoal, { isLoading: isCreating }] = useCreateGoalMutation();
  const [deleteStep] = useDeleteStepMutation();
  const [addStep, { isLoading: isAddingStep }] = useAddStepMutation();
  const [updateGoal, { isLoading: isUpdating }] = useUpdateGoalMutation();
  const [deleteGoal, { isLoading: isDeleting }] = useDeleteGoalMutation();

  const handleCreateGoal = async (formData: GoalFormValues) => {
    const template = PROGRESS_TEMPLATES.find(t => t.id === formData.progressTemplateId);
    if (!template) {
      throw new Error('Некорректный шаблон прогресса');
    }
    const goalData: CreateGoalPayload = formValuesToCreateGoalPayload(formData, template);

    await createGoal(goalData).unwrap();
  };


  const handleUpdateGoal = async (goalId: number, values: GoalFormValues) => {
    await updateGoal({ goalId, updates: formValuesToGoal(values) }).unwrap();
  };

  const handleDeleteGoal = async (goalId: number) => {
    try {
      await deleteGoal(goalId).unwrap();

    } catch {
      alert('Ошибка при удалении цели');
    }
  };

  const handleAddStep = async (goalId: number, value: number, note?: string) => {
    await addStep({ goalId, value, note }).unwrap();
  };

  const handleDeleteStep = async (stepId: number, goalId: number) => {
    if (!window.confirm('Удалить эту запись из истории?')) return;
    try {
      await deleteStep({ goalId, stepId }).unwrap();
    } catch {
      alert('Не удалось удалить запись. Попробуй ещё раз.');
    }
  };

  return {
    handleDeleteStep,
    handleCreateGoal,
    handleUpdateGoal,
    handleDeleteGoal,
    handleAddStep,
    isCreating,
    isUpdating,
    isDeleting,
    isAddingStep,
  };
}
