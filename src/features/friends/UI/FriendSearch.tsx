import { useState } from "react";
import { useSendFriendRequestMutation } from "../friendsApi"; // импортируй из friendsApi
import type { User } from "../../../entities/user/types";

export function FriendSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<User[]>([]);
  const [sendRequest, { isLoading }] = useSendFriendRequestMutation();

  const handleSearch = async () => {
    // Предположим, есть эндпоинт /users/search?query=
    const resp = await fetch(`/users/search?query=${encodeURIComponent(query)}`);
    const users = await resp.json();
    setResults(users);
  };

  return (
    <div className="friend-search">
      <input
        type="search"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Имя или email"
      />
      <button onClick={handleSearch}>Поиск</button>

      <ul className="friend-search__results">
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
