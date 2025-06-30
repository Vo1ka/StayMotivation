import { useState, useEffect } from "react";
import type { User } from "../../../entities/user/types";
import { useUpdateProfileMutation, useUploadAvatarMutation } from "../../../features/groups/profileApi";


interface ProfileSettingsPanelProps {
  user: User;
  onSave?: () => void;
  close: () => void;
  isLoading?: boolean;
}

const ProfileSettingsPanel: React.FC<ProfileSettingsPanelProps> = ({
  user,
  onSave,
  close,
  isLoading,
}) => {
  const [name, setName] = useState(user.name || "");
  const [bio, setBio] = useState(user.bio || "");
  const [privacy, setPrivacy] = useState(user.privacy || "public");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || "");
  const [localLoading, setLocalLoading] = useState(false);

  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const [uploadAvatar] = useUploadAvatarMutation();

  useEffect(() => {
    setName(user.name || "");
    setBio(user.bio || "");
    setPrivacy(user.privacy || "public");
    setAvatarUrl(user.avatarUrl || "");
  }, [user]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setLocalLoading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await uploadAvatar(formData).unwrap();
        setAvatarUrl(res.avatarUrl); // Показывай превью и готовь к PATCH
      } catch (err) {
        // обработка ошибок загрузки
      } finally {
        setLocalLoading(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      name,
      bio,
      privacy,
      avatarUrl,
    }).unwrap();
    if (onSave) onSave();
    close();
  };

  return (
    <div className="profile-settings-panel">
      <button className="close-btn" onClick={close}>×</button>
      <h2>Настройки профиля</h2>
      <form onSubmit={handleSubmit}>
        <section>
          <label>Никнейм</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            disabled={isLoading || localLoading}
          />
        </section>
        <section>
          <label>О себе</label>
          <textarea
            value={bio}
            onChange={e => setBio(e.target.value)}
            disabled={isLoading || localLoading}
          />
        </section>
        <section>
          <label>Приватность</label>
          <select
            value={privacy}
            onChange={e => setPrivacy(e.target.value as "public" | "private" | "friends-only")}
            disabled={isLoading || localLoading}
          >
            <option value="public">Публичный</option>
            <option value="friends-only">Только для друзей</option>
            <option value="private">Скрытый</option>
          </select>
        </section>
        <section>
          <label>Аватар</label>
          <input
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
