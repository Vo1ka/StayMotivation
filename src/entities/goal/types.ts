import type { PersonalSphere } from "../spheres/types";
import type { Step } from "./step/types";
import type { SubTask } from "./subtasks/types";


// Тип метрики для любого трека
export type ProgressType = 
  | 'quantity'    // Количество (раз, штук, книг)
  | 'days'        // Дней подряд (стрик)
  | 'subtasks'    // Список подзадач
  | 'duration'    // Время (минуты, часы)
  | 'weight'      // Вес (кг, фунты) - для спорта
  | 'distance'    // Дистанция (км, метры) - для спорта
  | 'reps_sets'   // Подходы × повторения - для спорта
  | 'pages'       // Страницы - для чтения
  | 'lessons'     // Уроки/модули - для обучения
  | 'practice'    // Практические задачи - для обучения
  | 'money'       // Деньги - для финансов
  | 'custom';     // Кастомный тип
export interface ProgressTemplate {
  id: string;
  name: string;
  description: string;
  type: ProgressType;
  icon: string;
  
  // Для каких сфер подходит
  applicableSpheres: PersonalSphere[];
  
  // Единицы измерения
  units: string[];
  defaultUnit: string;
  
  // Ограничения
  minValue: number;
  maxValue?: number;
  
  // Дополнительные параметры
  allowSubtasks?: boolean;
  allowNotes?: boolean;
  allowPhotos?: boolean;
  
  // Для составных целей (например, подходы × повторения)
  isComposite?: boolean;
  compositeFields?: {
    name: string;
    unit: string;
    defaultValue: number;
  }[];
}

export interface GoalTemplate {
  id: number;
  title: string;
  description?: string | null;
  category: string;
}


export interface Goal {
  id: number;
  sphere?: PersonalSphere;
  userId: number;
  title: string;
  description?: string | null;
  privacy?: 'public' | 'private' | 'friends-only' | null;
  progressType: ProgressType;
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
