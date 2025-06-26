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
      invalidatesTags: (result, error, { goalId }) => [{ type: 'Goal' as const, id: goalId }],
    }),
    // ... другие endpoints
  }),
  overrideExisting: false,
});

export const {
  useGetGoalsQuery,
  useCreateGoalMutation,
  useAddStepMutation,
} = goalsApi;
