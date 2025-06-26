import type { User } from '../user/types';

export type ActivityType =
  | 'goal_created'
  | 'goal_completed'
  | 'achievement_unlocked'
  | 'friend_added'
  | 'group_joined'
  | 'progress_added'
  | string;

export interface ActivityEvent {
  id: number;
  type: ActivityType;
  user: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  data?: Record<string, any>;         // дополнительные данные, зависит от типа события
  createdAt: string;
}
