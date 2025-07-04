import { useNavigate } from "react-router-dom";
import { useGetMyGroupsQuery } from "../../groupsApi";
import './grouplist.css';

interface GroupListProps {
  onSelectGroup: (groupId: number) => void;
}

export default function GroupList({ onSelectGroup }: GroupListProps) {
  const { data: myGroups = [], isLoading, error } = useGetMyGroupsQuery();
  const navigate = useNavigate();
  if (isLoading) {
    return <div className="group-list__status">Загрузка групп...</div>;
  }
  if (error) {
    return <div className="group-list__status group-list__status--error">Ошибка загрузки групп</div>;
  }

  if (!myGroups.length) {
    return (
      <div className="group-list__status">
        У вас пока нет групп.{" "}
        <span
          className="group-list__create-link"
          role="button"
          tabIndex={0}
          onClick={() => {/* Можно прокинуть проп onCreate или setShowCreate(true) */}}
          onKeyDown={e => { if (e.key === "Enter") {/* То же что и onClick */} }}
        >
          Создайте свою!
        </span>
      </div>
    );
  }

  return (
    <ul className="group-list">
      {myGroups.map(gm => (
        <li
          key={gm.group.id}
          className="group-list__item"
          tabIndex={0}
          role="button"
          aria-label={`Выбрать группу ${gm.group.title}`}
          onClick={() => {
            onSelectGroup(gm.group.id);          // <- пробрасываешь наружу
            navigate(`/groups/${gm.group.id}`);  // <- переходишь на страницу
          }}
          onKeyDown={e => {
            if (e.key === "Enter" || e.key === " ") {
              onSelectGroup(gm.group.id);
              navigate(`/groups/${gm.group.id}`);
            }
          }}
        >
          <div className="group-list__main">
            <span className="group-list__title">{gm.group.title}</span>
            <span className="group-list__role">({gm.role})</span>
          </div>
          <div className="group-list__desc">{gm.group.description || "Без описания"}</div>
        </li>
      ))}
    </ul>
  );
}
