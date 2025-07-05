import { Link } from "react-router-dom";
import type { User } from "../../../../entities/user/types";
import { getFullUrl } from "../../../../shared/utils/getFullUrl";
import './FriendCard.css';

interface FriendCardProps {
  user: User;
  onProfile?: () => void;
  actionButton?: React.ReactNode;
}

export function FriendCard({ user, onProfile, actionButton }: FriendCardProps) {
  return (
    <div className="friend-card" tabIndex={0} aria-label={`Пользователь ${user.name}`}>
      <img
        className="friend-card__avatar"
        src={getFullUrl(user.avatarUrl) || '/default-avatar.png'}
        alt={user.name ? `${user.name} avatar` : "Аватар"}
        width={42}
        height={42}
      />
      <Link to={`/profile/${user.id}`}>
        <span className="friend-card__name">{user.name}</span>
      </Link>
      {onProfile && (
        <button className="friend-card__profile-btn" onClick={onProfile}>
          Профиль
        </button>
      )}
      {actionButton && <div className="friend-card__actions">{actionButton}</div>}
    </div>

  );
}
