import type { Friend } from "../../../entities/friends/types";
import { useGetFriendsQuery } from "../friendsApi";

import { FriendCard } from "./FriendCard";

export function FriendsSection() {
  const { data: friends = [], isLoading, error } = useGetFriendsQuery();

  if (isLoading) return <div>Загрузка друзей...</div>;
  if (error) return <div>Ошибка: {String('status' in error ? error.status : error)}</div>;

  return (
    <section className="dashboard__section dashboard__friends">
      <h2 className="dashboard__section-title">Друзья</h2>
      <ul className="dashboard__friends-list">
        {friends.map((friend:Friend) => (
          <li key={friend.id} className="dashboard__friends-item">
            <FriendCard friend={friend} />
          </li>
        ))}
        {friends.length === 0 && (
          <div style={{ color: "#bbb", padding: "16px" }}>Нет друзей</div>
        )}
      </ul>
    </section>
  );
}
