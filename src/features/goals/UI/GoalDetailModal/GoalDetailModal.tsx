import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { 
  IconX, 
  IconPlus, 
  IconTrash, 
  IconEdit,
  IconCalendar,
  IconTarget,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import type { Goal } from '../../../../entities/goal/types';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import './GoalDetailModal.css';

interface GoalDetailsModalProps {
  goal: Goal;
  onClose: () => void;
  onAddStep: (step: number, note?: string) => void;
  onDeleteStep?: (stepId: number, goalId: number) => void;
  onEditGoal?: (goal: Goal) => void;
  onDeleteGoal?: (goalId: number) => void;
  isAddingStep?: boolean;
}

type ProgressView = 'circle' | 'line' | 'steps';

export function GoalDetailsModal({
  goal,
  onClose,
  onAddStep,
  onDeleteStep,
  onEditGoal,
  onDeleteGoal,
  isAddingStep = false,
}: GoalDetailsModalProps) {
  const [progressView, setProgressView] = useState<ProgressView>('circle');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ value: number; note?: string }>();

  const steps = goal.steps ?? [];
  const current = steps.reduce((sum, s) => sum + Number(s.value ?? 0), 0);
  const targetValue = Number(goal.targetValue ?? 0);
  const percent = targetValue > 0 ? Math.min(100, Math.round((current / targetValue) * 100)) : 0;
  const maxLeft = targetValue > 0 ? Math.max(0, targetValue - current) : 0;
  const isCompleted = targetValue > 0 && current >= targetValue;

  const onSubmit = ({ value, note }: { value: number; note?: string }) => {
    const val = Number(value);
    if (val <= 0 || val > maxLeft) return;
    onAddStep(val, note);
    reset();
  };

  return (
    <motion.div
      className="goal-details-modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="goal-details-modal"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="goal-details-modal__header">
          <div className="goal-details-modal__title-block">
            <h2 className="goal-details-modal__title">{goal.title}</h2>
            {goal.description && (
              <p className="goal-details-modal__description">{goal.description}</p>
            )}
          </div>

          <div className="goal-details-modal__header-actions">
            <button
              className="goal-details-modal__action-btn"
              onClick={() => onEditGoal?.(goal)}
              aria-label="Редактировать цель"
            >
              <IconEdit size={20} />
            </button>
            <button
              className="goal-details-modal__action-btn goal-details-modal__action-btn--danger"
              onClick={() => {
                onDeleteGoal?.(goal.id);
                onClose();
              }}
              aria-label="Удалить цель"
            >
              <IconTrash size={20} />
            </button>
            <button
              className="goal-details-modal__close-btn"
              onClick={onClose}
              aria-label="Закрыть"
            >
              <IconX size={24} />
            </button>
          </div>
        </header>

        {/* Meta Info */}
        <div className="goal-details-modal__meta">
          <div className="goal-details-modal__meta-item">
            <IconCalendar size={16} />
            <span>Создана {dayjs(goal.createdAt).format('DD.MM.YYYY')}</span>
          </div>
          <div className="goal-details-modal__meta-item">
            <IconTarget size={16} />
            <span>{goal.progressType === 'quantity' ? 'Количество' : goal.progressType}</span>
          </div>
          {goal.sphere && (
            <div className="goal-details-modal__meta-item">
              <span className="goal-details-modal__sphere-badge">{goal.sphere}</span>
            </div>
          )}
        </div>

        {/* Progress Switcher */}
        <div className="goal-details-modal__progress-switcher">
          <button
            className={progressView === 'circle' ? 'active' : ''}
            onClick={() => setProgressView('circle')}
            title="Круг"
          >
            🟢
          </button>
          <button
            className={progressView === 'line' ? 'active' : ''}
            onClick={() => setProgressView('line')}
            title="Линейка"
          >
            ▬
          </button>
          <button
            className={progressView === 'steps' ? 'active' : ''}
            onClick={() => setProgressView('steps')}
            title="Шаги"
          >
            ⬤
          </button>
        </div>

        {/* Progress Visual */}
        <div className="goal-details-modal__progress-visual">
          {progressView === 'circle' && (
            <div className="goal-details-modal__circular-wrapper">
              <CircularProgressbar
                value={percent}
                text={`${percent}%`}
                strokeWidth={8}
                styles={buildStyles({
                  pathColor: percent < 30 ? '#ef4444' : percent < 70 ? '#f59e0b' : '#12ef93',
                  trailColor: '#2a3139',
                  textColor: '#e2e8f0',
                  textSize: '24px',
                  pathTransitionDuration: 0.6,
                  strokeLinecap: 'round',
                })}
              />
              <div className="goal-details-modal__progress-label">
                {current} / {targetValue}
              </div>
            </div>
          )}

          {progressView === 'line' && (
            <div className="goal-details-modal__linear-progress">
              <div className="goal-details-modal__linear-bar">
                <motion.div
                  className="goal-details-modal__linear-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{ duration: 0.6 }}
                  style={{
                    background: percent < 30 ? '#ef4444' : percent < 70 ? '#f59e0b' : '#12ef93',
                  }}
                />
              </div>
              <div className="goal-details-modal__linear-label">
                {current} / {targetValue} • {percent}%
              </div>
            </div>
          )}

          {progressView === 'steps' && (
            <div className="goal-details-modal__steps-visual">
              {Array.from({ length: targetValue }).map((_, idx) => (
                <span
                  key={idx}
                  className={`goal-details-modal__step-chip ${idx < current ? 'active' : ''}`}
                />
              ))}
              <div className="goal-details-modal__steps-label">
                {current} / {targetValue}
              </div>
            </div>
          )}
        </div>

        {/* Add Step Form */}
        {!isCompleted && (
          <form className="goal-details-modal__form" onSubmit={handleSubmit(onSubmit)}>
            <div className="goal-details-modal__form-inputs">
              <input
                {...register('value', {
                  required: 'Введите значение',
                  valueAsNumber: true,
                  validate: {
                    positive: (v) => v > 0 || 'Значение должно быть больше 0',
                    notTooLarge: (v) => v <= maxLeft || `Осталось только ${maxLeft}`,
                  },
                })}
                type="number"
                min={1}
                max={maxLeft}
                placeholder="Добавить"
                className={`goal-details-modal__input ${errors.value ? 'error' : ''}`}
                disabled={isAddingStep}
              />
              <input
                {...register('note')}
                type="text"
                placeholder="Комментарий (необязательно)"
                maxLength={60}
                className="goal-details-modal__input"
                disabled={isAddingStep}
              />
            </div>
            <button
              type="submit"
              disabled={maxLeft <= 0 || !!errors.value || isAddingStep}
              className="goal-details-modal__submit-btn"
            >
              <IconPlus size={18} />
              Добавить шаг
            </button>
            {errors.value && (
              <span className="goal-details-modal__error">{errors.value.message}</span>
            )}
          </form>
        )}

        {isCompleted && (
          <div className="goal-details-modal__completed-banner">
            🎉 Цель выполнена! Поздравляем!
          </div>
        )}

        {/* Steps List */}
        <section className="goal-details-modal__steps">
          <h3 className="goal-details-modal__steps-title">
            История шагов ({steps.length})
          </h3>

          {steps.length === 0 ? (
            <div className="goal-details-modal__no-steps">Пока нет шагов</div>
          ) : (
            <div className="goal-details-modal__steps-list">
              <AnimatePresence>
                {steps.map((step) => (
                  <motion.div
                    key={step.id}
                    className="goal-details-modal__step"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    layout
                  >
                    <div className="goal-details-modal__step-content">
                      <span className="goal-details-modal__step-date">
                        {dayjs(step.createdAt).format('DD.MM.YY HH:mm')}
                      </span>
                      <span className="goal-details-modal__step-value">+{step.value}</span>
                      {step.note && (
                        <span className="goal-details-modal__step-note">{step.note}</span>
                      )}
                    </div>
                    {onDeleteStep && (
                      <button
                        className="goal-details-modal__step-delete"
                        onClick={() => onDeleteStep(step.id, goal.id)}
                        aria-label="Удалить шаг"
                      >
                        <IconTrash size={16} />
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </motion.div>
    </motion.div>
  );
}
