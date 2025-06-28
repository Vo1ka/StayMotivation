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
  userId: number;
  user?: {
    id: number;
    name?: string;
    avatarUrl?: string;
  }; // если backend отдаёт user как объект
  type: string;
  data?: Record<string, any>;
  createdAt: string;
}
