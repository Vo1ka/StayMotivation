export interface Group {
  id: number;
  title: string;
  description?: string | null;
  createdAt: string;
  // members?: GroupMember[]; // если включается в ответ
  // goals?: GroupGoal[]; // если будет использоваться
}

export interface GroupMember {
  id: number;
  groupId: number;
  userId: number;
  role: "owner" | "admin" | "member";
  joinedAt: string;
  user: {
    id: number;
    name: string;
    avatarUrl?: string | null;
  }
}

export interface GroupGoal {
  id: number;
  groupId: number;
  title: string;
  description?: string | null;
  createdAt: string;
}
