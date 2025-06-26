import useFriends from "../hooks/useFriends";
import { FriendCard } from "./FriendCard";
import type { Friend } from "../../../entities/friends/types";

export function FriendsSection() {
  const { friends, loading, error } = useFriends();

  if (loading) return <div>Загрузка друзей...</div>;
  if (error) return <div>Ошибка: {error}</div>;

  return (
    <section className="dashboard__section dashboard__friends">
      <h2 className="dashboard__section-title">Друзья</h2>
      <ul className="dashboard__friends-list">
        {friends.map((friend:Friend)=> (
          <li key={friend.id} className="dashboard__friends-item">
            <FriendCard friend={friend} />
          </li>
        ))}
      </ul>
    </section>
  );
}
