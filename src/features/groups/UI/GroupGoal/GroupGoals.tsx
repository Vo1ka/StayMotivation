import { useGetGroupGoalsQuery } from "../../groupsApi";
import { GroupGoalProgress } from "../GroupGoalProgress/GroupGoalProgress";
import GroupGoalLeaderboard from "../GroupLeaderboard/GroupLeaderboard";

export default function GroupGoals({ groupId }: { groupId: number }) {
  const { data: goals = [], isLoading, error } = useGetGroupGoalsQuery(groupId);

  if (isLoading) return <div>Загрузка целей...</div>;
  if (error) return <div style={{ color: "red" }}>Ошибка загрузки целей</div>;

  return (
    <ul>
      {goals.map(goal => (
        <li key={goal.id}>
          <b>{goal.title}</b>
          <span>{goal.description}</span>
          <GroupGoalProgress groupId={groupId} goalId={goal.id} />
          <GroupGoalLeaderboard groupId={groupId} goalId={goal.id} />
        </li>
      ))}
    </ul>
  );
}