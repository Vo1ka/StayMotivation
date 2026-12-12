import type { Goal } from "../../../entities/goal/types";
import type { CreateGoalPayload } from "../api/goalsApi";
import type { GoalFormValues } from "../UI/GoalForm";

export function goalToFormValues(goal: Goal): GoalFormValues {
  return {
    sphere: goal.sphere ?? "education",
    title: goal.title ?? "",
    description: goal.description ?? "",
    progressTemplateId: goal.progressType,
    unit: goal.unit ?? "",
    targetValue: goal.targetValue ?? 1,
    privacy: (goal.privacy as "public" | "private" | "friends-only") ?? "private",
    subtasks: (goal.subtasks ?? []).map(({title}) => ({title})),
  };
}

export function formValuesToGoal(values: GoalFormValues): Partial<Goal> {
  return {
    sphere: values.sphere ,
    title: values.title,
    description: values.description || null,
    privacy: values.privacy,
    targetValue: values.targetValue,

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
