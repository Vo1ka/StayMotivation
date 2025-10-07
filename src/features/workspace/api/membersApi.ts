import type { InviteMemberDto , WorkspaceInvite, WorkspaceMember } from "../../../entities/workspace/types";
import { api } from "../../../shared/api/baseApi";

export const membersApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Список участников
    getMembers: builder.query<WorkspaceMember[], number>({
      query: (workspaceId) => `/workspaces/${workspaceId}/members`,
      providesTags: (_result, _error, workspaceId) => [
        { type: 'Members', id: workspaceId },
      ],
    }),

    // Пригласить участника
    inviteMember: builder.mutation<
      WorkspaceInvite,
      { workspaceId: number; data: InviteMemberDto }
    >({
      query: ({ workspaceId, data }) => ({
        url: `/workspaces/${workspaceId}/members/invite`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (_result, _error, { workspaceId }) => [
        { type: 'Members', id: workspaceId },
      ],
    }),

    // Получить мои приглашения
    getMyInvites: builder.query<WorkspaceInvite[], void>({
      query: () => '/workspaces/members/invites/my',
      providesTags: ['Invites'],
    }),

    // Принять приглашение
    acceptInvite: builder.mutation<any, string>({
      query: (token) => ({
        url: `/workspaces/members/accept/${token}`,
        method: 'POST',
      }),
      invalidatesTags: ['Workspaces', 'Invites'],
    }),

    // Покинуть workspace
    leaveWorkspace: builder.mutation<void, number>({
      query: (workspaceId) => ({
        url: `/workspaces/${workspaceId}/members/leave`,
        method: 'POST',
      }),
      invalidatesTags: ['Workspaces'],
    }),
  }),
});

export const {
  useGetMembersQuery,
  useInviteMemberMutation,
  useGetMyInvitesQuery,
  useAcceptInviteMutation,
  useLeaveWorkspaceMutation,
} = membersApi;
