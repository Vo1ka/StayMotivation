import type { Sphere } from "../spheres/types";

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

export interface Step {
  id: string;
  goalId: string;
  date: string;
  progressValue: number;
}

export interface SubTask {
  id: string;
  title: string;
  progressValue: number;
  steps?: Step[];
}

export interface Goal {
  id: string;
  userId: string;
  sphere: Sphere;
  title: string;
  description?: string;
  progressTemplateId: string;
  progressType: ProgressType;
  unit: string;
  targetValue: number;
  steps: Step[];
  subtasks?: SubTask[];
  createdAt: string;
  startDate?: string;
  deadline?: string;
  preferredDaysPerWeek?: number;
  preferredHoursPerDay?: number;
}
