import React, { useEffect, useState } from 'react';
import type { User } from '../../../entities/user/types';

interface ProfileSettingsPanelProps {
  user: User;
  onSave: (data: { name: string; password?: string; avatarFile?: File }) => void;
  close: () => void;
  isLoading?: boolean;
}

const ProfileSettingsPanel: React.FC<ProfileSettingsPanelProps> = ({
  user,
  onSave,
  close,
  isLoading,
}) => {
  if (!user) return <div>Загрузка...</div>;

  const [name, setName] = useState(user.name || "");
  const [password, setPassword] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState(user.avatarUrl || "");

  useEffect(() => {
    setName(user.name || "");
    setAvatarPreview(user.avatarUrl || "");
  }, [user]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ name, password: password ? password : undefined, avatarFile: avatarFile ? avatarFile : undefined });
  };

  return (
    <div className="profile-settings-panel">
      <button className="close-btn" onClick={close}>×</button>
      <h2>Настройки профиля</h2>
      <form onSubmit={handleSubmit}>
        <section>
          <label>Email (не изменяется)</label>
          <input type="email" value={user.email} disabled />
        </section>

        <section>
          <label>Никнейм</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Ваш никнейм"
            required
            disabled={isLoading}
          />
        </section>

        <section>
          <label>Пароль (оставьте пустым, если не меняете)</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Новый пароль"
            disabled={isLoading}
            minLength={6}
          />
        </section>

        <section>
          <label>Аватар</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            disabled={isLoading}
          />
          <div style={{ marginTop: 8 }}>
            <img
              src={avatarPreview}
              alt="Аватар"
              width={80}
              height={80}
              style={{ borderRadius: "50%", objectFit: "cover", background: "#222" }}
            />
          </div>
        </section>

        <button type="submit" disabled={isLoading || !name.trim()}>
          {isLoading ? "Сохраняем..." : "Сохранить"}
        </button>
      </form>
    </div>
  );
};

export default ProfileSettingsPanel
