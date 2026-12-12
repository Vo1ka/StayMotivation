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
import 'react-circular-progressbar/dist/styles.css';
import './GoalDetailModal.css';
import { TimelineChart } from './charts/TimelineChart';
import { VelocityChart } from './charts/VelocityChart';
import { EnhancedCircleProgress } from './charts/EnhancedCircleProgress';
import { EnhancedLineProgress } from './charts/EnhancedLineProgress';
import { EnhancedStepsProgress } from './charts/EnhancedStepsProgress';

interface GoalDetailsModalProps {
  goal: Goal;
  onClose: () => void;
  onAddStep: (step: number, note?: string) => Promise<void>;
  onDeleteStep?: (stepId: number, goalId: number) => void;
  onEditGoal?: (goal: Goal) => void;
  onDeleteGoal?: (goalId: number) => void;
  isAddingStep?: boolean;
}

type ProgressView = 'circle' | 'line' | 'steps' | 'timeline' | 'velocity';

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
    setValue,
    watch,
    formState: { errors },
  } = useForm<{ value: number; note?: string }>();

  const steps = goal.steps ?? [];
  const current = steps.reduce((sum, s) => sum + Number(s.value ?? 0), 0);
  const targetValue = Number(goal.targetValue ?? 0);
  const maxLeft = targetValue > 0 ? Math.max(0, targetValue - current) : 0;
  const isCompleted = targetValue > 0 && current >= targetValue;

  const amount = watch('value');
  const previous = steps[steps.length - 1]?.value;
  const preview = Number.isInteger(amount) && amount > 0 && amount <= maxLeft ? amount : 0;
  const choices = goal.progressType === 'duration' && goal.unit === 'минут' ? [5, 15, 30, 60] : [1, 2, 3];
  const options = [...new Set([previous, ...choices])].filter(
    (n): n is number => typeof n === 'number' && n > 0 && n <= maxLeft,
  );
  const onSubmit = async ({ value, note }: { value: number; note?: string }) => {
    const val = Number(value);
    if (val <= 0 || val > maxLeft) return;
    try {
      await onAddStep(val, note);
      reset();
    } catch {
      alert('Шаг не сохранён. Значение и комментарий остались в форме.');
    }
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
              hidden={!onEditGoal}
              onClick={() => { onClose(); onEditGoal?.(goal); }}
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
              hidden={!onDeleteGoal}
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
            <span>{goal.unit || (goal.progressType === 'quantity' ? 'Количество' : goal.progressType)}</span>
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
        <button
            className={progressView === 'timeline' ? 'active' : ''}
            onClick={() => setProgressView('timeline')}
            title="График динамики"
        >
            📈
        </button>
        <button
            className={progressView === 'velocity' ? 'active' : ''}
            onClick={() => setProgressView('velocity')}
            title="Скорость прогресса"
        >
            ⚡
        </button>
        </div>


        {/* Progress Visual */}
        <div className="goal-details-modal__progress-visual">
          {progressView === 'circle' && <EnhancedCircleProgress goal={goal} />}
            {progressView === 'line' && <EnhancedLineProgress goal={goal} />}
            {progressView === 'steps' && <EnhancedStepsProgress goal={goal} />}
            {progressView === 'timeline' && <TimelineChart goal={goal} />}
            {progressView === 'velocity' && <VelocityChart goal={goal} />}

        </div>
        

        {/* Add Step Form */}
        {!isCompleted && (
          <form className="goal-details-modal__form" onSubmit={handleSubmit(onSubmit)}>
            <div className="step-editor">
              <output aria-live="polite">
                {current} → <strong>{current + preview}</strong> из {targetValue} {goal.unit}
                {preview === maxLeft ? ' · Цель будет достигнута' : ''}
              </output>
              <label htmlFor="step-amount">Сколько добавить сегодня?</label>
              <div className="step-editor__amount">
                <button type="button" aria-label="Уменьшить" disabled={isAddingStep || !(amount > 1)}
                  onClick={() => setValue('value', amount - 1, { shouldValidate: true })}>−</button>
                <input id="step-amount" type="number" inputMode="numeric" min={1} max={maxLeft}
                  {...register('value', {
                    required: 'Введи значение',
                    valueAsNumber: true,
                    validate: v => Number.isInteger(v) && v > 0 && v <= maxLeft || `Введи целое число от 1 до ${maxLeft}`,
                  })}
                  placeholder="0" className="goal-details-modal__input" disabled={isAddingStep} />
                <button type="button" aria-label="Увеличить" disabled={isAddingStep || amount >= maxLeft}
                  onClick={() => setValue('value', Math.max(1, (amount || 0) + 1), { shouldValidate: true })}>+</button>
              </div>
              <div className="step-editor__options">
                {options.map(n => (
                  <button type="button" key={n} disabled={isAddingStep} aria-pressed={amount === n}
                    onClick={() => setValue('value', n, { shouldValidate: true })}>
                    {n === previous ? 'Как в прошлый раз · ' : ''}{n} {goal.unit}
                  </button>
                ))}
              </div>
              <details>
                <summary>Заметка</summary>
                <input {...register('note')} type="text" aria-label="Заметка к шагу"
                  placeholder="Что получилось сегодня?" maxLength={60}
                  className="goal-details-modal__input" disabled={isAddingStep} />
              </details>
            </div>
            <button
              type="submit"
              disabled={!preview || isAddingStep}
              className="goal-details-modal__submit-btn"
            >
              <IconPlus size={18} />
              {preview ? `Записать +${preview} ${goal.unit || ''}` : 'Записать шаг'}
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
