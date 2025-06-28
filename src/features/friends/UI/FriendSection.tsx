import { useSelector } from "react-redux";
import type { RootState } from "../../../app/store";
import { useGetFriendsQuery } from "../friendsApi";
import { FriendCard } from "./FriendCard";
import type { Friendship } from "../../../entities/friends/types";
import type { User } from "../../../entities/user/types";

export function FriendsSection() {
  const user = useSelector((state: RootState) => state.auth.user);
  const { data: friendships = [], isLoading, error } = useGetFriendsQuery();

  if (isLoading) return <div>Загрузка друзей...</div>;
  if (error) return <div>Ошибка: {String('status' in error ? error.status : error)}</div>;
  function getFriendUser(friendship: Friendship, myId: number): User {
  return friendship.addressee.id === myId ? friendship.requester : friendship.addressee;
  }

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
            <li key={friendship.id} className="dashboard__friends-item">
              <FriendCard
                user={friendUser}
                onProfile={() => window.location.href = `/profile/${friendUser.id}`}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
