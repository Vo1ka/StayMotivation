import { useState } from 'react';
import { motion } from 'framer-motion';
import { IconUsers, IconPlus } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import type { TeamGoal } from '../../../entities/workspace/types';
import './TeamGoalCard.css';
import { AddTeamStepModal } from './AddTeamStepModal';

interface TeamGoalCardProps {
  goal: TeamGoal;
}

export function TeamGoalCard({ goal }: TeamGoalCardProps) {
  const [showAddStepModal, setShowAddStepModal] = useState(false);
  const navigate = useNavigate();
  const { workspaceId } = useParams<{ workspaceId: string }>();

  const progressColor =
    goal.progress >= 100 ? '#12ef93' : goal.progress >= 50 ? '#fbbf24' : '#6366f1';

  const handleClick = () => {
    navigate(`/workspace/${workspaceId}/goals/${goal.id}`);
  };

  const handleAddStep = (e: React.MouseEvent) => {
    e.stopPropagation(); // Останавливаем всплытие события, чтобы не открывалась детальная страница
    setShowAddStepModal(true);
  };

  return (
    <>
      <motion.div
        className="team-goal-card"
        onClick={handleClick} // ← ДОБАВЛЯЕМ onClick
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2 }}
      >
        {/* Header */}
        <div className="team-goal-card__header">
          <div className="team-goal-card__title-row">
            <h3 className="team-goal-card__title">{goal.title}</h3>
            {goal.category && (
              <span className="team-goal-card__category">{goal.category}</span>
            )}
          </div>
          {goal.description && (
            <p className="team-goal-card__description">{goal.description}</p>
          )}
        </div>

        {/* Progress */}
        <div className="team-goal-card__progress">
          <div className="team-goal-card__progress-header">
            <span className="team-goal-card__progress-label">Прогресс</span>
            <span className="team-goal-card__progress-value">
              {goal.currentValue} / {goal.targetValue}
            </span>
          </div>
          <div className="progress-bar">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(goal.progress, 100)}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              style={{ background: progressColor }}
            />
          </div>
          <div className="team-goal-card__progress-footer">
            <span className="team-goal-card__progress-percent">
              {Math.round(goal.progress)}%
            </span>
            {goal.progress >= 100 && (
              <span className="team-goal-card__completed-badge">✓ Выполнено</span>
            )}
          </div>
        </div>

        {/* Contributors */}
        <div className="team-goal-card__contributors">
          <div className="team-goal-card__contributors-header">
            <IconUsers size={16} stroke={1.5} />
            <span>{goal.contributorsCount} участников</span>
          </div>
          <div className="avatar-stack">
            {goal.contributors.slice(0, 5).map((contributor) => (
              <div
                key={contributor.userId}
                className="avatar-stack__item"
                title={contributor.user.name}
              >
                {contributor.user.avatarUrl ? (
                  <img src={contributor.user.avatarUrl} alt={contributor.user.name} />
                ) : (
                  <div className="avatar-placeholder">
                    {contributor.user.name?.[0]?.toUpperCase() || '?'}
                  </div>
                )}
              </div>
            ))}
            {goal.contributorsCount > 5 && (
              <div className="avatar-stack__item avatar-stack__more">
                +{goal.contributorsCount - 5}
              </div>
            )}
          </div>
        </div>

        {/* Owner */}
        {goal.owner && (
          <div className="team-goal-card__owner">
            <span className="team-goal-card__owner-label">Владелец</span>
            <div className="team-goal-card__owner-info">
              {goal.owner.avatarUrl ? (
                <img
                  src={goal.owner.avatarUrl}
                  alt={goal.owner.name}
                  className="team-goal-card__owner-avatar"
                />
              ) : (
                <div className="team-goal-card__owner-avatar avatar-placeholder">
                  {goal.owner.name?.[0]?.toUpperCase() || '?'}
                </div>
              )}
              <span className="team-goal-card__owner-name">{goal.owner.name}</span>
            </div>
          </div>
        )}

        {/* Actions */}
        {goal.status === 'active' && (
          <div className="team-goal-card__actions">
            <button
              className="btn-primary btn-sm"
              onClick={handleAddStep} // ← ИЗМЕНЯЕМ: используем отдельный обработчик с stopPropagation
            >
              <IconPlus size={16} stroke={1.5} />
              <span>Добавить прогресс</span>
            </button>
          </div>
        )}

        {/* Status Badge */}
        {goal.status === 'completed' && (
          <div className="team-goal-card__status-badge completed">Выполнено</div>
        )}
      </motion.div>

      {/* Add Step Modal */}
      {showAddStepModal && (
        <AddTeamStepModal goal={goal} onClose={() => setShowAddStepModal(false)} />
      )}
    </>
  );
}