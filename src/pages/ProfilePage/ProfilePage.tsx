import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { IconTarget, IconTrophy, IconUserCircle, IconSettings } from "@tabler/icons-react";
import ProfileBanner from "./ProfileBanner/ProfileBanner";
import WidgetsContainer, { type WidgetKey } from "./ProfileWidgetContainer/WidgetsContainer";
import ProfileSettingsPanel from "./ProfileSettingsPanel/ProfileSettingsPanel";
import Popups from "./Popups/Popups";
import { useParams } from "react-router-dom";
import type { RootState } from "../../app/store";
import { useGetUserByIdQuery, useGetMyProfileQuery } from "../../features/auth/model/userApi";

const tabs: { id: WidgetKey; label: string; icon: any; onlyMine?: boolean }[] = [
  { id: "goals", label: "Цели", icon: IconTarget },
  { id: "achievements", label: "Достижения", icon: IconTrophy },
  { id: "settings", label: "Настройки", icon: IconSettings, onlyMine: true },
];

type WidgetLayoutItem = { i: WidgetKey; x: number; y: number; w: number; h: number };

export default function ProfilePage() {
  const { userId } = useParams();
  const myUser = useSelector((state: RootState) => state.auth.user);

  const isMyProfile = !userId || String(userId) === String(myUser?.id);

  // Загружаем профиль: если свой — через стор, если чужой — через RTK Query
  const { data: otherUser, isLoading: isOtherUserLoading } = useGetUserByIdQuery(Number(userId), {
    skip: isMyProfile || !userId,
  });
  const { data: myProfile, isLoading: isMyLoading } = useGetMyProfileQuery(undefined, {
    skip: !isMyProfile,
  });
  const user = isMyProfile ? myProfile || myUser : otherUser;
  const isLoading = isMyProfile ? isMyLoading : isOtherUserLoading;

  const [activeTab, setActiveTab] = useState<WidgetKey>("goals");
  const [activePopup, setActivePopup] = useState<string | null>(null);

  // TODO: Подгружай кастомные настройки (баннер, layout) только для себя, для чужого профиля не давай редактировать
  const [bannerSettings, setBannerSettings] = useState({
    backgroundUrl: user?.bannerUrl || "",
    overlayColor: user?.overlayColor || "rgba(18, 239, 147, 0.4)",
    stickers: user?.stickers || [],
  });

  const [widgetsLayout, setWidgetsLayout] = useState([]); // типизируй если есть структура
  const widgetsData: Record<WidgetKey, any> = {
  goals: [],
  achievements: [],
  activity: [],
  settings: []
  // ... другие, если есть
};

  useEffect(() => {
    // TODO: load from сервер/localStorage только для себя
    // if (isMyProfile) { ... }
  }, [isMyProfile, userId]);

  const handleLayoutChange = (newLayout) => {
    setWidgetsLayout(newLayout);
    // TODO: сохранять layout на сервер/в localStorage если isMyProfile
  };

  if (isLoading || !user) return <div>Загрузка профиля...</div>;

  return (
    <div className="profile-page">
      <ProfileBanner
        backgroundUrl={bannerSettings.backgroundUrl}
        overlayColor={bannerSettings.overlayColor}
        stickers={bannerSettings.stickers}
        username={user.name || "Без имени"}
        avatarUrl={user.avatarUrl || ''}
      />
      <div className="profile-tabs">
        {tabs
          .filter(tab => isMyProfile || !tab.onlyMine)
          .map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={tab.id === activeTab ? "active" : ""}
            >
              <tab.icon size={20} /> {tab.label}
            </button>
          ))}
      </div>
      <WidgetsContainer
        layout={widgetsLayout}
        widgetsData={widgetsData}
        onLayoutChange={handleLayoutChange}
        openSettings={() => setActivePopup('settings')}
        activeTab={activeTab}
      />
      {isMyProfile && activePopup === 'settings' && (
        <ProfileSettingsPanel
          bannerSettings={bannerSettings}
          setBannerSettings={setBannerSettings}
          close={() => setActivePopup(null)}
        />

      )}
      <Popups active={activePopup} close={() => setActivePopup(null)} />
    </div>
  );
}
