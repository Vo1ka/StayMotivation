import type { Step } from "../../../entities/goal/step/types";
import type { Goal } from "../../../entities/goal/types";
import { api } from "../../../shared/api/baseApi";


// Типизируем tags (Goal) — теперь ошибок быть не должно!
export const goalsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getGoals: builder.query<Goal[], void>({
      query: () => '/goals',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Goal' as const, id })),
              { type: 'Goal' as const, id: 'LIST' },
            ]
          : [{ type: 'Goal' as const, id: 'LIST' }],
    }),

    createGoal: builder.mutation<Goal, Partial<Goal>>({
      query: (body) => ({
        url: '/goals',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Goal' as const, id: 'LIST' }],
    }),

    addStep: builder.mutation<Step, { goalId: number; value: number; note?: string }>({
      query: ({ goalId, value, note }) => ({
        url: `/goals/${goalId}/steps`,
        method: 'POST',
        body: { value, note },
      }),
      invalidatesTags: (_result, _error, { goalId }) => [{ type: 'Goal' as const, id: goalId }],
    }),
    updateGoal: builder.mutation<Goal, { goalId: number; updates: Partial<Goal> }>({
      query: ({ goalId, updates }) => ({
        url: `/goals/${goalId}`,
        method: "PATCH",
        body: updates,
      }),
      invalidatesTags: (_result, _error, { goalId }) => [{ type: "Goal" as const, id: goalId }],
      }),
      deleteGoal: builder.mutation<{ success: boolean }, number>({
        query: (goalId) => ({
          url: `/goals/${goalId}`,
          method: "DELETE",
        }),
        invalidatesTags: [{ type: "Goal" as const, id: "LIST" }],
      }),
  }),
  
  overrideExisting: false,
});

export const {
  useGetGoalsQuery,
  useCreateGoalMutation,
  useAddStepMutation,
  useUpdateGoalMutation,
  useDeleteGoalMutation
} = goalsApi;
