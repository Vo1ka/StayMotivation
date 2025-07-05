import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useSendFriendRequestMutation, useGetFriendsQuery, useGetFriendRequestsQuery } from "../../friendsApi";
import { useSearchUsersQuery } from "../../../auth/model/userApi";
import type { RootState } from "../../../../app/store";
import './FriendSearch.css';

export function FriendSearch() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sendRequest, { isLoading: isSending, error: sendError, isSuccess }] = useSendFriendRequestMutation();

  const myUser = useSelector((state: RootState) => state.auth.user);
  const { data: friends = [] } = useGetFriendsQuery();
  const { data: requests = [] } = useGetFriendRequestsQuery();
  const { data: results = [], isFetching } = useSearchUsersQuery(debouncedQuery, { skip: !debouncedQuery });
  

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedQuery(query.trim()), 400);
    return () => clearTimeout(handler);
  }, [query]);
  
  if (!myUser) return <div>Нет пользователя</div>;

   const friendsIds = friends.map(f => f.id);


   const outgoingIds = requests.map(r => r.id); 


    const incomingIds = requests
      .filter(r => r && r.requester && r.addressee && r.status === "pending" && r.addressee.id === myUser.id)
      .map(r => r.requester.id);
  return (
    <div className="friend-search">
      <input
        type="search"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Имя или email"
        className="friend-search__input"
        aria-label="Поиск друзей по имени или email"
      />
      <ul className="friend-search__results">
        {isFetching && <li className="friend-search__status">Поиск...</li>}
        {results.length === 0 && !isFetching && <li className="friend-search__empty">Ничего не найдено</li>}
        {results
          .filter(user => user.id !== myUser.id) // не показываем себя
          .map(user => {
            const isFriend = friendsIds.includes(user.id);
            const isOutgoing = outgoingIds.includes(user.id);
            const isIncoming = incomingIds.includes(user.id);

            let action = (
              <button
                className="btn btn--add"
                onClick={() => sendRequest({ userId: user.id })}
                disabled={isSending || isFriend || isOutgoing}
              >
                Добавить в друзья
              </button>
            );
            if (isFriend) action = <span className="friend-search__status">Уже в друзьях</span>;
            else if (isOutgoing) action = <span className="friend-search__status">Заявка отправлена</span>;
            else if (isIncoming) action = <span className="friend-search__status">Вам поступила заявка</span>;

            return (
              <li key={user.id} className="friend-search__item">
                <span className="friend-search__name">{user.name}</span>
                {action}
              </li>
            );
          })}
      </ul>
      {sendError && <div className="friend-search__error">Ошибка: {(sendError as any).data?.message || "Не удалось отправить заявку"}</div>}
      {isSuccess && <div className="friend-search__status">Заявка отправлена!</div>}
    </div>
  );
}
