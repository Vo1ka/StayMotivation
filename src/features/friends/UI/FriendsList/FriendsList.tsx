import { useGetFriendsQuery, useRemoveFriendMutation } from '../../friendsApi';
import { useNavigate } from 'react-router-dom';
import { getFullUrl } from '../../../../shared/utils/getFullUrl';
import type { RootState } from '../../../../app/store';
import { useSelector } from 'react-redux';
import type { Friendship } from '../../../../entities/friends/types';
import type { User } from '../../../../entities/user/types';

function getFriendUser(friendship: Friendship, myUserId: number): User | null {
  if (!friendship || !friendship.requester || !friendship.addressee) return null;
  return friendship.requester.id === myUserId ? friendship.addressee : friendship.requester;
}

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
      {friends.map(friendship => {
        const friendUser = getFriendUser(friendship, myUser.id);
        if (!friendUser) return null;
        return (
          <li key={friendship.id} className="friend-list__item">
            <img
              src={getFullUrl(friendUser.avatarUrl) || "/default-avatar.png"}
              alt={friendUser.name || 'Друг'}
              width={40}
              height={40}
            />
            <span
              onClick={() => navigate(`/profile/${friendUser.id}`)}
              style={{ cursor: 'pointer' }}
            >
              {friendUser.name}
            </span>
            <button onClick={() => removeFriend({ friendshipId: friendship.id })} disabled={isRemoving}>
              Удалить
            </button>
          </li>
        );
      })}
    </ul>
  );
}
