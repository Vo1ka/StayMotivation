import type { User } from "../../../../entities/user/types";
import './FriendCard.css'
interface FriendCardProps {
  user: User;
  onProfile?: () => void;
  extra?: React.ReactNode;
  actionButton?: React.ReactNode;
}

export function FriendCard({ user, onProfile, extra, actionButton }: FriendCardProps) {
  return (
      <div className="friend-card" tabIndex={0} aria-label={`Пользователь ${user.name}`}>
      <img className="friend-card__avatar" src={user.avatarUrl || ''} alt={`${user.name} avatar`} />
      <span className="friend-card__name">{user.name}</span>
      <button className="friend-card__profile-btn" onClick={onProfile}>
        Профиль
      </button>
      {extra}
      {actionButton && <div className="friend-card__actions">{actionButton}</div>}
    </div>
  );
}