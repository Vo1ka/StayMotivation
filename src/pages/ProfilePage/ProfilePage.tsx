import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import ProfileBanner from "./ProfileBanner/ProfileBanner";
import WidgetsContainer, { type WidgetKey } from "./ProfileWidgetContainer/WidgetsContainer";
import Popups from "./Popups/Popups";
import { useGetUserByIdQuery, useGetMyProfileQuery } from "../../features/auth/model/userApi";
import { useUpdateProfileMutation, useUploadAvatarMutation } from "../../features/groups/profileApi";
import './ProfilePage.css';
import type { PrivacyType } from "../../entities/user/types";
import { getFullUrl } from "../../shared/utils/getFullUrl";
import { useGetUserAchievementsQuery, useGetAchievementsByUserIdQuery } from "../../features/achievements/achievementApi";
import { useGetFeedQuery } from "../../features/feed/feedApi";
import { useGetGoalsQuery } from "../../features/goals/api/goalsApi";

export default function ProfilePage() {
  const { userId } = useParams<{ userId?: string }>();
  const myUser = useSelector((state: RootState) => state.auth.user);

  const isMyProfile = !userId || userId === String(myUser?.id);

  // Загружаем свой профиль
  const { data: myProfile, isLoading: isMyLoading } = useGetMyProfileQuery(undefined, { skip: !isMyProfile });

  // Загружаем чужой профиль (публичный)
  const { data: otherUser, isLoading: isOtherLoading } = useGetUserByIdQuery(Number(userId), { skip: isMyProfile || !userId });

  // Выбираем какой профиль показывать
  const user = isMyProfile ? myProfile ?? myUser : otherUser;
  const isLoading = isMyProfile ? isMyLoading : isOtherLoading;

  // Получаем ачивки пользователя с учетом API (для чужих через /achievements/user/:userId)
  const { data: userAchievements } = isMyProfile
    ? useGetUserAchievementsQuery(undefined, { skip: !isMyProfile })
    : useGetAchievementsByUserIdQuery(Number(userId), { skip: isMyProfile || !userId });

  // Получаем цели и ленту только если это мой профиль
  const { data: userGoals } = useGetGoalsQuery(undefined, { skip: !isMyProfile });
  const { data: userFeed } = useGetFeedQuery(undefined, { skip: !isMyProfile });

  // Попапы, вкладки, баннеры, прочее как было
  const [activeTab, setActiveTab] = useState<WidgetKey>("goals");
  const [activePopup, setActivePopup] = useState<string | null>(null);
  const [bannerSettings, setBannerSettings] = useState({
    backgroundUrl: user?.bannerUrl || "",
    overlayColor: user?.overlayColor || "rgba(18, 239, 147, 0.4)",
    stickers: user?.stickers || [],
  });

  useEffect(() => {
    setBannerSettings({
      backgroundUrl: user?.bannerUrl || "",
      overlayColor: user?.overlayColor || "rgba(18, 239, 147, 0.4)",
      stickers: user?.stickers || [],
    });
  }, [user]);

  const [updateProfile] = useUpdateProfileMutation();
  const [uploadAvatar] = useUploadAvatarMutation();

  const handleProfileSave = async (data: {name: string; bio?: string; privacy?: PrivacyType; avatarFile?: File}) => {
    let avatarUrl = user?.avatarUrl || "";

    if (data.avatarFile) {
      const formData = new FormData();
      formData.append("file", data.avatarFile);
      const res = await uploadAvatar(formData).unwrap();
      avatarUrl = res.avatarUrl;
    }

    await updateProfile({
      name: data.name,
      bio: data.bio,
      privacy: data.privacy as PrivacyType,
      avatarUrl,
    }).unwrap();

    setActivePopup(null);
  };

  if (isLoading || !user) return <div>Загрузка профиля...</div>;

  return (
    <div className="profile-page">
      <ProfileBanner
        stickers={bannerSettings.stickers}
        username={user.name || "Без имени"}
        avatarUrl={getFullUrl(user.avatarUrl) || ""}
      />

      <div className="profile-tabs">
        {[
          { id: "goals", label: "Цели", onlyMine: false },
          { id: "achievements", label: "Достижения", onlyMine: false },
          { id: "activity", label: "История", onlyMine: false },
          { id: "settings", label: "Настройки", onlyMine: true }
        ]
          .filter(tab => isMyProfile || !tab.onlyMine)
          .map(tab => (
            <button
              type="button"
              tabIndex={0}
              key={tab.id}
              onClick={() => setActiveTab(tab.id as WidgetKey)}
              className={tab.id === activeTab ? "active" : ""}
            >
              {tab.label}
            </button>
          ))}
      </div>

      <WidgetsContainer
        widgetsData={{
          goals: userGoals ?? [],
          achievements: userAchievements ?? [],
          activity: userFeed ?? [],
          settings: user,
        }}
        openSettings={() => setActivePopup("settings")}
        activeTab={activeTab}
      />

      {isMyProfile && (
        <Popups
          active={activePopup}
          user={user}
          onSave={handleProfileSave}
          close={() => setActivePopup(null)}
        />
      )}
    </div>
  );
}
