import type { Goal } from "../../../entities/goal/types";
import type { GoalFormValues } from "../UI/GoalForm";

// При необходимости, можно искать progressTemplateId по progressType
export function goalToFormValues(goal: Goal): GoalFormValues {
  return {
    sphere: goal.sphere ?? "education", // если sphere есть отдельно
    title: goal.title ?? "",
    description: goal.description ?? "",
    // progressTemplateId: "", // если требуется — ищи по progressType в PROGRESS_TEMPLATES
    progressTemplateId: "", // или можно вычислить отдельно, если шаблоны нужны
    unit: "", // только для формы
    targetValue: goal.targetValue ?? 1,
    privacy: (goal.privacy as "public" | "private" | "friends-only") ?? "public",
    subtasks: [], // если их нет, или бери из goal.subtasks
  };
}

export function formValuesToGoal(values: GoalFormValues): Partial<Goal> {
  return {
    sphere: values.sphere, // если поле есть в Goal
    title: values.title,
    description: values.description || null,
    privacy: values.privacy,
    targetValue: values.targetValue,
    // progressType: вычисли из шаблона по progressTemplateId (если нужно)
    // unit не нужен (только для формы/отображения)
  };
}

