import { useCreateGoalMutation, useAddStepMutation, useUpdateGoalMutation, useDeleteGoalMutation, type CreateGoalPayload } from '../api/goalsApi';
import { PROGRESS_TEMPLATES } from '../../../entities/goal/progressTemplate';
import { formValuesToCreateGoalPayload, formValuesToGoal } from '../helpers/goalFormMapping';
import type { GoalFormValues } from '../UI/GoalForm';

export function useGoalActions() {
  const [createGoal, { isLoading: isCreating }] = useCreateGoalMutation();
  const [addStep, { isLoading: isAddingStep }] = useAddStepMutation();
  const [updateGoal, { isLoading: isUpdating }] = useUpdateGoalMutation();
  const [deleteGoal, { isLoading: isDeleting }] = useDeleteGoalMutation();

  const handleCreateGoal = async (formData: GoalFormValues) => {
    const template = PROGRESS_TEMPLATES.find(t => t.id === formData.progressTemplateId);
    if (!template) {
      alert('Некорректный шаблон прогресса');
      return;
    }
    const goalData: CreateGoalPayload = formValuesToCreateGoalPayload(formData, template);
     console.log('🔍 goalData перед отправкой:', goalData); // << ДОБАВЬ
    console.log('🔍 sphere:', goalData.sphere); // << ДОБАВЬ

    await createGoal(goalData).unwrap();
  };


  const handleUpdateGoal = async (goalId: number, values: GoalFormValues) => {
    try {
      await updateGoal({ goalId, updates: formValuesToGoal(values) }).unwrap();
    } catch (e) {
      alert('Ошибка при изменении цели');
    }
  };

  const handleDeleteGoal = async (goalId: number) => {
    try {
      await deleteGoal(goalId).unwrap();

    } catch (e) {
      alert('Ошибка при удалении цели');
    }
  };

  const handleAddStep = async (goalId: number, value: number, note?: string) => {
    try {
      await addStep({ goalId, value, note }).unwrap();
    } catch (e) {
      alert('Ошибка при добавлении шага');
    }
  };

  return {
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
