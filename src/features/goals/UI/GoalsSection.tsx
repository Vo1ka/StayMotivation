import { useState, useMemo } from 'react';
import { GoalCard } from './GoalCard';
import GoalForm, { type GoalFormValues } from './GoalForm';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../app/store';
import './GoalsSection.css';
import { SPHERES, type Sphere } from '../../../entities/spheres/types';
import { PROGRESS_TEMPLATES } from '../../../entities/goal/progressTemplate';

import {
  useGetGoalsQuery,
  useCreateGoalMutation,
  useAddStepMutation,
} from '../api/goalsApi';
import type { Goal } from '../../../entities/goal/types';
import type { SubTask } from '../../../entities/goal/subtasks/types';

type GoalFilter = 'all' | 'active' | 'completed';

interface GoalsSectionProps {
  activeSphere: Sphere | null;
};

export default function GoalsSection({ activeSphere }: GoalsSectionProps) {
  const user = useSelector((state: RootState) => state.auth.user);

  const {
    data: goals = [],
    isLoading,
    error,
  } = useGetGoalsQuery();

  const [createGoal, { isLoading: isCreating }] = useCreateGoalMutation();
  const [addStep, { isLoading: isAddingStep }] = useAddStepMutation();

  const [goalFilter, setGoalFilter] = useState<GoalFilter>('all');

  // Фильтрация по сфере и статусу
  const filteredGoals = useMemo(() => {
    let result = goals;
    if (activeSphere) {
      result = result.filter(goal => goal.sphere === activeSphere);
    }
    return result.filter(goal => {
      const current = (goal.steps ?? []).reduce((sum, s) => sum + Number(s.value ?? 0), 0);
      if (goalFilter === 'active') return current < (goal.targetValue ?? Infinity);
      if (goalFilter === 'completed') return current >= (goal.targetValue ?? Infinity);
      return true;
    });
  }, [goals, activeSphere, goalFilter]);

  // Создание цели
  async function handleCreateGoal(formData: GoalFormValues) {
    const template = PROGRESS_TEMPLATES.find(t => t.id === formData.progressTemplateId);
    if (!template) {
      alert('Нужно выбрать корректный шаблон');
      return;
    }

    if (!user?.id) {
      alert('Пользователь не авторизован');
      return;
    }

    try {
      const goalData: Partial<Goal> = {
        title: formData.title.trim(),
        description: formData.description?.trim(),
        privacy: formData.privacy,
        targetValue: Number(formData.targetValue),
        userId: Number(user.id),
        progressType: template.type,
        sphere: formData.sphere,
      };

      if (formData.subtasks?.length) {
        goalData.subtasks = formData.subtasks
          .filter(subtask => subtask.title.trim())
          .map(subtask => ({
            id: -1,
            goalId: -1,
            title: subtask.title.trim(),
            completed: false,
            isFlagged: false,
            flagReason: null,
          } as SubTask));
      }

      await createGoal(goalData).unwrap();
    } catch (e) {
      console.error('Ошибка при создании цели:', e);
      alert(`Ошибка при создании цели: ${e instanceof Error ? e.message : 'Неизвестная ошибка'}`);
    }
  }

  // Добавление шага
  async function handleAddStep(goalId: number, stepValue: number, note?: string) {
    try {
      await addStep({ goalId, value: stepValue, note }).unwrap();
      // RTK Query сам обновит цели и steps!
    } catch (e: any) {
      alert('Ошибка при добавлении прогресса: ' + (e.message || ''));
    }
  }

  return (
     <section className="dashboard__section dashboard__goals dark">
      <div className="dashboard__section-header">
        <h2 className="dashboard__section-title">
          {activeSphere
            ? `Мои цели / ${SPHERES.find((s) => s.id === activeSphere)?.name}`
            : "Мои цели"}
        </h2>
      </div>

      <GoalForm onCreate={handleCreateGoal} isLoading={isCreating} />

      <div className="goals__filters" role="group" aria-label="Фильтр целей">
        {(["all", "active", "completed"] as const).map((filterKey) => {
          const label =
            filterKey === "all"
              ? "Все"
              : filterKey === "active"
              ? "Активные"
              : "Завершённые";
          return (
            <button
              key={filterKey}
              className={`goals__filter-button ${
                goalFilter === filterKey ? "active" : ""
              }`}
              onClick={() => setGoalFilter(filterKey)}
              aria-pressed={goalFilter === filterKey}
              type="button"
            >
              {label}
            </button>
          );
        })}
      </div>

      {isLoading && (
        <div className="goals__loading" role="status" aria-live="polite">
          Загрузка целей...
        </div>
      )}

      {error && (
        <div className="goals__error" role="alert">
          Ошибка загрузки целей
        </div>
      )}

      <ul className="dashboard__goals-list">
        {filteredGoals.length > 0 ? (
          filteredGoals.map((goal) => (
            <li className="dashboard__goals-item" key={goal.id}>
              <GoalCard
                goal={goal}
                onAddStep={(stepValue, note) =>
                  handleAddStep(goal.id, stepValue, note)
                }
                isAddingStep={isAddingStep}
              />
            </li>
          ))
        ) : (
          !isLoading && (
            <div className="goals__empty-message" role="status" aria-live="polite">
              Нет целей по выбранным фильтрам
            </div>
          )
        )}
      </ul>
    </section>

  )
};
