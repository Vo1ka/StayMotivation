import { useGetGroupMembersQuery } from "../../groupsApi";


export function GroupMembers({ groupId }: { groupId: number }) {
  const { data: members = [], isLoading, error } = useGetGroupMembersQuery(groupId);

  if (isLoading) return <div>Загрузка участников...</div>;
  if (error) return <div style={{ color: "red" }}>Ошибка загрузки участников</div>;

  return (
    <ul className="group-members-list">
      {members.map(member => (
        <li key={member.id}>
          <img src={member.user.avatarUrl || ""} alt={member.user.name} width={32} height={32} style={{ borderRadius: "50%" }} />
          <span>{member.user.name}</span>
          <span style={{ color: "#aaa", marginLeft: 8 }}>({member.role})</span>
        </li>
      ))}
    </ul>
  );
}
