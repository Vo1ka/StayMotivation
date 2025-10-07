import type { Workspace, CreateWorkspaceDto } from "../../../entities/workspace/types";
import { api } from "../../../shared/api/baseApi";


export const workspaceApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Список workspaces пользователя
    getWorkspaces: builder.query<Workspace[], void>({
      query: () => '/workspaces',
      providesTags: ['Workspaces'],
    }),

    // Детали workspace
    getWorkspace: builder.query<Workspace, number>({
      query: (id) => `/workspaces/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Workspaces', id }],
    }),

    // Создать workspace
    createWorkspace: builder.mutation<Workspace, CreateWorkspaceDto>({
      query: (data) => ({
        url: '/workspaces',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Workspaces'],
    }),

    // Обновить workspace
    updateWorkspace: builder.mutation<
      Workspace,
      { id: number; data: Partial<CreateWorkspaceDto> }
    >({
      query: ({ id, data }) => ({
        url: `/workspaces/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Workspaces', id },
        'Workspaces',
      ],
    }),

    // Удалить workspace
    deleteWorkspace: builder.mutation<void, number>({
      query: (id) => ({
        url: `/workspaces/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Workspaces'],
    }),
  }),
});

export const {
  useGetWorkspacesQuery,
  useGetWorkspaceQuery,
  useCreateWorkspaceMutation,
  useUpdateWorkspaceMutation,
  useDeleteWorkspaceMutation,
} = workspaceApi;
