import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useState, useEffect } from "react";
import { IconTarget, IconTrophy, IconUserCircle, IconSettings } from "@tabler/icons-react";
import ProfileBanner from "./ProfileBanner/ProfileBanner";
import WidgetsContainer from "./ProfileWidgetContainer/WidgetsContainer";
import ProfileSettingsPanel from "./ProfileSettingsPanel/ProfileSettingsPanel";
import Popups from "./Popups/Popups";
import { useGetUserByIdQuery, useGetMyProfileQuery, useUpdateProfileMutation } from "../../features/auth/model/userApi";
import type { RootState } from "../../app/store";
import type { WidgetKey } from "../../entities/widgets/types";
import './ProfilePage.css'
import type { User } from "../../entities/user/types";
import { useGetFeedQuery } from "../../features/feed/feedApi";
import { useGetGoalsQuery } from "../../features/goals/api/goalsApi";
import { useGetUserAchievementsQuery } from "../../features/achievements/achievementApi";

const tabs = [
  { id: "goals", label: "Цели", icon: IconTarget },
  { id: "achievements", label: "Достижения", icon: IconTrophy },
  { id: "activity", label: "История", icon: IconUserCircle },
  { id: "settings", label: "Настройки", icon: IconSettings, onlyMine: true },
];

export default function ProfilePage() {
  const { userId } = useParams();
  const myUser = useSelector((state: RootState) => state.auth.user);

  const isMyProfile = !userId || String(userId) === String(myUser?.id);

  // RTK Query: свой профиль или чужой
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
  
  // Заглушки для фронта (пока нет backend-кастомизации)
  const [bannerSettings, setBannerSettings] = useState({
    backgroundUrl: user?.bannerUrl || "",
    overlayColor: user?.overlayColor || "rgba(18, 239, 147, 0.4)",
    stickers: user?.stickers || [],
  });
  

  function getFullAvatarUrl(avatarUrl?: string | null): string {
  if (!avatarUrl) return "";
  // Если уже абсолютный путь (http/https), ничего не делай
  if (avatarUrl.startsWith("http://") || avatarUrl.startsWith("https://")) return avatarUrl;
  // Для production можно использовать import.meta.env.VITE_API_URL или process.env.REACT_APP_API_URL
  const baseUrl = "http://localhost:3000"; // или вынеси в ENV
  return `${baseUrl}${avatarUrl.startsWith("/") ? "" : "/"}${avatarUrl}`;
  }
  // TODO: при появлении backend/кастомизации — загружать настройки из API/localStorage для себя

  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
   // Функция для сохранения настроек профиля
  const handleProfileSave = async (data: { name: string; password?: string; avatarFile?: File }) => {
    let avatarUrl = user?.avatarUrl || "";

    // 1. Сначала загрузи аватар на сервер, если выбран новый файл
    if (data.avatarFile) {
      const formData = new FormData();
      formData.append("file", data.avatarFile);
      const resp = await fetch("/upload-avatar", {
        method: "POST",
        body: formData,
      });
      const res = await resp.json();
      avatarUrl = res.avatarUrl;
    }

    // 2. Затем вызывай RTK Query mutation для PATCH /profile/me
    await updateProfile({
      name: data.name,
      avatarUrl,
      ...(data.password ? { password: data.password } : {}),
    }).unwrap();

    setActivePopup(null);
  };
  const { data: userGoals = [] } = useGetGoalsQuery();
  const { data: userAchievements = [] } = useGetUserAchievementsQuery();
  const { data: userFeed = [] } = useGetFeedQuery();


  if (isLoading || !user) return <div>Загрузка профиля...</div>;

  return (
    <div className="profile-page">
      <ProfileBanner
        stickers={bannerSettings.stickers}
        username={user.name || "Без имени"}
        avatarUrl={getFullAvatarUrl(user.avatarUrl) || ''}
      />
      <div className="profile-tabs">
        {tabs
          .filter(tab => isMyProfile || !tab.onlyMine)
          .map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as WidgetKey)}
              className={tab.id === activeTab ? "active" : ""}
            >
              <tab.icon size={20} /> {tab.label}
            </button>
          ))}
      </div>
      <WidgetsContainer
        widgetsData={{
    goals: userGoals,
    achievements: userAchievements,
    activity: userFeed,
    settings: user, // Используется в ProfileSettingsPanel
  }}
        openSettings={() => setActivePopup('settings')}
        activeTab={activeTab}
      />
      {isMyProfile && activePopup === 'settings' && user && (
        <ProfileSettingsPanel
        user={user}  
        onSave={()=>handleProfileSave}
        close={() => setActivePopup(null)}
        isLoading={isUpdating}
        />
      )}
      <Popups active={activePopup} close={() => setActivePopup(null)} />
    </div>
  );
}
