import { useParams } from "react-router-dom";
import { useGetGroupByIdQuery } from "../../features/groups/groupsApi";
import GroupGoals from "../../features/groups/UI/GroupGoal/GroupGoals";
import GroupMembers from "../../features/groups/UI/GroupMembers/GroupMembers";
import GroupGoalLeaderboard from "../../features/groups/UI/GroupLeaderboard/GroupLeaderboard";
import GroupChat from "../../features/groups/UI/GroupMessage/GroupChat";


export default function GroupDetailsPage() {
  const { groupId } = useParams<{ groupId: string }>();
  const numGroupId = Number(groupId);
  const { data: group, isLoading, error } = useGetGroupByIdQuery(numGroupId)
  if (isLoading) return <div>Загрузка группы...</div>;
  if (error) return <div>Ошибка загрузки группы</div>;
  if (!group) return <div>Группа не найдена</div>;

  return (
    <section className="dashboard__section dashboard__group-details">
      <h2>{group.title}</h2>
      {group.description && <p>{group.description}</p>}
      <GroupMembers groupId={numGroupId} />
      <GroupGoals groupId={numGroupId} />
      <GroupGoalLeaderboard groupId={numGroupId} goalId={0} />
      <GroupChat groupId={numGroupId} /> 
    </section>
  );
}
