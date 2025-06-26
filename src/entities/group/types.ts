import type { User } from '../user/types';

export type GroupRole = 'member' | 'admin' | 'owner';

export interface Group {
  id: number;
  title: string;
  description?: string | null;
  createdAt: string;
  // ...
}

export interface GroupMember {
  id: number;
  groupId: number;
  user: User;
  role: GroupRole;
  joinedAt: string;
}
