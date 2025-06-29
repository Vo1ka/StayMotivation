import { api } from "../../shared/api/baseApi";
import type { Group, GroupMember } from "../../entities/group/types";

export const groupsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Получить список групп пользователя (ответ: массив GroupMember с group)
    getMyGroups: builder.query<
        { id: number; role: string; group: Group }[],
        void
        >({
        query: () => "/groups",
        providesTags: [{ type: "Groups", id: "LIST" }],
        }),

    // Создать группу
    createGroup: builder.mutation<Group, { title: string; description?: string }>(
      {
        query: (body) => ({
          url: "/groups",
          method: "POST",
          body,
        }),
        invalidatesTags: [{ type: "Groups", id: "LIST" }],
      }
    ),

    // Вступить в группу
    joinGroup: builder.mutation<GroupMember, { groupId: number }>({
      query: ({ groupId }) => ({
        url: `/groups/${groupId}/join`,
        method: "POST",
      }),
      invalidatesTags: [{ type: "Groups", id: "LIST" }],
    }),

    // Получить участников группы
    getGroupMembers: builder.query<GroupMember[], number>({
      query: (groupId) => `/groups/${groupId}/members`,
      providesTags: (result, error, groupId) => [{ type: "Groups", id: groupId }],
    }),
    // Можно добавить: getGroupById, createGoalInGroup, и т.д.
  }),
  overrideExisting: false,
});

export const {
  useGetMyGroupsQuery,
  useCreateGroupMutation,
  useJoinGroupMutation,
  useGetGroupMembersQuery,
} = groupsApi;
