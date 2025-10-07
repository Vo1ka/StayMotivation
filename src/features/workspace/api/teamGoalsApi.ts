import type { TeamGoal, CreateTeamGoalDto, TeamGoalStep, AddStepDto } from "../../../entities/workspace/types";
import { api } from "../../../shared/api/baseApi";


export const teamGoalsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Список командных целей
    getTeamGoals: builder.query<
      TeamGoal[],
      {
        workspaceId: number;
        status?: string;
        category?: string;
      }
    >({
      query: ({ workspaceId, ...params }) => ({
        url: `/workspaces/${workspaceId}/goals`,
        params,
      }),
      providesTags: (_result, _error, { workspaceId }) => [
        { type: 'TeamGoals', id: workspaceId },
      ],
    }),

    // Детали командной цели
    getTeamGoal: builder.query<
      TeamGoal, 
      { workspaceId: number; goalId: number }
    >({
      query: ({ workspaceId, goalId }) => `/workspaces/${workspaceId}/goals/${goalId}`,
      providesTags: (_result, _error, { goalId }) => [
        { type: 'TeamGoals', id: goalId },
      ],
    }),

    // Создать командную цель
    createTeamGoal: builder.mutation<
      TeamGoal,
      { workspaceId: number; data: CreateTeamGoalDto }
    >({
      query: ({ workspaceId, data }) => ({
        url: `/workspaces/${workspaceId}/goals`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (_result, _error, { workspaceId }) => [
        { type: 'TeamGoals', id: workspaceId },
      ],
    }),

    // ✅ Добавить шаг к командной цели (ИСПРАВЛЕНО)
    addTeamGoalStep: builder.mutation<
      TeamGoalStep,
      { workspaceId: number; goalId: number; data: AddStepDto } // ← Добавили workspaceId
    >({
      query: ({ workspaceId, goalId, data }) => ({
        url: `/workspaces/${workspaceId}/goals/${goalId}/steps`, // ← Теперь правильно
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (_result, _error, { workspaceId, goalId }) => [
        { type: 'TeamGoals', id: workspaceId },
        { type: 'TeamGoals', id: goalId },
      ],
    }),

    // Обновить командную цель
    updateTeamGoal: builder.mutation<
      TeamGoal,
      { workspaceId: number; goalId: number; data: Partial<CreateTeamGoalDto> }
    >({
      query: ({ workspaceId, goalId, data }) => ({
        url: `/workspaces/${workspaceId}/goals/${goalId}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { workspaceId, goalId }) => [
        { type: 'TeamGoals', id: workspaceId },
        { type: 'TeamGoals', id: goalId },
      ],
    }),

    // Удалить командную цель
    deleteTeamGoal: builder.mutation<
      void, 
      { workspaceId: number; goalId: number }
    >({
      query: ({ workspaceId, goalId }) => ({
        url: `/workspaces/${workspaceId}/goals/${goalId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { workspaceId }) => [
        { type: 'TeamGoals', id: workspaceId },
      ],
    }),
  }),
});

export const {
  useGetTeamGoalsQuery,
  useGetTeamGoalQuery,
  useCreateTeamGoalMutation,
  useAddTeamGoalStepMutation,
  useUpdateTeamGoalMutation,
  useDeleteTeamGoalMutation,
} = teamGoalsApi;
