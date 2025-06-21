import type { Friend } from "../../../entities/friends/types";

export function FriendCard({ friend }: { friend: Friend }) {
  return (
    <div className="friend-card">
      <img className="friend-card__avatar" src={friend.avatarUrl} alt={friend.name} />
      <span className="friend-card__name">{friend.name}</span>
      <span className="friend-card__progress">{friend.progress}%</span>
      <button className="friend-card__profile-btn">👁‍ Перейти в профиль</button>
      {/* Можно добавить "удалить"/"лайкнуть" и т.д. */}
    </div>
  );
}
