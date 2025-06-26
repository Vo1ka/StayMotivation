export interface SubTask {
  id: number;
  goalId: number;
  title: string;
  completed: boolean;
  isFlagged?: boolean;
  flagReason?: string | null;
}
