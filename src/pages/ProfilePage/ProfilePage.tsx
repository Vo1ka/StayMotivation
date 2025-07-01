import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import type { WidgetKey } from "./ProfileWidgetContainer/WidgetsContainer";
import ProfileBanner from "./ProfileBanner/ProfileBanner";
import WidgetsContainer from "./ProfileWidgetContainer/WidgetsContainer";
import Popups from "./Popups/Popups";
import { IconTarget, IconTrophy, IconUserCircle, IconSettings } from "@tabler/icons-react";
import { useGetUserByIdQuery, useGetMyProfileQuery } from "../../features/auth/model/userApi";
import { useUpdateProfileMutation, useUploadAvatarMutation } from "../../features/groups/profileApi";
import './ProfilePage.css'
import type { PrivacyType } from "../../entities/user/types";
import { getFullUrl } from "../../shared/utils/getFullUrl";
import { useGetUserAchievementsQuery } from "../../features/achievements/achievementApi";
import { useGetFeedQuery } from "../../features/feed/feedApi";
import { useGetGoalsQuery } from "../../features/goals/api/goalsApi";


export interface ProfileFormData {
  name: string;
  bio?: string;
  privacy?: PrivacyType;
  avatarFile?: File;
}
// Табы (можно вынести в отдельный файл)
const tabs = [
  { id: "goals", label: "Цели", icon: IconTarget },
  { id: "achievements", label: "Достижения", icon: IconTrophy },
  { id: "activity", label: "История", icon: IconUserCircle },
  { id: "settings", label: "Настройки", icon: IconSettings, onlyMine: true },
];

export default function ProfilePage() {
  const { userId } = useParams();
  const myUser = useSelector((state: RootState) => state.auth.user);

  // Определяем, чей профиль
  const isMyProfile = !userId || String(userId) === String(myUser?.id);

  // RTK Query: свой профиль или чужой
  const { data: otherUser, isLoading: isOtherUserLoading } = useGetUserByIdQuery(Number(userId), {
    skip: isMyProfile || !userId,
  });
  const { data: myProfile, isLoading: isMyLoading } = useGetMyProfileQuery(undefined, {
    skip: !isMyProfile,
  });

  // user — всегда актуальный объект профиля
  const user = isMyProfile ? myProfile || myUser : otherUser;
  const isLoading = isMyProfile ? isMyLoading : isOtherUserLoading;

  // Состояния вкладок и попапов
  const [activeTab, setActiveTab] = useState<WidgetKey>("goals");
  const [activePopup, setActivePopup] = useState<string | null>(null);

  // Заглушки для баннера (пока нет backend-кастомизации)
  const [bannerSettings, setBannerSettings] = useState({
    backgroundUrl: user?.bannerUrl || "",
    overlayColor: user?.overlayColor || "rgba(18, 239, 147, 0.4)",
    stickers: user?.stickers || [],
  });

  // Состояния layout и widgetsData (адаптируй под свой проект)
  const [widgetsLayout, setWidgetsLayout] = useState<{ i: WidgetKey; x: number; y: number; w: number; h: number }[]>([]);
  
  const { data: userGoals = [] } = useGetGoalsQuery();
  const { data: userAchievements = [] } = useGetUserAchievementsQuery();
  const { data: userFeed = [] } = useGetFeedQuery();

  const widgetsData: Record<WidgetKey, any> = {
    goals: userGoals,
    achievements: userAchievements,
    activity: userFeed,
    settings: user,
  };


  // RTK Query для обновления профиля и загрузки аватара
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const [uploadAvatar] = useUploadAvatarMutation();

  // Функция для сохранения настроек профиля
  const handleProfileSave = async (data: ProfileFormData) => {
    let avatarUrl = user?.avatarUrl || "";

    // Если выбран новый файл — сначала загрузи аватар
    if (data.avatarFile) {
      const formData = new FormData();
      formData.append("file", data.avatarFile);
      const res = await uploadAvatar(formData).unwrap();
      avatarUrl = res.avatarUrl;
    }

    // PATCH профиль
    await updateProfile({
      name: data.name,
      bio: data.bio,
      privacy: data.privacy as PrivacyType,
      avatarUrl,
    }).unwrap();
    setActivePopup(null); // Закрываем попап настроек
  };

  // Сброс баннера при смене пользователя (если нужно)
  useEffect(() => {
    setBannerSettings({
      backgroundUrl: user?.bannerUrl || "",
      overlayColor: user?.overlayColor || "rgba(18, 239, 147, 0.4)",
      stickers: user?.stickers || [],
    });
  }, [user]);

  if (isLoading || !user) return <div>Загрузка профиля...</div>;

  return (
    <div className="profile-page">
      <ProfileBanner
        stickers={bannerSettings.stickers}
        username={user.name || "Без имени"}
        avatarUrl={getFullUrl(user.avatarUrl) || ''}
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
          settings: user,
        }}
        openSettings={() => setActivePopup('settings')}
        activeTab={activeTab}
      />
      {/* Только через Popups! */}
      <Popups
        active={activePopup}
        user={user}
        onSave={handleProfileSave}
        close={() => setActivePopup(null)}

      />
    </div>
  );
}

