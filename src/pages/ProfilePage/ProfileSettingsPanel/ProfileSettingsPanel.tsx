import React from 'react';

type BannerSettings = {
  backgroundUrl: string;
  overlayColor: string;
  stickers: any[]; // уточни если появятся типы
};

interface ProfileSettingsPanelProps {
  bannerSettings: BannerSettings;
  setBannerSettings: React.Dispatch<React.SetStateAction<BannerSettings>>;
  close: () => void;
  // Можно добавить другие пропсы, если нужно: widgetsLayout, setWidgetsLayout и т.д.
}

const ProfileSettingsPanel: React.FC<ProfileSettingsPanelProps> = ({
  bannerSettings,
  setBannerSettings,
  close,
}) => {
  return (
    <div className="profile-settings-panel">
      <button className="close-btn" onClick={close}>×</button>
      <h2>Настройки профиля</h2>

      <section>
        <h3>Фоновое изображение</h3>
        <input
          type="text"
          value={bannerSettings.backgroundUrl}
          onChange={e => setBannerSettings({ ...bannerSettings, backgroundUrl: e.target.value })}
          placeholder="URL изображения"
        />
      </section>

      <section>
        <h3>Цвет оверлея</h3>
        <input
          type="color"
          value={bannerSettings.overlayColor}
          onChange={e => setBannerSettings({ ...bannerSettings, overlayColor: e.target.value })}
        />
      </section>

      {/* Здесь можно добавить управление виджетами или другие настройки */}

      <button onClick={close}>Закрыть</button>
    </div>
  );
};

export default ProfileSettingsPanel;