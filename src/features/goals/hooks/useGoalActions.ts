import { useCreateGoalMutation, useAddStepMutation, useUpdateGoalMutation, useDeleteGoalMutation } from '../api/goalsApi';
import { PROGRESS_TEMPLATES } from '../../../entities/goal/progressTemplate';;
import { formValuesToGoal } from '../helpers/goalFormMapping';
import type { GoalFormValues } from '../UI/GoalForm';

export function useGoalActions(userId: number | undefined) {
  const [createGoal, { isLoading: isCreating }] = useCreateGoalMutation();
  const [addStep, { isLoading: isAddingStep }] = useAddStepMutation();
  const [updateGoal, { isLoading: isUpdating }] = useUpdateGoalMutation();
  const [deleteGoal, { isLoading: isDeleting }] = useDeleteGoalMutation();

  const handleCreateGoal = async (formData: GoalFormValues) => {
    const template = PROGRESS_TEMPLATES.find(t => t.id === formData.progressTemplateId);
    if (!template) {
      alert('Нужно выбрать корректный шаблон');
      return;
    }
    if (!userId) {
      alert('Пользователь не авторизован');
      return;
    }
    try {
      const goalData = {
        ...formValuesToGoal(formData),
        userId,
        progressType: template.type,
      };
      await createGoal(goalData).unwrap();
    } catch (e) {
      alert('Ошибка при создании цели');
    }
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
