export interface Step {
  id: number;
  goalId: number;
  value?: number | null;    // по БД
  note?: string | null;
  createdAt: string;
  isFlagged?: boolean;
  flagReason?: string | null;
}
