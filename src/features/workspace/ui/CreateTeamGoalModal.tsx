import { useState } from 'react';
import { motion } from 'framer-motion';
import { IconX, IconTarget, IconAlertCircle } from '@tabler/icons-react';
import './CreateTeamGoalModal.css';
import { useGetMembersQuery } from '../api/membersApi';
import { useCreateTeamGoalMutation } from '../api/teamGoalsApi';

interface CreateTeamGoalModalProps {
  workspaceId: number;
  onClose: () => void;
}

const TEAM_CATEGORIES = [
  { value: 'sales', label: 'Продажи', icon: '💵' },
  { value: 'development', label: 'Разработка', icon: '💻' },
  { value: 'marketing', label: 'Маркетинг', icon: '📢' },
  { value: 'hr', label: 'HR', icon: '👥' },
  { value: 'operations', label: 'Операции', icon: '⚙️' },
  { value: 'customer_success', label: 'Клиенты', icon: '🤝' },
  { value: 'product', label: 'Продукт', icon: '🚀' },
  { value: 'finance', label: 'Финансы', icon: '📊' },
  { value: 'other', label: 'Другое', icon: '📌' },
];

export function CreateTeamGoalModal({ workspaceId, onClose }: CreateTeamGoalModalProps) {
  const [createTeamGoal, { isLoading, error }] = useCreateTeamGoalMutation();
  const { data: members = [] } = useGetMembersQuery(workspaceId);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetValue: '',
    category: '',
    ownerId: '',
    visibility: 'workspace' as 'workspace' | 'team' | 'private',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.targetValue) {
      return;
    }

    try {
      await createTeamGoal({
        workspaceId,
        data: {
          title: formData.title.trim(),
          description: formData.description.trim() || undefined,
          targetValue: parseInt(formData.targetValue),
          category: formData.category || undefined,
          ownerId: formData.ownerId ? parseInt(formData.ownerId) : undefined,
          visibility: formData.visibility,
        },
      }).unwrap();

      onClose();
    } catch (err) {
      console.error('Failed to create team goal:', err);
    }
  };

  const isValid = formData.title.trim().length >= 3 && parseInt(formData.targetValue) > 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div
        className="modal-content modal-content--wide"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
      >
        {/* Header */}
        <div className="modal-header">
          <div className="modal-header__title">
            <IconTarget size={24} stroke={1.5} />
            <h2>Создать командную цель</h2>
          </div>
          <button className="modal-close" onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        {/* Body */}
        <form className="modal-body" onSubmit={handleSubmit}>
          {/* Goal Title */}
          <div className="form-field">
            <label htmlFor="goal-title">
              Название цели <span className="required">*</span>
            </label>
            <input
              id="goal-title"
              type="text"
              placeholder="Например: Достичь 100 продаж в квартале"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              maxLength={100}
              autoFocus
            />
            <span className="form-hint">{formData.title.length}/100 символов</span>
          </div>

          {/* Description */}
          <div className="form-field">
            <label htmlFor="goal-description">
              Описание <span className="optional">(опционально)</span>
            </label>
            <textarea
              id="goal-description"
              placeholder="Опишите, что представляет собой эта цель..."
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, description: e.target.value }))
              }
              maxLength={500}
              rows={3}
            />
            <span className="form-hint">{formData.description.length}/500 символов</span>
          </div>

          {/* Target Value & Category */}
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="goal-target">
                Целевое значение <span className="required">*</span>
              </label>
              <input
                id="goal-target"
                type="number"
                placeholder="100"
                min="1"
                value={formData.targetValue}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, targetValue: e.target.value }))
                }
              />
              <span className="form-hint">Цель для достижения</span>
            </div>

            <div className="form-field">
              <label htmlFor="goal-category">
                Категория <span className="optional">(опционально)</span>
              </label>
              <select
                id="goal-category"
                value={formData.category}
                onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
              >
                <option value="">Выберите категорию</option>
                {TEAM_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.icon} {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Owner */}
          <div className="form-field">
            <label htmlFor="goal-owner">
              Ответственный <span className="optional">(опционально)</span>
            </label>
            <select
              id="goal-owner"
              value={formData.ownerId}
              onChange={(e) => setFormData((prev) => ({ ...prev, ownerId: e.target.value }))}
            >
              <option value="">Назначить кого-то</option>
              {members.map((member) => (
                <option key={member.userId} value={member.userId}>
                  {member.name} {member.position && `(${member.position})`}
                </option>
              ))}
            </select>
            <span className="form-hint">Кто отвечает за эту цель</span>
          </div>

          {/* Visibility */}
          <div className="form-field">
            <label>Видимость</label>
            <div className="visibility-options">
              <button
                type="button"
                className={`visibility-option ${formData.visibility === 'workspace' ? 'active' : ''}`}
                onClick={() => setFormData((prev) => ({ ...prev, visibility: 'workspace' }))}
              >
                <span className="visibility-option__icon">🌍</span>
                <div className="visibility-option__content">
                  <span className="visibility-option__label">Пространство</span>
                  <span className="visibility-option__description">
                    Видна всем участникам пространства
                  </span>
                </div>
              </button>

              <button
                type="button"
                className={`visibility-option ${formData.visibility === 'team' ? 'active' : ''}`}
                onClick={() => setFormData((prev) => ({ ...prev, visibility: 'team' }))}
              >
                <span className="visibility-option__icon">👥</span>
                <div className="visibility-option__content">
                  <span className="visibility-option__label">Команда</span>
                  <span className="visibility-option__description">
                    Видна определённым участникам
                  </span>
                </div>
              </button>

              <button
                type="button"
                className={`visibility-option ${formData.visibility === 'private' ? 'active' : ''}`}
                onClick={() => setFormData((prev) => ({ ...prev, visibility: 'private' }))}
              >
                <span className="visibility-option__icon">🔒</span>
                <div className="visibility-option__content">
                  <span className="visibility-option__label">Приватная</span>
                  <span className="visibility-option__description">
                    Видна только вам и ответственному
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="form-error">
              <IconAlertCircle size={18} />
              <span>
                {'data' in error && error.data
                  ? (error.data as any).message || 'Не удалось создать цель'
                  : 'Не удалось создать цель'}
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={isLoading}
            >
              Отмена
            </button>
            <button type="submit" className="btn-primary" disabled={!isValid || isLoading}>
              {isLoading ? 'Создание...' : 'Создать цель'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
