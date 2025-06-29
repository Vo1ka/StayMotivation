import { useGetMyGroupsQuery } from "../../groupsApi";


export function GroupList({ onSelectGroup }: { onSelectGroup: (groupId: number) => void }) {
  const { data: myGroups = [], isLoading, error } = useGetMyGroupsQuery();

  if (isLoading) return <div>Загрузка групп...</div>;
  if (error) return <div style={{ color: "red" }}>Ошибка загрузки групп</div>;

  if (!myGroups.length) {
    return <div>У вас пока нет групп. <span style={{ color: "#12ef93", cursor: "pointer" }}>Создайте свою!</span></div>;
  }

  return (
    <ul className="group-list">
      {myGroups.map(gm => (
        <li key={gm.id} className="group-list__item" onClick={() => onSelectGroup(gm.group.id)}>
          <div className="group-list__main">
            <span className="group-list__title">{gm.group.title}</span>
            <span className="group-list__role">({gm.role})</span>
          </div>
          <div className="group-list__desc">{gm.group.description}</div>
        </li>
      ))}
    </ul>
  );
}
