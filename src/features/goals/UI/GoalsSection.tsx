import { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useGetGoalsQuery } from '../api/goalsApi';
import GoalForm from './GoalForm';
import { Modal } from '../../../shared/components/Modal/Modal';
import type { RootState } from '../../../app/store';
import type { Sphere } from '../../../entities/spheres/types';
import type { Goal } from '../../../entities/goal/types';
import { goalToFormValues } from '../helpers/goalFormMapping';
import { useGoalActions } from '../hooks/useGoalActions';
import { GoalList } from './GoalsList/GoalList';
import './GoalsSection.css'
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

  const {
    handleCreateGoal,
    handleUpdateGoal,
    handleDeleteGoal,
    handleAddStep,
    isCreating,
    isUpdating,
    isDeleting,
    isAddingStep,
  } = useGoalActions(user?.id);

  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [goalFilter, setGoalFilter] = useState<GoalFilter>('all');

  const filteredGoals = useMemo(() => {
    let result = goals;
    if (activeSphere) result = result.filter(goal => goal.sphere === activeSphere);
    return result.filter(goal => {
      const current = (goal.steps ?? []).reduce((sum, s) => sum + Number(s.value ?? 0), 0);
      if (goalFilter === 'active') return current < (goal.targetValue ?? Infinity);
      if (goalFilter === 'completed') return current >= (goal.targetValue ?? Infinity);
      return true;
    });
  }, [goals, activeSphere, goalFilter]);

  return (
    <section className="dashboard__section dashboard__goals dark">
      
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
      <GoalList
        goals={filteredGoals}
        onAddStep={handleAddStep}
        onEditGoal={setEditingGoal}
        onDeleteGoal={setDeleteConfirmId}
        isAddingStep={isAddingStep}
      />
      {editingGoal && (
        <Modal onClose={() => setEditingGoal(null)} title="Редактировать цель">
          <GoalForm
            onCreate={async (values) => {
              await handleUpdateGoal(editingGoal.id, values);
              setEditingGoal(null);
            }}
            isLoading={isUpdating}
            initialValues={goalToFormValues(editingGoal)}
            submitLabel='Внести изменения'
          />
        </Modal>
      )}
      {deleteConfirmId && (
        <Modal onClose={() => setDeleteConfirmId(null)}>
          <div className="delete-goal-modal">
            <h3>Удалить цель?</h3>
            <button
              onClick={async () => {
                await handleDeleteGoal(deleteConfirmId);
                setDeleteConfirmId(null);
              }}
              disabled={isDeleting}
            >
              Удалить
            </button>
            <button onClick={() => setDeleteConfirmId(null)}>Отмена</button>
          </div>
        </Modal>
      )}
    </section>
  );
}
