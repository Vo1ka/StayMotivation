import type { Sphere } from "../spheres/types";
import type { Step } from "./step/types";
import type { SubTask } from "./subtasks/types";


// Тип метрики для любого трека
export type ProgressType = "quantity" | "days" | "subtasks" | "duration";

export interface ProgressTemplate {
  id: string;
  name: string;
  description: string;
  type: ProgressType;
  units: string[]; // Возможные единицы ("раз", "часов", "элементов")
  defaultUnit: string;
  minValue?: number;
  maxValue?: number;
  allowSubtasks?: boolean;
}

export interface GoalTemplate {
  id: number;
  title: string;
  description?: string | null;
  category: string;
}


export interface Goal {
  id: number;
  sphere?: Sphere;
  userId: number;
  title: string;
  description?: string | null;
  privacy?: 'public' | 'private' | 'friends-only' | null;
  progressType: ProgressType;
  unit?: string | null;
  targetValue?: number | null;
  createdAt: string;
  updatedAt: string;
  completedAt?: string | null;
  isFlagged?: boolean;
  flagReason?: string | null;
  templateId?: number | null;
  steps: Step[];
  subtasks: SubTask[];
}
