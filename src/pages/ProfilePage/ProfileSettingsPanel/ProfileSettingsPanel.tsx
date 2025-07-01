import { useState, useEffect } from "react";
import type { User, PrivacyType } from "../../../entities/user/types";
import './ProfileSettingsPanel.css';

export interface ProfileFormData {
  name: string;
  bio?: string;
  privacy?: PrivacyType;
  avatarFile?: File;
  avatarUrl?: string;
}

interface ProfileSettingsPanelProps {
  user: User;
  onSave: (data: ProfileFormData) => void | Promise<void>;
  close: () => void;
  isLoading?: boolean;
}

const ProfileSettingsPanel: React.FC<ProfileSettingsPanelProps> = ({
  user,
  onSave,
  close,
  isLoading,
}) => {
  if (!user) return <div>Загрузка профиля...</div>; 
  const [name, setName] = useState(user.name || "");
  const [bio, setBio] = useState(user.bio || "");
  const [privacy, setPrivacy] = useState<PrivacyType>(user.privacy || "public");
  const [avatarFile, setAvatarFile] = useState<File | undefined>(undefined);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || "");
  const [localLoading, setLocalLoading] = useState(false);

  useEffect(() => {
    setName(user.name || "");
    setBio(user.bio || "");
    setPrivacy(user.privacy || "public");
    setAvatarUrl(user.avatarUrl || "");
    setAvatarFile(undefined);
  }, [user]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarUrl(URL.createObjectURL(file)); // Показываем превью локально
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      name,
      bio,
      privacy,
      avatarFile,
      avatarUrl,
    });
  };

  return (
    <div className="profile-settings-panel">
      <button className="close-btn" onClick={close}>×</button>
      <h2>Настройки профиля</h2>
      <form onSubmit={handleSubmit} autoComplete="off">
        <section>
          <label htmlFor="settings-name">Никнейм</label>
          <input
            id="settings-name"
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            disabled={isLoading || localLoading}
          />
        </section>
        <section>
          <label htmlFor="settings-bio">О себе</label>
          <textarea
            id="settings-bio"
            value={bio}
            onChange={e => setBio(e.target.value)}
            disabled={isLoading || localLoading}
            rows={3}
          />
        </section>
        <section>
          <label htmlFor="settings-privacy">Приватность</label>
          <select
            id="settings-privacy"
            value={privacy || "public"}
            onChange={e => setPrivacy(e.target.value as PrivacyType)}
            disabled={isLoading || localLoading}
          >
            <option value="public">Публичный</option>
            <option value="friends-only">Только для друзей</option>
            <option value="private">Скрытый</option>
          </select>
        </section>
        <section>
          <label htmlFor="settings-avatar">Аватар</label>
          <input
            id="settings-avatar"
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            disabled={isLoading || localLoading}
          />
          <div style={{ marginTop: 8 }}>
            <img
              src={avatarUrl}
              alt="Аватар"
              width={80}
              height={80}
              style={{ borderRadius: "50%", objectFit: "cover", background: "#222" }}
            />
          </div>
        </section>
        <button type="submit" disabled={isLoading || localLoading || !name.trim()}>
          {(isLoading || localLoading) ? "Сохраняем..." : "Сохранить"}
        </button>
      </form>
    </div>
  );
};

export default ProfileSettingsPanel;
