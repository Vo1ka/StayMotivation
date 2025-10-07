import { useState } from 'react';
import { motion } from 'framer-motion';
import { IconX, IconPlus, IconAlertCircle } from '@tabler/icons-react';

import './AddTeamStepModal.css';
import type { TeamGoal } from '../../../entities/workspace/types';
import { useAddTeamGoalStepMutation } from '../api/teamGoalsApi';

interface AddTeamStepModalProps {
  goal: TeamGoal;
  onClose: () => void;
}

export function AddTeamStepModal({ goal, onClose }: AddTeamStepModalProps) {
  const [addStep, { isLoading, error }] = useAddTeamGoalStepMutation();

  const [formData, setFormData] = useState({
    value: '',
    note: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const value = parseInt(formData.value);
    if (!value || value <= 0) {
      return;
    }

    try {
      await addStep({
        workspaceId: goal.workspaceId,
        goalId: goal.id,
        data: {
          value,
          note: formData.note.trim() || undefined,
        },
      }).unwrap();

      onClose();
    } catch (err) {
      console.error('Failed to add step:', err);
    }
  };

  const isValid = parseInt(formData.value) > 0;
  const newProgress = goal.currentValue + parseInt(formData.value || '0');
  const progressPercent = Math.min((newProgress / goal.targetValue) * 100, 100);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
      >
        {/* Header */}
        <div className="modal-header">
          <div className="modal-header__title">
            <IconPlus size={24} stroke={1.5} />
            <h2>Добавить прогресс</h2>
          </div>
          <button className="modal-close" onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        {/* Body */}
        <form className="modal-body" onSubmit={handleSubmit}>
          {/* Goal Info */}
          <div className="goal-info">
            <h3 className="goal-info__title">{goal.title}</h3>
            <div className="goal-info__progress">
              <span className="goal-info__current">{goal.currentValue}</span>
              <span className="goal-info__separator">/</span>
              <span className="goal-info__target">{goal.targetValue}</span>
            </div>
          </div>

          {/* Value Input */}
          <div className="form-field">
            <label htmlFor="step-value">
              Значение прогресса <span className="required">*</span>
            </label>
            <input
              id="step-value"
              type="number"
              placeholder="10"
              min="1"
              value={formData.value}
              onChange={(e) => setFormData((prev) => ({ ...prev, value: e.target.value }))}
              autoFocus
            />
            <span className="form-hint">Сколько прогресса вы сделали?</span>
          </div>

          {/* Preview */}
          {formData.value && parseInt(formData.value) > 0 && (
            <div className="progress-preview">
              <div className="progress-preview__header">
                <span className="progress-preview__label">Новый прогресс</span>
                <span className="progress-preview__value">
                  {newProgress} / {goal.targetValue} ({Math.round(progressPercent)}%)
                </span>
              </div>
              <div className="progress-bar">
                <motion.div
                  className="progress-fill"
                  initial={{ width: `${goal.progress}%` }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.3 }}
                  style={{
                    background: progressPercent >= 100 ? '#12ef93' : '#6366f1',
                  }}
                />
              </div>
              {progressPercent >= 100 && (
                <div className="progress-preview__complete">
                  🎉 Цель будет завершена!
                </div>
              )}
            </div>
          )}

          {/* Note */}
          <div className="form-field">
            <label htmlFor="step-note">
              Заметка <span className="optional">(опционально)</span>
            </label>
            <textarea
              id="step-note"
              placeholder="Добавьте заметку о прогрессе..."
              value={formData.note}
              onChange={(e) => setFormData((prev) => ({ ...prev, note: e.target.value }))}
              maxLength={500}
              rows={3}
            />
            <span className="form-hint">{formData.note.length}/500 символов</span>
          </div>

          {/* Error */}
          {error && (
            <div className="form-error">
              <IconAlertCircle size={18} />
              <span>
                {'data' in error && error.data
                  ? (error.data as any).message || 'Не удалось добавить прогресс'
                  : 'Не удалось добавить прогресс'}
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={isLoading}>
              Отмена
            </button>
            <button type="submit" className="btn-primary" disabled={!isValid || isLoading}>
              {isLoading ? 'Добавление...' : 'Добавить прогресс'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
