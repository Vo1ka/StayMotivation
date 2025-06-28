import type { User } from "../../../entities/user/types";

interface FriendCardProps {
  user: User;
  onProfile?: () => void;
}

export function FriendCard({ user, onProfile }: FriendCardProps) {
  return (
    <div className="friend-card">
      <img className="friend-card__avatar" src={user.avatarUrl || ''} alt={user.name ? user.name: 'Avatar'} />
      <span className="friend-card__name">{user.name}</span>
      {/* progress или другая мета-инфа, если есть */}
      <button className="friend-card__profile-btn" onClick={onProfile}>
        Перейти в профиль
      </button>
    </div>
  );
}
