import { useAcceptFriendRequestMutation, useRemoveFriendMutation, useGetFriendsQuery } from "../friendsApi";
import { useSelector } from "react-redux";
import type { RootState } from "../../../app/store";

export function FriendRequestsSection() {
  const user = useSelector((state: RootState) => state.auth.user);
  const { data: friendships = [] } = useGetFriendsQuery();
  const [acceptRequest] = useAcceptFriendRequestMutation();
  const [removeFriend] = useRemoveFriendMutation();

  // Входящие заявки — те, где ты addressee и статус pending
  const incoming = friendships.filter(f => f.status === "pending" && f.addressee.id === user?.id);

  if (incoming.length === 0) {
    return <div style={{ color: "#bbb", padding: 16 }}>Нет входящих заявок.</div>;
  }

  return (
    <section>
      <h3>Входящие заявки</h3>
      <ul>
        {incoming.map(f => (
          <li key={f.id}>
            <span>{f.requester.name}</span>
            <button onClick={() => acceptRequest({ friendshipId: f.id })}>Принять</button>
            <button onClick={() => removeFriend({ friendshipId: f.id })}>Отклонить</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
