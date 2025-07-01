import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../../../../app/store";
import type { Friendship } from "../../../../entities/friends/types";
import type { User } from "../../../../entities/user/types";
import { getFullUrl } from "../../../../shared/utils/getFullUrl";
import { useGetFriendsQuery, useGetFriendRequestsQuery, useAcceptFriendRequestMutation, useRemoveFriendMutation } from "../../friendsApi";
import { FriendCard } from "../FriendCard/FriendCard";
import { FriendSearch } from "../FriendSearch/FriendSearch";
import './friendsection.css'

function getFriendUser(friendship: Friendship, myId: number): User | null {
  if (!friendship || !friendship.addressee || !friendship.requester) return null;
  return friendship.addressee.id === myId ? friendship.requester : friendship.addressee;
}

export function FriendsSection() {
  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();

  const { data: friends = [], isLoading: isLoadingFriends, error: errorFriends } = useGetFriendsQuery();
  const { data: requests = [], isLoading: isLoadingRequests, error: errorRequests } = useGetFriendRequestsQuery();

  const [acceptFriendRequest, { isLoading: isAccepting }] = useAcceptFriendRequestMutation();
  const [removeFriend, { isLoading: isRemoving }] = useRemoveFriendMutation();

  if (!user) return <div>Нет данных о пользователе</div>;

  return (
    <section className="dashboard__block dashboard__friends">
      <h2 className="dashboard__section-title">Друзья</h2>
      <FriendSearch />
      <ul className="dashboard__friends-list">
        {isLoadingFriends ? (
          <li className="dashboard__friends-status">Загрузка друзей...</li>
        ) : errorFriends ? (
          <li className="dashboard__friends-status">Ошибка: {String(errorFriends)}</li>
        ) : friends.length === 0 ? (
          <li className="dashboard__friends-status">Нет друзей</li>
        ) : (
          friends.map(friendship => {
            const friendUser = getFriendUser(friendship, user.id);
            if (!friendUser) return null;
            return (
              <li key={friendship.id}>
                <FriendCard
                  user={{
                    ...friendUser,
                    avatarUrl: getFullUrl(friendUser.avatarUrl),
                  }}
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
          })
        )}
      </ul>
      <h3 className="dashboard__section-subtitle">Ожидающие заявки</h3>
      <ul className="dashboard__friends-list">
        {isLoadingRequests ? (
          <li className="dashboard__friends-status">Загрузка заявок...</li>
        ) : errorRequests ? (
          <li className="dashboard__friends-status">Ошибка: {String(errorRequests)}</li>
        ) : requests.length === 0 ? (
          <li className="dashboard__friends-status">Нет ожидающих заявок</li>
        ) : (
          requests.map(friendship => {
            const friendUser = getFriendUser(friendship, user.id);
            if (!friendUser) return null;
            const isIncoming = friendship.addressee.id === user.id;
            return (
              <li key={friendship.id}>
                <FriendCard
                  user={{
                    ...friendUser,
                    avatarUrl: getFullUrl(friendUser.avatarUrl),
                  }}
                  onProfile={() => navigate(`/profile/${friendUser.id}`)}
                  actionButton={
                    isIncoming
                      ? (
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
          })
        )}
      </ul>
    </section>
  );
}
