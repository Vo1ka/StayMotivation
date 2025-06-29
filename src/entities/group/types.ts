import type { User } from "../user/types";

export interface Group {
  id: number;
  title: string;
  description?: string | null;
  createdAt: string;
}

export interface GroupMember {
  id: number;
  groupId: number;
  userId: number;
  role: string; // "owner" | "admin" | "member"
  joinedAt: string;
  group: Group; // <-- ключевой момент!
  user: User; // <--- обязательно!
}

export interface GroupGoal {
  id: number;
  groupId: number;
  title: string;
  description?: string | null;
  createdAt: string;
}
