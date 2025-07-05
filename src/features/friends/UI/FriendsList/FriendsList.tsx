import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../../../app/store";
import { getFullUrl } from "../../../../shared/utils/getFullUrl";
import { useGetFriendsQuery, useRemoveFriendMutation } from "../../friendsApi";
import './FriendList.css'

export default function FriendsList() {
  const myUser = useSelector((state: RootState) => state.auth.user);
  const { data: friends = [], isLoading, error } = useGetFriendsQuery();
  const [removeFriend, { isLoading: isRemoving }] = useRemoveFriendMutation();
  const navigate = useNavigate();

  if (isLoading) return <p>Загрузка друзей...</p>;
  if (error) return <p>Ошибка загрузки друзей</p>;
  if (!friends.length) return <p>Нет друзей</p>;
  if (!myUser) return <p>Пользователь не найден</p>;

  return (
    <ul className="friend-list">
      {friends
        .filter(friend => friend.id !== myUser.id) // не показываем себя
        .map(friend => (
          <li key={friend.id} className="friend-list__item">
            <img
              src={getFullUrl(friend.avatarUrl) || "/default-avatar.png"}
              alt={friend.name || "Друг"}
              width={40}
              height={40}
            />
            <span
              onClick={() => navigate(`/profile/${friend.id}`)}
              style={{ cursor: "pointer", color: "#1d4ed8", fontWeight: 600 }}
              aria-label={`Открыть профиль ${friend.name}`}
              tabIndex={0}
            >
              {friend.name}
            </span>
            <button
              onClick={() => removeFriend({ friendshipId: friend.id })}
              disabled={isRemoving}
              className="friend-list__remove-btn"
              aria-label={`Удалить друга ${friend.name}`}
            >
              Удалить
            </button>
          </li>
        ))}
    </ul>
  );
}

