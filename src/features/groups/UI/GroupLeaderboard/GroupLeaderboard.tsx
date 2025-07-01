import { getFullUrl } from "../../../../shared/utils/getFullUrl";
import { useGetGroupGoalLeaderboardQuery } from "../../groupsApi";
import './groupLeaderboard.css'



interface LeaderboardEntry {
  user: { id: number; name: string; avatarUrl?: string | null };
  progress: number;
}

export default function GroupGoalLeaderboard({ groupId, goalId }: { groupId: number; goalId: number }) {
  const { data: leaderboard = [], isLoading, error } = useGetGroupGoalLeaderboardQuery({ groupId, goalId });

  if (isLoading) return <div>Загрузка лидерборда...</div>;
  if (error) return <div style={{ color: "red" }}>Ошибка загрузки лидерборда</div>;

  if (!leaderboard.length) {
    return <div style={{ color: "#bbb" }}>Пока никто не начал выполнение этой цели</div>;
  }

  return (
    <ul className="group-goal-leaderboard">
      {leaderboard.map((entry: LeaderboardEntry, idx) => (
        <li key={entry.user.id} className="group-goal-leaderboard__item">
          <span>{idx + 1}.</span>
          <img
            src={getFullUrl(entry.user.avatarUrl) || ""}
            alt={entry.user.name}
            width={24}
            height={24}
            style={{ borderRadius: "50%", marginRight: 8 }}
          />
          <span>{entry.user.name}</span>
          <span style={{ marginLeft: "auto", fontWeight: 600 }}>{entry.progress}</span>
        </li>
      ))}
    </ul>
  );
}
