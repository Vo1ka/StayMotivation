import { useState } from 'react';
import { motion } from 'framer-motion';
import { IconX, IconMail, IconAlertCircle, IconCheck } from '@tabler/icons-react';
import './InviteMemberModal.css';
import { useInviteMemberMutation } from '../api/membersApi';

interface InviteMemberModalProps {
  workspaceId: number;
  onClose: () => void;
}

export function InviteMemberModal({ workspaceId, onClose }: InviteMemberModalProps) {
  const [inviteMember, { isLoading, error, isSuccess }] = useInviteMemberMutation();

  const [formData, setFormData] = useState({
    email: '',
    role: 'member' as 'member' | 'manager' | 'admin',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email.trim()) {
      return;
    }

    try {
      await inviteMember({
        workspaceId,
        data: {
          email: formData.email.trim(),
          role: formData.role,
        },
      }).unwrap();

      // Сбрасываем форму после успеха
      setFormData({ email: '', role: 'member' });
    } catch (err) {
      console.error('Failed to invite member:', err);
    }
  };

  const isValid = formData.email.trim().includes('@');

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
            <IconMail size={24} stroke={1.5} />
            <h2>Пригласить участника</h2>
          </div>
          <button className="modal-close" onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        {/* Body */}
        <form className="modal-body" onSubmit={handleSubmit}>
          {/* Success Message */}
          {isSuccess && (
            <div className="form-success">
              <IconCheck size={18} />
              <span>Приглашение успешно отправлено!</span>
            </div>
          )}

          {/* Email */}
          <div className="form-field">
            <label htmlFor="member-email">
              Почта <span className="required">*</span>
            </label>
            <input
              id="member-email"
              type="email"
              placeholder="colleague@example.com"
              value={formData.email}
              onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
              autoFocus
            />
            <span className="form-hint">
             Мы отправим пригласительную ссылку на почту!
            </span>
          </div>

          {/* Role */}
          <div className="form-field">
            <label htmlFor="member-role">Роль</label>
            <select
              id="member-role"
              value={formData.role}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, role: e.target.value as any }))
              }
            >
              <option value="member">Участник</option>
              <option value="manager">Менеджер</option>
              <option value="admin">Админ</option>
            </select>
            <div className="role-descriptions">
              {formData.role === 'member' && (
                <p>Может смотреть и выполнять цели</p>
              )}
              {formData.role === 'manager' && (
                <p>Может создавать цели и приглашать участников</p>
              )}
              {formData.role === 'admin' && (
                <p>Полный доступ к настройке рабочего пространства и участникам</p>
              )}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="form-error">
              <IconAlertCircle size={18} />
              <span>
                {'data' in error && error.data
                  ? (error.data as any).message || 'Failed to send invitation'
                  : 'Failed to send invitation'}
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={isLoading}>
              Закрыть
            </button>
            <button type="submit" className="btn-primary" disabled={!isValid || isLoading}>
              {isLoading ? 'Sending...' : 'Send Invitation'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
