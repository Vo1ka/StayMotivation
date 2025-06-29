export interface GroupMessage {
  id: number;
  groupId: number;
  userId: number;
  text: string;
  createdAt: string;
  user?: {
    id: number;
    name: string;
    avatarUrl?: string | null;
  };
}