import { useState, useMemo } from 'react';
import { useGetGoalsQuery } from '../api/goalsApi';
import { useGoalActions } from '../hooks/useGoalActions';
import { goalToFormValues } from '../helpers/goalFormMapping';
import { GoalList } from './GoalsList/GoalList';
import { Modal } from '../../../shared/components/Modal/Modal';
import type { Sphere } from '../../../entities/spheres/types';
import type { Goal } from '../../../entities/goal/types';
import './GoalsSection.css';
import GoalForm, { type GoalFormValues } from './GoalForm';

type GoalFilter = 'all' | 'active' | 'completed';

interface GoalsSectionProps {
  activeSphere: Sphere | null;
}

export default function GoalsSection({ activeSphere }: GoalsSectionProps) {
  // Data
  const { data: goals = [] } = useGetGoalsQuery();
  
  // Actions
  const {
    handleDeleteStep,
    handleCreateGoal,
    handleUpdateGoal,
    handleDeleteGoal,
    handleAddStep,
    isCreating,
    isUpdating,
    isDeleting,
    isAddingStep,
  } = useGoalActions();

  // Local state
  const [goalFilter, setGoalFilter] = useState<GoalFilter>('all');
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Filtered goals
  const filteredGoals = useMemo(() => {
    let result = goals;

    // Filter by sphere
    if (activeSphere) {
      result = result.filter(goal => goal.sphere === activeSphere);
    }

    // Filter by status
    if (goalFilter !== 'all') {
      result = result.filter(goal => {
        const current = (goal.steps ?? []).reduce(
          (sum, step) => sum + Number(step.value ?? 0), 
          0
        );
        const isCompleted = current >= (goal.targetValue ?? Infinity);
        
        return goalFilter === 'completed' ? isCompleted : !isCompleted;
      });
    }

    return result;
  }, [goals, activeSphere, goalFilter]);

  // Handlers
  const handleEdit = (goal: Goal) => {
    setEditingGoal(goal);
  };

  const handleCloseEdit = () => {
    setEditingGoal(null);
  };

  const handleConfirmEdit = async (values: GoalFormValues) => {
    if (!editingGoal) return;
    await handleUpdateGoal(editingGoal.id, values);
    setEditingGoal(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmId) return;
    await handleDeleteGoal(deleteConfirmId);
    setDeleteConfirmId(null);
  };

  const handleCancelDelete = () => {
    setDeleteConfirmId(null);
  };

  return (
    <section className="goals-section">
      {/* Header */}
      <div className="goals-section__header">
        <h2 className="goals-section__title">🎯 Мои цели</h2>
        <button
          className="goals-section__create-btn"
          onClick={() => setShowCreateForm(!showCreateForm)}
          aria-expanded={showCreateForm}
        >
          {showCreateForm ? '✕ Закрыть' : '+ Создать цель'}
        </button>
      </div>

      {/* Create Form (collapsible) */}
      {showCreateForm && (
        <div className="goals-section__create-form">
          <GoalForm
            initialValues={activeSphere ? { sphere: activeSphere } : undefined}
            key={activeSphere ?? 'all'}
            onCreate={async (values) => {
              await handleCreateGoal(values);
              setShowCreateForm(false);
            }}
            isLoading={isCreating}
          />
        </div>
      )}

      {/* Filters */}
      <div className="goals-section__filters" role="group" aria-label="Фильтр целей">
        {(['all', 'active', 'completed'] as const).map((filter) => (
          <button
            key={filter}
            className={`goals-section__filter-btn ${
              goalFilter === filter ? 'goals-section__filter-btn--active' : ''
            }`}
            onClick={() => setGoalFilter(filter)}
            aria-pressed={goalFilter === filter}
            type="button"
          >
            {filter === 'all' ? 'Все' : filter === 'active' ? 'Активные' : 'Завершённые'}
          </button>
        ))}
      </div>

      {/* Goals List */}
      <GoalList
        goals={filteredGoals}
        onDeleteStep={handleDeleteStep}
        onAddStep={handleAddStep}
        onEditGoal={handleEdit}
        onDeleteGoal={setDeleteConfirmId}
        isAddingStep={isAddingStep}
      />

      {/* Empty state */}
      {filteredGoals.length === 0 && (
        <div className="goals-section__empty">
          <span className="goals-section__empty-icon">🎯</span>
          <p className="goals-section__empty-text">
            {activeSphere 
              ? `Нет целей в сфере "${activeSphere}"`
              : 'Пока нет целей'
            }
          </p>
          <button
            className="goals-section__empty-btn"
            onClick={() => setShowCreateForm(true)}
          >
            Создать первую цель
          </button>
        </div>
      )}

      {/* Edit Modal */}
      {editingGoal && (
        <Modal onClose={handleCloseEdit} title="Редактировать цель">
          <GoalForm
            key={editingGoal.id}
            onCreate={handleConfirmEdit}
            isLoading={isUpdating}
            initialValues={goalToFormValues(editingGoal)}
            submitLabel="Сохранить изменения"
          />
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <Modal onClose={handleCancelDelete} title="Удалить цель?">
          <div className="goals-section__delete-modal">
            <p className="goals-section__delete-text">
              Это действие нельзя будет отменить. Все шаги и прогресс будут удалены.
            </p>
            <div className="goals-section__delete-actions">
              <button
                className="goals-section__delete-confirm"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Удаление...' : 'Удалить'}
              </button>
              <button
                className="goals-section__delete-cancel"
                onClick={handleCancelDelete}
                disabled={isDeleting}
              >
                Отмена
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
