import { useState } from 'react';
import { motion } from 'framer-motion';
import { IconX, IconMail, IconAlertCircle, IconCheck } from '@tabler/icons-react';
import './InviteMemberModal.css';
import { useInviteMemberMutation } from '../api/membersApi';
import { ROLE_TRANSLATIONS } from '../../../shared/constants/translations';
import type { InviteMemberDto } from '../../../entities/workspace/types';

interface InviteMemberModalProps {
  workspaceId: number;
  onClose: () => void;
}

export function InviteMemberModal({ workspaceId, onClose }: InviteMemberModalProps) {
  const [formData, setFormData] = useState<InviteMemberDto>({
    email: '',
    role: 'member', // теперь TypeScript знает что это 'member' | 'manager' | 'admin'
  });

  const [inviteMember, { isLoading, error, isSuccess }] = useInviteMemberMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await inviteMember({
        workspaceId,
        data: formData, // ✅ Теперь типы совпадают
      }).unwrap();

      // Показываем успех и закрываем через 2 секунды
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      console.error('Failed to invite member:', err);
    }
  };

  const isValid = formData.email.includes('@') && formData.email.length > 3;

  return (
    <>
      <motion.div
        className="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />

      <motion.div
        className="modal invite-member-modal"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div className="modal-header__title">
            <IconMail size={24} stroke={1.5} />
            <h2>Пригласить участника</h2>
          </div>
          <button className="modal-close" onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        {/* Success State */}
        {isSuccess ? (
          <div className="modal-body">
            <div className="success-message">
              <IconCheck size={48} stroke={1.5} />
              <h3>Приглашение отправлено!</h3>
              <p>Мы отправили приглашение на {formData.email}</p>
            </div>
          </div>
        ) : (
          /* Form */
          <form className="modal-body" onSubmit={handleSubmit}>
            {/* Email */}
            <div className="form-field">
              <label htmlFor="invite-email">
                Email <span className="required">*</span>
              </label>
              <input
                id="invite-email"
                type="email"
                placeholder="colleague@company.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                autoFocus
              />
              <span className="form-hint">
                Пользователь должен быть зарегистрирован в LevelUp
              </span>
            </div>

            {/* Role */}
            <div className="form-field">
  <label htmlFor="invite-role">Роль</label>
  <select
    id="invite-role"
    value={formData.role}
    onChange={(e) =>
      setFormData((prev) => ({ 
        ...prev, 
        role: e.target.value as 'member' | 'manager' | 'admin' // ← Приводим тип
      }))
    }
  >
    <option value="member">{ROLE_TRANSLATIONS.member}</option>
    <option value="manager">{ROLE_TRANSLATIONS.manager}</option>
    <option value="admin">{ROLE_TRANSLATIONS.admin}</option>
  </select>
  <span className="form-hint">
    {formData.role === 'member' && 'Может добавлять прогресс к целям'}
    {formData.role === 'manager' && 'Может создавать цели и приглашать участников'}
    {formData.role === 'admin' && 'Полный доступ к управлению пространством'}
  </span>
</div>


            {/* Error */}
            {error && (
              <div className="form-error">
                <IconAlertCircle size={18} />
                <span>
                  {'data' in error && error.data
                    ? (error.data as any).message || 'Не удалось отправить приглашение'
                    : 'Не удалось отправить приглашение'}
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
              <button
                type="submit"
                className="btn-primary"
                disabled={!isValid || isLoading}
              >
                {isLoading ? 'Отправка...' : 'Отправить приглашение'}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </>
  );
}
