import { useSelector } from "react-redux";
import { useAcceptFriendRequestMutation, useRemoveFriendMutation, useGetFriendRequestsQuery } from "../../friendsApi";
import type { RootState } from "../../../../app/store";
import './FriendRequest.css';

export default function FriendRequestsSection() {
  const user = useSelector((state: RootState) => state.auth.user);
  const { data: requests = [], isLoading, error } = useGetFriendRequestsQuery();
  const [acceptRequest, { isLoading: isAccepting }] = useAcceptFriendRequestMutation();
  const [removeRequest, { isLoading: isRemoving }] = useRemoveFriendMutation();

  if (!user) return <div>Нет данных о пользователе</div>;
  if (isLoading) return <div>Загрузка заявок...</div>;
  if (error) return <div>Ошибка загрузки заявок</div>;
  if (requests.length === 0) return <div style={{ color: "#bbb", padding: 16 }}>Нет заявок.</div>;

  // Входящие — где текущий пользователь addressee, исходящие — где requester
  const incoming = requests.filter(f => f.status === "pending" && f.addressee.id === user.id);
  const outgoing = requests.filter(f => f.status === "pending" && f.requester.id === user.id);

  return (
    <section className="friends-section">
      <h4 className="friends-section__subtitle">Входящие заявки</h4>
      <ul className="friends-list">
        {incoming.length === 0 && (
          <li className="friends-list__empty">Нет входящих заявок</li>
        )}
        {incoming.map(f => (
          <li key={f.id} className="friends-list__item">
            <img
              className="friends-list__avatar"
              src={f.requester.avatarUrl || "/default-avatar.png"}
              alt={f.requester.name || "Пользователь"}
              width={32}
              height={32}
            />
            <span className="friends-list__name">{f.requester.name}</span>
            <div className="friends-list__actions">
              <button
                className="btn btn--accept"
                onClick={() => acceptRequest({ friendshipId: f.id })}
                disabled={isAccepting}
              >
                Принять
              </button>
              <button
                className="btn btn--decline"
                onClick={() => removeRequest({ friendshipId: f.id })}
                disabled={isRemoving}
              >
                Отклонить
              </button>
            </div>
          </li>
        ))}
      </ul>

      <h4 className="friends-section__subtitle">Исходящие заявки</h4>
      <ul className="friends-list">
        {outgoing.length === 0 && (
          <li className="friends-list__empty">Нет исходящих заявок</li>
        )}
        {outgoing.map(f => (
          <li key={f.id} className="friends-list__item">
            <img
              className="friends-list__avatar"
              src={f.addressee.avatarUrl || "/default-avatar.png"}
              alt={f.addressee.name || "Пользователь"}
              width={32}
              height={32}
            />
            <span className="friends-list__name">{f.addressee.name}</span>
            <span className="friends-list__status" style={{ color: "#aaa", marginLeft: 10 }}>
              Ожидает подтверждения
            </span>
            <button
              className="btn btn--decline"
              onClick={() => removeRequest({ friendshipId: f.id })}
              disabled={isRemoving}
            >
              Отменить
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
