import { useState, useEffect } from "react";
import { useSendFriendRequestMutation } from "../../friendsApi";
import { useSearchUsersQuery } from "../../../auth/model/userApi";
import './FriendSearch.css'

export function FriendSearch() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sendRequest, { isLoading }] = useSendFriendRequestMutation();
  const { data: results = [], isFetching } = useSearchUsersQuery(debouncedQuery, { skip: !debouncedQuery });

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedQuery(query.trim()), 400);
    return () => clearTimeout(handler);
  }, [query]);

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
        {results.map(user => (
          <li key={user.id} className="friend-search__item">
            <span className="friend-search__name">{user.name}</span>
            <button
              className="btn btn--add"
              onClick={() => sendRequest({ userId: user.id })}
              disabled={isLoading}
            >
              Добавить в друзья
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
