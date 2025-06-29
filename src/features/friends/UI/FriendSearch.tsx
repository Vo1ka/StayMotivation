import { useState, useEffect } from "react";
import { useSendFriendRequestMutation } from "../friendsApi";
import { useSearchUsersQuery } from "../../auth/model/userApi";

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
      />
      <ul className="friend-search__results">
        {isFetching && <li>Поиск...</li>}
        {results.map(user => (
          <li key={user.id}>
            <span>{user.name}</span>
            <button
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
