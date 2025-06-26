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
  type: 
    | 'goal_completed'
    | 'achievement'
    | 'friend_added'
    | 'progress_added'
    | string;
  user: {
    id: number;
    name: string;
    avatarUrl?: string | null;
  };
  createdAt: string; // из БД
  details: Record<string, any>;
}
