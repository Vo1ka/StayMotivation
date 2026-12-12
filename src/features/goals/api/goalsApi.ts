import type { Step } from "../../../entities/goal/step/types";
import type { Goal } from "../../../entities/goal/types";
import { api } from "../../../shared/api/baseApi";

// Тип для создания цели (только нужные поля для запроса)
export type CreateGoalPayload = {
  sphere: string;
  title: string;
  description?: string;
  progressTemplateId: string;
  progressType: string,
  unit: string;
  targetValue: number;
  privacy: "public" | "private" | "friends-only";
  subtasks?: { title: string }[];
};

export const goalsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Получить список целей (всех или только по сфере)
    getGoals: builder.query<Goal[], { sphere?: string } | void>({
      query: (params) => {
        if (params && params.sphere) {
          return `/goals?sphere=${params.sphere}`;
        }
        return '/goals';
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Goal' as const, id })),
              { type: 'Goal' as const, id: 'LIST' },
            ]
          : [{ type: 'Goal' as const, id: 'LIST' }],
    }),

    // Создать новую цель
    createGoal: builder.mutation<Goal, CreateGoalPayload>({
      query: (body) => ({
        url: '/goals',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Goal' as const, id: 'LIST' }, 'Insights', 'Achievements'],
    }),

    // Добавить шаг к цели
    addStep: builder.mutation<Step, { goalId: number; value: number; note?: string }>({
      query: ({ goalId, value, note }) => ({
        url: `/goals/${goalId}/steps`,
        method: 'POST',
        body: { value, note },
      }),
      invalidatesTags: (_result, _error, { goalId }) => [
        { type: 'Goal' as const, id: goalId }, 'Insights', 'Achievements',
      ],
    }),

    deleteStep: builder.mutation<{ message: string }, { goalId: number; stepId: number }>({
      query: ({ goalId, stepId }) => ({
        url: `/goals/${goalId}/steps/${stepId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { goalId }) => [
        { type: 'Goal' as const, id: goalId }, 'Insights', 'Achievements',
      ],
    }),

    // Обновить цель
    updateGoal: builder.mutation<Goal, { goalId: number; updates: Partial<Goal> }>({
      query: ({ goalId, updates }) => ({
        url: `/goals/${goalId}`,
        method: "PATCH",
        body: updates,
      }),
      invalidatesTags: [{ type: 'Goal', id: 'LIST' }, 'Insights', 'Achievements'],
    }),

    // Удалить цель
    deleteGoal: builder.mutation<{ success: boolean }, number>({
      query: (goalId) => ({
        url: `/goals/${goalId}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: 'Goal' as const, id: 'LIST' }, 'Insights'],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetGoalsQuery,
  useCreateGoalMutation,
  useAddStepMutation,
  useDeleteStepMutation,
  useUpdateGoalMutation,
  useDeleteGoalMutation
} = goalsApi;
