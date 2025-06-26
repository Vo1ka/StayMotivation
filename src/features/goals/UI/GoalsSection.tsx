import { useEffect, useState } from 'react';
import useGoals from '../hooks/useGoals';
import { GoalCard } from './GoalCard';
import type { Goal, ProgressTemplate } from '../../../entities/goal/types';
import GoalForm, { type GoalFormValues } from './GoalForm';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../app/store';
import './GoalsSection.css'
import { SPHERES, type Sphere } from '../../../entities/spheres/types';
import { PROGRESS_TEMPLATES } from '../../../entities/goal/progressTemplate';
type CreateGoalPayload = Omit<GoalFormValues, "subtasks"> & {
  subtasks?: { title: string }[];
  progressType: string;
  userId: string | undefined;
};
interface GoalsSectionProps {
  activeSphere: Sphere | null;
  // можно добавить еще пропсы если надо
}

type GoalFilter = "all" | "active" | "completed";

export default function GoalsSection({ activeSphere }: GoalsSectionProps) {
  const user = useSelector((state: RootState) => state.auth.user);
  const goalsFromServer = useGoals();
  const [goals, setGoals] = useState<Goal[]>([]);

  useEffect(() => {
    setGoals(goalsFromServer);
  }, [goalsFromServer]);

  const [goalFilter, setGoalFilter] = useState<GoalFilter>("all");

  const sphereFilteredGoals = activeSphere
    ? goals.filter(goal => goal.sphere === activeSphere)
    : goals;

  const filteredGoals = sphereFilteredGoals.filter((goal) => {
  const current = (goal.steps ?? []).reduce((sum, s) => sum + Number(s.progressValue ?? 0), 0);
    if (goalFilter === "active") return current < goal.targetValue;
    if (goalFilter === "completed") return current >= goal.targetValue;
    return true;
  });

  const [congratsGoalIds, setCongratsGoalIds] = useState<string[]>([]);
  const [prevCompletedGoalIds, setPrevCompletedGoalIds] = useState<string[]>([]);

  useEffect(() => {
   const completedNow = goals
        .filter(goal => (goal.steps ?? []).reduce((s, st) => s + st.progressValue, 0) >= goal.targetValue)
        .map(goal => goal.id);


    const justCompleted = completedNow.filter(id => !prevCompletedGoalIds.includes(id));
    if (justCompleted.length > 0) {
      setCongratsGoalIds(justCompleted);
      setPrevCompletedGoalIds(completedNow);
    }
  }, [goals]);

  useEffect(() => {
    if (congratsGoalIds.length > 0) {
      const timeout = setTimeout(() => setCongratsGoalIds([]), 3000);
      return () => clearTimeout(timeout);
    }
  }, [congratsGoalIds]);

  async function createGoalApi(
    goalData: CreateGoalPayload
  ) {
    const token = localStorage.getItem("motivate_jwt");
    const response = await fetch("http://localhost:3000/goals", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(goalData),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(err || "Ошибка при создании цели");
    }

    return response.json(); // Возвращает созданную цель
  }


    async function handleCreateGoal(formData: GoalFormValues) {
      const template = PROGRESS_TEMPLATES.find(t => t.id === formData.progressTemplateId);
      if (!template) {
        alert('Нужно выбрать корректный шаблон');
        return;
      }
      try {
        const newGoal = await createGoalApi({
          ...formData,
          title: formData.title,
          description: formData.description,
          privacy: formData.privacy,
          targetValue: Number(formData.targetValue), // Явно преобразуем в число
          userId: user?.id,
          progressType: template.type,
          });
        setGoals(prev => [...prev, newGoal]);
      } catch (e) {
        alert('Ошибка при создании цели: ' + (e as Error).message);
      }
    }


  async function addStepApi(goalId: string, stepValue: number, note?: string) {
  const token = localStorage.getItem('motivate_jwt');
  const response = await fetch(`http://localhost:3000/goals/${goalId}/steps`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ value: stepValue, note }),
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Ошибка при добавлении шага');
  }
  return response.json(); // Возвращает новый шаг с id, датой и значением
  }

  const handleAddStep = async (goalId: string, stepValue: number, note?: string) => {
    try {
      const newStep = await addStepApi(goalId, stepValue, note);

      setGoals(prevGoals =>
          prevGoals.map(goal =>
            goal.id === goalId
              ? {
                  ...goal,
                  steps: [...(goal.steps ?? []), newStep],  // <- важное исправление
                }
                  : goal
            )
      );

      // Проверка, достигнута ли цель после добавления шага
      const updatedGoal = goals.find(g => g.id === goalId);
      const totalProgress = (updatedGoal?.steps ?? []).reduce(
          (sum, s) => sum + s.progressValue,
          0
        ) + stepValue;


      if (totalProgress >= (updatedGoal?.targetValue ?? Infinity)) {
        // Триггерить анимацию завершенной цели (например, добавляем goalId к congratsGoalIds)
        setCongratsGoalIds(prev => [...prev, goalId]);
        // Тут же можно вызвать другие эффекты, например обновление ачивок или feed
      }

    } catch (error: any) {
      alert('Ошибка при добавлении прогресса: ' + error.message);
    }
  };


  return (
    <section className="dashboard__section dashboard__goals">
      <div className="dashboard__section-header">
        <h2 className="dashboard__section-title">
          {activeSphere
            ? `Мои цели / ${SPHERES.find(s => s.id === activeSphere)?.name}`
            : 'Мои цели'}
        </h2>
      </div>
      <GoalForm onCreate={handleCreateGoal} />
      <div className="goals__filters">
        <button
          className={goalFilter === "all" ? "active" : ""}
          onClick={() => setGoalFilter("all")}
        >
          Все
        </button>
        <button
          className={goalFilter === "active" ? "active" : ""}
          onClick={() => setGoalFilter("active")}
        >
          Активные
        </button>
        <button
          className={goalFilter === "completed" ? "active" : ""}
          onClick={() => setGoalFilter("completed")}
        >
          Завершённые
        </button>
      </div>
      <ul className="dashboard__goals-list">
        {filteredGoals.map(goal => (
          <li className="dashboard__goals-item" key={goal.id}>
            <GoalCard
              goal={goal}
              onAddStep={stepValue => handleAddStep(goal.id, stepValue)}
              completedNow={congratsGoalIds.includes(goal.id)}
            />
          </li>
        ))}
        {filteredGoals.length === 0 && (
          <div style={{ color: '#999', padding: '16px' }}>
            Нет целей по выбранным фильтрам
          </div>
        )}
      </ul>
    </section>
  );
}
