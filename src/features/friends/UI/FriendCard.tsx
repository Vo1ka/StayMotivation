import type { User } from "../../../entities/user/types";

interface FriendCardProps {
  user: User;
  onProfile?: () => void;
  extra?: React.ReactNode;
}

export function FriendCard({ user, onProfile, extra }: FriendCardProps) {
  return (
    <div className="friend-card">
      <img className="friend-card__avatar" src={user.avatarUrl || ''} alt={user.name || 'Avatar'} />
      <span className="friend-card__name">{user.name}</span>
      <button className="friend-card__profile-btn" onClick={onProfile}>
        Профиль
      </button>
      {extra}
    </div>
  );
}