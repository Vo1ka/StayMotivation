
import { useState } from "react";
import { useJoinGroupMutation, useSearchGroupsQuery } from "../../groupsApi";
import './groupsearch.css'

interface GroupSearchProps {
  onJoinSuccess?: (groupId: number) => void;
}

export default function GroupSearch({onJoinSuccess}:GroupSearchProps) {
  const [query, setQuery] = useState("");
  const { data: groups = [], isFetching } = useSearchGroupsQuery(query, { skip: !query });
  const [joinGroup, { isLoading: isJoining }] = useJoinGroupMutation();

  return (
   <div className="group-search">
    <input
        type="search"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Название или описание группы"
        className="group-search__input"
        aria-label="Поиск групп по названию или описанию"
    />
    <ul className="group-search__results" role="list">
        {isFetching && <li className="group-search__status">Поиск...</li>}
        {!isFetching && groups.length === 0 && <li className="group-search__empty">Группы не найдены</li>}
        {groups.map(group => (
        <li key={group.id} className="group-search__item">
            <span className="group-search__title">{group.title}</span>
            <button
              className="btn btn--join"
              onClick={async () => {
                await joinGroup({ groupId: group.id }).unwrap();
                if (onJoinSuccess) onJoinSuccess(group.id);
              }}
              disabled={isJoining}
              aria-disabled={isJoining}
            >
              Вступить
            </button>

        </li>
        ))}
    </ul>
    </div>

  );
}
