import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconDotsVertical, IconPlus, IconChevronRight } from '@tabler/icons-react';
import type { Goal } from '../../../entities/goal/types';
import { getSphereById } from '../../../entities/spheres/types';
import dayjs from 'dayjs';
import './GoalCard.css';
import { GoalDetailsModal } from './GoalDetailModal/GoalDetailModal';

interface GoalCardProps {
  goal: Goal;
  onAddStep: (goalId: number, step: number, note?: string) => void;
  onEditGoal?: (goal: Goal) => void;
  onDeleteGoal?: (goalId: number) => void;
  onDeleteStep?: (stepId: number, goalId: number) => void;
  isAddingStep?: boolean;
}

export function GoalCard({
  goal,
  onAddStep,
  onEditGoal,
  onDeleteGoal,
  onDeleteStep,
  isAddingStep = false,
}: GoalCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [quickAddValue, setQuickAddValue] = useState('');

  const steps = goal.steps ?? [];
  const current = steps.reduce((sum, s) => sum + Number(s.value ?? 0), 0);
  const targetValue = Number(goal.targetValue ?? 0);
  const percent = targetValue > 0 ? Math.min(100, Math.round((current / targetValue) * 100)) : 0;
  const maxLeft = targetValue > 0 ? Math.max(0, targetValue - current) : 0;
  const isCompleted = targetValue > 0 && current >= targetValue;
  const lastStep = steps.length > 0 ? steps[steps.length - 1] : null;

  // Получаем данные о сфере
  const sphereData = goal.sphere ? getSphereById(goal.sphere) : null;

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const value = Number(quickAddValue);
    if (value > 0 && value <= maxLeft) {
      onAddStep(goal.id, value);
      setQuickAddValue('');
    }
  };

  const handleCardClick = () => {
    setDetailsOpen(true);
  };

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(!menuOpen);
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    onEditGoal?.(goal);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    if (window.confirm('Удалить цель?')) {
      onDeleteGoal?.(goal.id);
    }
  };

  return (
    <>
      <motion.article
        className={`goal-card ${isCompleted ? 'goal-card--completed' : ''}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        whileHover={{ y: -2, boxShadow: '0 6px 24px rgba(18, 239, 147, 0.15)' }}
        onClick={handleCardClick}
        layout
        style={{
          borderLeftColor: sphereData?.color,
          borderLeftWidth: '4px',
          borderLeftStyle: 'solid',
        }}
      >
        {/* Header */}
        <header className="goal-card__header">
          <div className="goal-card__title-row">
            {sphereData && (
              <span
                className="goal-card__sphere-badge"
                style={{ 
                  backgroundColor: `${sphereData.color}20`,
                  color: sphereData.color 
                }}
                title={sphereData.name}
              >
                {sphereData.icon}
              </span>
            )}
            <h3 className="goal-card__title">{goal.title}</h3>
          </div>
          
          <button
            className="goal-card__menu-btn"
            onClick={handleMenuClick}
            aria-label="Меню цели"
            type="button"
          >
            <IconDotsVertical size={18} />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                className="goal-card__menu"
                initial={{ opacity: 0, scale: 0.95, y: -5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -5 }}
                transition={{ duration: 0.15 }}
                onClick={(e) => e.stopPropagation()}
              >
                <button onClick={handleEditClick} type="button">
                  ✏️ Редактировать
                </button>
                <button onClick={handleDeleteClick} type="button" className="goal-card__menu-delete">
                  🗑️ Удалить
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Progress Bar */}
        <div className="goal-card__progress">
          <div className="goal-card__progress-bar">
            <motion.div
              className="goal-card__progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              style={{
                background: 
                  percent < 30 ? '#ef4444' : 
                  percent < 70 ? '#f59e0b' : 
                  sphereData?.color || '#12ef93',
              }}
            />
          </div>
          <span className="goal-card__progress-text">
            {current}/{targetValue} • {percent}%
          </span>
        </div>

        {/* Footer */}
        <footer className="goal-card__footer" onClick={(e) => e.stopPropagation()}>
          {!isCompleted ? (
            <form className="goal-card__quick-add" onSubmit={handleQuickAdd}>
              <input
                type="number"
                min={1}
                max={maxLeft}
                value={quickAddValue}
                onChange={(e) => setQuickAddValue(e.target.value)}
                placeholder="+ шаг"
                className="goal-card__input"
                disabled={isAddingStep || maxLeft <= 0}
                aria-label="Быстрое добавление шага"
              />
              <button
                type="submit"
                disabled={!quickAddValue || isAddingStep || Number(quickAddValue) <= 0 || Number(quickAddValue) > maxLeft}
                className="goal-card__add-btn"
                aria-label="Добавить шаг"
              >
                <IconPlus size={16} />
              </button>
            </form>
          ) : (
            <span className="goal-card__completed-badge">
              🎉 Завершено!
            </span>
          )}

          {lastStep && (
            <span className="goal-card__last-step" title={lastStep.note || undefined}>
              {dayjs(lastStep.createdAt).format('DD.MM')} (+{lastStep.value})
            </span>
          )}

          <button
            className="goal-card__details-btn"
            onClick={(e) => {
              e.stopPropagation();
              setDetailsOpen(true);
            }}
            aria-label="Показать детали цели"
            type="button"
          >
            <IconChevronRight size={18} />
          </button>
        </footer>

        {/* Privacy Badge */}
        {goal.privacy && goal.privacy !== 'public' && (
          <span className="goal-card__privacy-badge" title={
            goal.privacy === 'private' ? 'Приватная цель' : 'Видна друзьям'
          }>
            {goal.privacy === 'private' ? '🔒' : '👥'}
          </span>
        )}

        {/* Completed Animation */}
        <AnimatePresence>
          {isCompleted && (
            <motion.div
              className="goal-card__confetti"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              ✨
            </motion.div>
          )}
        </AnimatePresence>
      </motion.article>

      {/* Details Modal */}
      <AnimatePresence>
        {detailsOpen && (
          <GoalDetailsModal
            goal={goal}
            onClose={() => setDetailsOpen(false)}
            onAddStep={(value, note) => onAddStep(goal.id, value, note)}
            onDeleteStep={onDeleteStep}
            isAddingStep={isAddingStep}
          />
        )}
      </AnimatePresence>
    </>
  );
}
