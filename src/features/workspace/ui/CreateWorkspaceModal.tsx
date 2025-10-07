import { useState } from 'react';
import { motion } from 'framer-motion';
import { IconX, IconBuilding, IconAlertCircle } from '@tabler/icons-react';

import { useNavigate } from 'react-router-dom';
import './CreateWorkspaceModal.css';
import { useAppDispatch } from '../../../app/hooks';
import { useCreateWorkspaceMutation } from '../api/workspaceApi';
import { setCurrentWorkspace } from '../model/workspaceSlice';

interface CreateWorkspaceModalProps {
  onClose: () => void;
}

export function CreateWorkspaceModal({ onClose }: CreateWorkspaceModalProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [createWorkspace, { isLoading, error }] = useCreateWorkspaceMutation();

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
  });

  const [slugTouched, setSlugTouched] = useState(false);

  // Автогенерация slug из name
  const handleNameChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      name: value,
      slug: slugTouched ? prev.slug : generateSlug(value),
    }));
  };

  const handleSlugChange = (value: string) => {
    setSlugTouched(true);
    setFormData((prev) => ({
      ...prev,
      slug: value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
    }));
  };

  const generateSlug = (name: string): string => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 50);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.slug.trim()) {
      return;
    }

    try {
      const workspace = await createWorkspace({
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        description: formData.description.trim() || undefined,
      }).unwrap();

      // Переключаемся на созданный workspace
      dispatch(setCurrentWorkspace(workspace));
      navigate(`/workspace/${workspace.id}`);
      onClose();
    } catch (err) {
      console.error('Failed to create workspace:', err);
    }
  };

  const isValid = formData.name.trim().length >= 3 && formData.slug.trim().length >= 3;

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
            <IconBuilding size={24} stroke={1.5} />
           <h2>Создать рабочее пространство</h2>
          </div>
          <button className="modal-close" onClick={onClose}>
            <IconX size={20} />
          </button>
        </div>

        {/* Body */}
        <form className="modal-body" onSubmit={handleSubmit}>
        {/* Workspace Name */}
        <div className="form-field">
            <label htmlFor="workspace-name">
            Название пространства <span className="required">*</span>
            </label>
            <input
            id="workspace-name"
            type="text"
            placeholder="Моя компания"
            value={formData.name}
            onChange={(e) => handleNameChange(e.target.value)}
            maxLength={50}
            autoFocus
            />
            <span className="form-hint">
            {formData.name.length}/50 символов
            </span>
        </div>

        {/* Slug */}
        <div className="form-field">
            <label htmlFor="workspace-slug">
            URL пространства <span className="required">*</span>
            </label>
            <div className="input-with-prefix">
            <span className="input-prefix">levelup.app/workspace/</span>
            <input
                id="workspace-slug"
                type="text"
                placeholder="moya-kompaniya"
                value={formData.slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                maxLength={50}
            />
            </div>
            <span className="form-hint">
            Только строчные буквы латиницы, цифры и дефисы
            </span>
        </div>

        {/* Description */}
        <div className="form-field">
            <label htmlFor="workspace-description">
            Описание <span className="optional">(опционально)</span>
            </label>
            <textarea
            id="workspace-description"
            placeholder="Расскажите команде о чём это пространство..."
            value={formData.description}
            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            maxLength={500}
            rows={3}
            />
            <span className="form-hint">
            {formData.description.length}/500 символов
            </span>
        </div>

        {/* Error */}
        {error && (
            <div className="form-error">
            <IconAlertCircle size={18} />
            <span>
                {'data' in error && error.data
                ? (error.data as any).message || 'Не удалось создать пространство'
                : 'Не удалось создать пространство'}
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
            {isLoading ? 'Создание...' : 'Создать пространство'}
            </button>
        </div>
        </form>

      </motion.div>
    </div>
  );
}
