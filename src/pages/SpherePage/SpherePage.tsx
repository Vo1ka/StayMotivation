import { useParams } from "react-router-dom";
import { GoalCard } from "../../features/goals/UI/GoalCard";
import GoalForm, { type GoalFormValues } from "../../features/goals/UI/GoalForm";
import { SPHERES, type Sphere } from "../../entities/spheres/types";
import {
  useGetGoalsQuery,
  useCreateGoalMutation,
  useAddStepMutation,
  type CreateGoalPayload
} from "../../features/goals/api/goalsApi";
import { PROGRESS_TEMPLATES } from "../../entities/goal/progressTemplate";
import "./SpherePage.css";

export default function SpherePage() {
  const { sphereId } = useParams<{ sphereId: Sphere }>();
  const sphere = SPHERES.find((s) => s.id === sphereId);

  // Запрос целей ТОЛЬКО по выбранной сфере
  const {
    data: goals = [],
    isLoading,
    error,
    refetch
  } = useGetGoalsQuery({ sphere: sphereId });

  const [createGoal, { isLoading: isCreating }] = useCreateGoalMutation();
  const [addStep] = useAddStepMutation();

  // Создаём цель только для этой сферы
  const handleCreateGoal = async (formData: GoalFormValues) => {
    const template = PROGRESS_TEMPLATES.find(t => t.id === formData.progressTemplateId);
    if (!template || !sphereId) {
      alert('Ошибка: не определена сфера или шаблон прогресса!');
      return;
    }
    const goalData: CreateGoalPayload = {
      ...formData,
      sphere: sphereId,
      subtasks: formData.subtasks?.map(sub => ({ title: sub.title })),
      progressType: template.type,
    };
    await createGoal(goalData).unwrap();
    refetch();
  };

  // Добавляем шаг только к целям этой сферы
  const handleAddStep = async (goalId: number, value: number, note?: string) => {
    try {
      await addStep({ goalId, value, note }).unwrap();
      refetch();
    } catch (e: any) {
      alert("Ошибка при добавлении прогресса: " + (e.message || e));
    }
  };

  return (
    <div className="sphere-page">
      <h1>
        {sphere?.icon} {sphere?.name}
      </h1>
      <p className="sphere-page__desc">
        Цели в сфере <b>{sphere?.name}</b>:
      </p>
      <GoalForm
        onCreate={handleCreateGoal}
        isLoading={isCreating}
        initialValues={{ sphere: sphereId as Sphere }}
        disableSphereSelect
      />
      {isLoading && <div>Загрузка целей...</div>}
      {error && <div style={{ color: "red" }}>Ошибка загрузки целей</div>}
      <ul className="sphere-page__goals-list">
        {goals.map((goal) => (
          <li key={goal.id}>
            <GoalCard
              goal={goal}
              onAddStep={(stepValue) => handleAddStep(goal.id, stepValue)}
            />
          </li>
        ))}
        {goals.length === 0 && !isLoading && (
          <div className="sphere-page__empty">
            Нет целей в этой сфере — начните с первой!
          </div>
        )}
      </ul>
    </div>
  );
}
