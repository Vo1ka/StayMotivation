import type { User } from "../../user/types";
import type { Goal } from "../types";


export type ReportStatus = 'open' | 'in_review' | 'closed';

export interface Report {
  id: number;
  createdAt: string;
  reporter: User;
  targetUser?: User | null;
  targetGoal?: Goal | null;
  reason: string;
  status: ReportStatus;
  decision?: string | null;
}