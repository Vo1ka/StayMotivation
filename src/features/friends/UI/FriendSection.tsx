import { useSelector } from "react-redux";
import type { RootState } from "../../../app/store";
import {
  useAcceptFriendRequestMutation,
  useRemoveFriendMutation,
  useGetFriendsQuery,
  useGetFriendRequestsQuery,
} from "../friendsApi";
import { FriendCard } from "./FriendCard";
import type { Friendship } from "../../../entities/friends/types";
import type { User } from "../../../entities/user/types";
import { useNavigate } from "react-router-dom";
import { FriendSearch } from "./FriendSearch";

// Хелпер для получения "друга" из friendship
function getFriendUser(friendship: Friendship, myId: number): User | null {
  if (!friendship || !friendship.addressee || !friendship.requester) return null;
  return friendship.addressee.id === myId ? friendship.requester : friendship.addressee;
}

export function FriendsSection() {
  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();

  // Получаем только друзей (accepted)
  const { data: friends = [], isLoading: isLoadingFriends, error: errorFriends } = useGetFriendsQuery();
  // Получаем только заявки (pending)
  const { data: requests = [], isLoading: isLoadingRequests, error: errorRequests } = useGetFriendRequestsQuery();

  const [acceptFriendRequest, { isLoading: isAccepting }] = useAcceptFriendRequestMutation();
  const [removeFriend, { isLoading: isRemoving }] = useRemoveFriendMutation();

  if (!user) return <div>Нет данных о пользователе</div>;

  return (
    <section className="dashboard__section dashboard__friends">
      <h2 className="dashboard__section-title">Друзья</h2>
      <FriendSearch />

      {/* -- Блок друзей -- */}
      {isLoadingFriends ? (
        <div>Загрузка друзей...</div>
      ) : errorFriends ? (
        <div>Ошибка: {String("status" in errorFriends ? errorFriends.status : errorFriends)}</div>
      ) : (
        <ul className="dashboard__friends-list">
          {(friends.length === 0) && (
            <div style={{ color: "#bbb", padding: "16px" }}>Нет друзей</div>
          )}
          {friends.map(friendship => {
            const friendUser = getFriendUser(friendship, user.id);
            if (!friendUser) return null;
            return (
              <li key={friendship.id}>
                <FriendCard
                  user={friendUser}
                  onProfile={() => navigate(`/profile/${friendUser.id}`)}
                  actionButton={
                    <button
                      onClick={() => removeFriend({ friendshipId: friendship.id })}
                      disabled={isRemoving}
                    >
                      Удалить
                    </button>
                  }
                />
              </li>
            );
          })}
        </ul>
      )}

      {/* -- Блок заявок -- */}
      <h3 className="dashboard__section-subtitle">Ожидающие заявки</h3>
      {isLoadingRequests ? (
        <div>Загрузка заявок...</div>
      ) : errorRequests ? (
        <div>Ошибка: {String("status" in errorRequests ? errorRequests.status : errorRequests)}</div>
      ) : (
        <ul className="dashboard__friends-list">
          {(requests.length === 0) && (
            <div style={{ color: "#bbb", padding: "16px" }}>Нет ожидающих заявок</div>
          )}
          {requests.map(friendship => {
            const friendUser = getFriendUser(friendship, user.id);
            if (!friendUser) return null;
            const isIncoming = friendship.addressee.id === user.id;
            return (
              <li key={friendship.id}>
                <FriendCard
                  user={friendUser}
                  onProfile={() => navigate(`/profile/${friendUser.id}`)}
                  actionButton={
                    isIncoming ? (
                      <>
                        <button
                          onClick={() => acceptFriendRequest({ friendshipId: friendship.id })}
                          disabled={isAccepting}
                        >
                          Принять
                        </button>
                        <button
                          onClick={() => removeFriend({ friendshipId: friendship.id })}
                          disabled={isRemoving}
                        >
                          Отклонить
                        </button>
                      </>
                    ) : (
                      <span style={{ color: "#aaa" }}>Ожидает подтверждения</span>
                    )
                  }
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}