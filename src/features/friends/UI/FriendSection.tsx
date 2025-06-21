import useFriends from "../hooks/useFriends";
import { FriendCard } from "./FriendCard";

export function FriendsSection() {
  const friends = useFriends();

  return (
    <section className="dashboard__section dashboard__friends">
      <h2 className="dashboard__section-title">Друзья</h2>
      <ul className="dashboard__friends-list">
        {friends.map(friend => (
          <li key={friend.id} className="dashboard__friends-item">
            <FriendCard friend={friend} />
          </li>
        ))}
      </ul>
    </section>
  );
}
