import { useSelector } from "react-redux";
import type { RootState } from "../../../app/store";
import { useGetFriendsQuery } from "../friendsApi";
import { FriendCard } from "./FriendCard";
import type { Friendship } from "../../../entities/friends/types";
import type { User } from "../../../entities/user/types";
import { useNavigate } from "react-router-dom";
import { FriendSearch } from "./FriendSearch";

export function FriendsSection() {
  const user = useSelector((state: RootState) => state.auth.user);
  const { data: friendships = [], isLoading, error } = useGetFriendsQuery();
  const navigate = useNavigate();
  
  if (isLoading) return <div>Загрузка друзей...</div>;
  if (error) return <div>Ошибка: {String('status' in error ? error.status : error)}</div>;
  function getFriendUser(friendship: Friendship, myId: number): User {
  return friendship.addressee.id === myId ? friendship.requester : friendship.addressee;
  }
  // Заявки
  const pending = friendships.filter(f => f.status === "pending"); // заявки
  // Отображаем только подтверждённых друзей
  const accepted = friendships.filter(f => f.status === "accepted");
  if (!user) return <div>Нет данных о пользователе</div>;
  return (
    <section className="dashboard__section dashboard__friends">

      <h2 className="dashboard__section-title">Друзья</h2>
      <ul className="dashboard__friends-list">
        {accepted.length === 0 && (
          <div style={{ color: "#bbb", padding: "16px" }}>Нет друзей</div>
        )}
        {accepted.map(friendship => {
          const friendUser = getFriendUser(friendship, user.id);
          return (
            <li key={friendship.id}>
              <FriendCard
                user={friendUser}
                onProfile={() => navigate(`/profile/${friendUser.id}`)}
                // можешь добавить onDelete={() => handleDeleteFriend(friendship.id)}
              />
            </li>
          );
        })}
      </ul>

      <h3 className="dashboard__section-subtitle">Ожидающие заявки</h3>
      <ul className="dashboard__friends-list">
        {pending.length === 0 && (
          <div style={{ color: "#bbb", padding: "16px" }}>Нет ожидающих заявок</div>
        )}
        {pending.map(friendship => {
          const friendUser = getFriendUser(friendship, user.id);
          // кто отправил? если ты — это исходящая заявка, если не ты — входящая (можно принять/отклонить)
          const isIncoming = friendship.addressee.id === user.id;
          return (
            <li key={friendship.id}>
              <FriendCard
                user={friendUser}
                onProfile={() => navigate(`/profile/${friendUser.id}`)}
                // для заявок:
                actionButton={
                  isIncoming
                    ? <>
                        <button onClick={() => handleAccept(friendship.id)}>Принять</button>
                        <button onClick={() => handleReject(friendship.id)}>Отклонить</button>
                      </>
                    : <span>Ожидает подтверждения</span>
                }
              />
            </li>
          );
        })}
      </ul>
      <FriendSearch />
    </section>
  );
}
