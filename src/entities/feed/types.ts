export type ActivityType =
  | "goal_completed"
  | "achievement"
  | "friend_added"
  | "group_joined"
  | "progress_added";

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  user: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
  date: string;
  details: Record<string, React.ReactNode>; // поля, зависящие от типа события (например, { goalTitle: '...', achievementName: '...' })
}
