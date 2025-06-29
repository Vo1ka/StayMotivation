import { api } from "../../shared/api/baseApi";
import type { Group, GroupGoal, GroupMember } from "../../entities/group/types";
import type { GroupMessage } from "../../entities/groupMessages/types";

export const groupsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getMyGroups: builder.query<GroupMember[], void>({
      query: () => '/groups',
      providesTags: [{ type: 'Groups', id: 'LIST' }],
    }),
    createGroup: builder.mutation<Group, { title: string; description?: string }>({
      query: (body) => ({
        url: '/groups',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Groups', id: 'LIST' }],
    }),
    searchGroups: builder.query<Group[], string>({
      query: (query) => `/groups/search?query=${encodeURIComponent(query)}`,
    }),
    joinGroup: builder.mutation<GroupMember, { groupId: number }>({
      query: ({ groupId }) => ({
        url: `/groups/${groupId}/join`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'Groups', id: 'LIST' }],
    }),
    getGroupMembers: builder.query<GroupMember[], number>({
      query: (groupId) => `/groups/${groupId}/members`,
      providesTags: (result, error, groupId) => [{ type: 'Groups', id: groupId }],
    }),
    createGroupGoal: builder.mutation<GroupGoal, { groupId: number; title: string; description?: string }>({
      query: ({ groupId, title, description }) => ({
        url: `/groups/${groupId}/goals`,
        method: 'POST',
        body: { title, description },
      }),
      invalidatesTags: [{ type: 'Groups', id: 'GOALS' }],
    }),
    getGroupGoals: builder.query<GroupGoal[], number>({
      query: (groupId) => `/groups/${groupId}/goals`,
      providesTags: [{ type: 'Groups', id: 'GOALS' }],
    }),
    updateGroupGoalProgress: builder.mutation<any, { groupId: number; goalId: number; progress: number }>({
      query: ({ groupId, goalId, progress }) => ({
        url: `/groups/${groupId}/goals/${goalId}/progress`,
        method: 'PATCH',
        body: { progress },
      }),
      invalidatesTags: [{ type: 'Groups', id: 'GOALS' }],
    }),
    getGroupGoalLeaderboard: builder.query<any[], { groupId: number; goalId: number }>({
        query: ({ groupId, goalId }) => `/groups/${groupId}/goals/${goalId}/leaderboard`,
        providesTags: (result, error, { groupId, goalId }) => [
            { type: 'Groups', id: groupId },
            { type: 'Groups', id: `GOAL-${goalId}` },
        ],
    }),
    leaveGroup: builder.mutation<{ success: boolean }, { groupId: number }>({
        query: ({ groupId }) => ({
            url: `/groups/${groupId}/leave`,
            method: 'POST',
        }),
        invalidatesTags: [{ type: 'Groups', id: 'LIST' }],
    }),
    getGroupById: builder.query<Group, number>({
        query: (groupId) => `/groups/${groupId}`,
        providesTags: (result, error, groupId) => [{ type: 'Groups', id: groupId }],
    }),
    changeGroupMemberRole: builder.mutation<
        { success: boolean }, // или другой тип, если сервер возвращает что-то ещё
        { groupId: number; memberId: number; role: string }
        >({
        query: ({ groupId, memberId, role }) => ({
            url: `/groups/${groupId}/members/${memberId}/role`,
            method: "PATCH",
            body: { role },
        }),
        invalidatesTags: (result, error, { groupId }) => [
            { type: "Groups", id: groupId }
        ],
    }),
    removeGroupMember: builder.mutation<
        { success: boolean },
        { groupId: number; memberId: number }
        >({
        query: ({ groupId, memberId }) => ({
            url: `/groups/${groupId}/members/${memberId}`,
            method: "DELETE",
        }),
        invalidatesTags: (result, error, { groupId }) => [
            { type: "Groups", id: groupId }
        ],
    }),
     getGroupMessages: builder.query<GroupMessage[], number>({
      query: (groupId) => `/groups/${groupId}/chat`,
      providesTags: (result, error, groupId) => [{ type: "Groups", id: `MESSAGES-${groupId}` }],
    }),
    sendGroupMessage: builder.mutation<GroupMessage, { groupId: number; text: string }>({
      query: ({ groupId, text }) => ({
        url: `/groups/${groupId}/chat`,
        method: "POST",
        body: { text },
      }),
      invalidatesTags: (result, error, { groupId }) => [{ type: "Groups", id: `MESSAGES-${groupId}` }],
    }),
    // ... другие endpoints для leaderboard и т.д.
  }),
  overrideExisting: false,
});

export const {
  useGetMyGroupsQuery,
  useCreateGroupMutation,
  useSearchGroupsQuery,
  useJoinGroupMutation,
  useGetGroupMembersQuery,
  useCreateGroupGoalMutation,
  useGetGroupGoalsQuery,
  useUpdateGroupGoalProgressMutation,
  useGetGroupGoalLeaderboardQuery,
  useGetGroupByIdQuery,
  useLeaveGroupMutation,
  useChangeGroupMemberRoleMutation,
  useRemoveGroupMemberMutation,
  useGetGroupMessagesQuery,
  useSendGroupMessageMutation,
  // ...добавляй новые хуки сюда по мере расширения!
} = groupsApi;
