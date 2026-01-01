import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconArrowLeft,
  IconUsers,
  IconCalendar,
  IconTarget,
  IconPlus,
  IconEdit,
  IconTrash,
  IconDotsVertical,
} from '@tabler/icons-react';

import './TeamGoalDetails.css';
import { useGetTeamGoalQuery, useDeleteTeamGoalMutation } from '../api/teamGoalsApi';
import { AddTeamStepModal } from './AddTeamStepModal';
import { CATEGORY_TRANSLATIONS } from '../../../shared/constants/translations';

export function TeamGoalDetails() {
  const { workspaceId, goalId } = useParams<{ workspaceId: string; goalId: string }>();
  const navigate = useNavigate();

  const [showAddStepModal, setShowAddStepModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const { data: goal, isLoading } = useGetTeamGoalQuery({
    workspaceId: Number(workspaceId),
    goalId: Number(goalId),
  });

  const [deleteGoal, { isLoading: isDeleting }] = useDeleteTeamGoalMutation();

  const handleDelete = async () => {
    if (!confirm('Вы уверены, что хотите удалить эту цель?')) return;

    try {
      await deleteGoal({
        workspaceId: Number(workspaceId),
        goalId: Number(goalId),
      }).unwrap();
      navigate(`/workspace/${workspaceId}/goals`);
    } catch (error) {
      console.error('Failed to delete goal:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="team-goal-details">
        <div className="loading">
          <div className="spinner" />
          <p>Загрузка цели...</p>
        </div>
      </div>
    );
  }

  if (!goal) {
    return (
      <div className="team-goal-details">
        <div className="empty-state">
          <p>Цель не найдена</p>
          <button className="btn-secondary" onClick={() => navigate(-1)}>
            Назад
          </button>
        </div>
      </div>
    );
  }

  const progressColor =
    goal.progress >= 100 ? '#12ef93' : goal.progress >= 50 ? '#fbbf24' : '#6366f1';

  return (
    <>
      <div className="team-goal-details">
        {/* Header */}
        <header className="team-goal-details__header">
          <button className="btn-ghost btn-icon" onClick={() => navigate(-1)}>
            <IconArrowLeft size={20} stroke={1.5} />
          </button>

          <div className="team-goal-details__header-content">
            <div className="team-goal-details__title-row">
              <h1>{goal.title}</h1>
              {goal.category && (
                <span className="category-badge">
                  {CATEGORY_TRANSLATIONS[goal.category] || goal.category}
                </span>
              )}
              {goal.status === 'completed' && (
                <span className="status-badge completed">✓ Завершена</span>
              )}
            </div>
            {goal.description && (
              <p className="team-goal-details__description">{goal.description}</p>
            )}
          </div>

          {/* Actions Menu */}
          <div className="team-goal-details__actions">
            {goal.status === 'active' && (
              <button
                className="btn-primary"
                onClick={() => setShowAddStepModal(true)}
              >
                <IconPlus size={20} stroke={1.5} />
                <span>Добавить прогресс</span>
              </button>
            )}

            <div className="dropdown">
              <button
                className="btn-ghost btn-icon"
                onClick={() => setShowMenu(!showMenu)}
              >
                <IconDotsVertical size={20} stroke={1.5} />
              </button>

              <AnimatePresence>
                {showMenu && (
                  <>
                    <div
                      className="dropdown-backdrop"
                      onClick={() => setShowMenu(false)}
                    />
                    <motion.div
                      className="dropdown-menu"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <button className="dropdown-item">
                        <IconEdit size={18} stroke={1.5} />
                        <span>Редактировать</span>
                      </button>
                      <button
                        className="dropdown-item danger"
                        onClick={handleDelete}
                        disabled={isDeleting}
                      >
                        <IconTrash size={18} stroke={1.5} />
                        <span>{isDeleting ? 'Удаление...' : 'Удалить'}</span>
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Progress Section */}
        <section className="team-goal-details__progress">
          <div className="progress-card">
            <div className="progress-card__header">
              <div className="progress-card__title">
                <IconTarget size={20} stroke={1.5} />
                <span>Прогресс</span>
              </div>
              <span className="progress-card__value">
                {goal.currentValue} / {goal.targetValue}
              </span>
            </div>

            <div className="progress-bar-large">
              <motion.div
                className="progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(goal.progress, 100)}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                style={{ background: progressColor }}
              />
            </div>

            <div className="progress-card__footer">
              <span className="progress-percent">{Math.round(goal.progress)}%</span>
              {goal.progress >= 100 && (
                <span className="completed-badge">✓ Цель достигнута!</span>
              )}
            </div>
          </div>
        </section>

        {/* Meta Info */}
        <section className="team-goal-details__meta">
          <div className="meta-grid">
            {/* Owner */}
            {goal.owner && (
              <div className="meta-card">
                <span className="meta-card__label">Ответственный</span>
                <div className="meta-card__value">
                  {goal.owner.avatarUrl ? (
                    <img
                      src={goal.owner.avatarUrl}
                      alt={goal.owner.name}
                      className="avatar"
                    />
                  ) : (
                    <div className="avatar avatar-placeholder">
                      {goal.owner.name?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                  <span>{goal.owner.name}</span>
                </div>
              </div>
            )}

            {/* Created */}
            <div className="meta-card">
              <span className="meta-card__label">Создана</span>
              <div className="meta-card__value">
                <IconCalendar size={18} stroke={1.5} />
                <span>{new Date(goal.createdAt).toLocaleDateString('ru-RU')}</span>
              </div>
            </div>

            {/* Contributors */}
            <div className="meta-card">
              <span className="meta-card__label">Участников</span>
              <div className="meta-card__value">
                <IconUsers size={18} stroke={1.5} />
                <span>{goal.contributors.length}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Contributors Section */}
        <section className="team-goal-details__section">
          <h2>Участники ({goal.contributors.length})</h2>
          <div className="contributors-list">
            {goal.contributors.map((contributor) => (
              <div key={contributor.userId} className="contributor-card">
                <div className="contributor-card__user">
                  {contributor.user.avatarUrl ? (
                    <img
                      src={contributor.user.avatarUrl}
                      alt={contributor.user.name}
                      className="avatar"
                    />
                  ) : (
                    <div className="avatar avatar-placeholder">
                      {contributor.user.name?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                  <span className="contributor-card__name">
                    {contributor.user.name}
                  </span>
                </div>
                <div className="contributor-card__stats">
                  <span className="contribution">+{contributor.contribution}</span>
                  <div
                    className="contribution-bar"
                    style={{
                      width: `${(contributor.contribution / goal.targetValue) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Steps History */}
        <section className="team-goal-details__section">
  <h2>История активности ({goal.steps?.length || 0})</h2>
  {!goal.steps || goal.steps.length === 0 ? (
    <div className="empty-state-small">
      <p>Пока нет активности</p>
    </div>
  ) : (
    <div className="steps-timeline">
      {goal.steps.map((step) => (
        <div key={step.id} className="step-item">
          <div className="step-item__avatar">
            {step.user.avatarUrl ? (
              <img src={step.user.avatarUrl} alt={step.user.name} />
            ) : (
              <div className="avatar-placeholder">
                {step.user.name?.[0]?.toUpperCase() || '?'}
              </div>
            )}
          </div>
          <div className="step-item__content">
            <div className="step-item__header">
              <span className="step-item__user">{step.user.name}</span>
              <span className="step-item__value">+{step.value}</span>
            </div>
            {step.note && <p className="step-item__note">{step.note}</p>}
            <span className="step-item__time">
              {new Date(step.createdAt).toLocaleString('ru-RU', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>
      ))}
    </div>
  )}
</section>
      </div>

      {/* Add Step Modal */}
      <AnimatePresence>
        {showAddStepModal && (
          <AddTeamStepModal
            goal={goal}
            onClose={() => setShowAddStepModal(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
