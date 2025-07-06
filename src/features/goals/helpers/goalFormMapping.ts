import type { Goal } from "../../../entities/goal/types";
import type { CreateGoalPayload } from "../api/goalsApi";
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
    sphere: values.sphere , // если в Goal sphere: string
    title: values.title,
    description: values.description || null,
    privacy: values.privacy,
    targetValue: values.targetValue,
    // остальное добавляй по необходимости
  };
}

export function formValuesToCreateGoalPayload(
  values: GoalFormValues,
  template: { type: string }
): CreateGoalPayload {
  return {
    sphere: values.sphere,
    title: values.title,
    description: values.description,
    progressTemplateId: values.progressTemplateId,
    unit: values.unit,
    targetValue: values.targetValue,
    privacy: values.privacy,
    subtasks: values.subtasks?.map(sub => ({ title: sub.title })),
    progressType: template.type,
  };
}
