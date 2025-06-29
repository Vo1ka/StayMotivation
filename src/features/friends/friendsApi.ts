import { api } from '../../shared/api/baseApi';
import type { Friendship } from '../../entities/friends/types';

export const friendsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Список подтвержденных друзей (или всех friendship, если бэк это поддерживает)
    getFriends: builder.query<Friendship[], void>({
      query: () => '/friends',
      providesTags: [{ type: 'Friends', id: 'LIST' }],
    }),

    // Заявки в друзья (pending, входящие и/или исходящие)
    getFriendRequests: builder.query<Friendship[], void>({
      query: () => '/friends/requests',
      providesTags: [{ type: 'Friends', id: 'REQUESTS' }],
    }),

    // Остальные мутации (добавление, принятие, отклонение)
    sendFriendRequest: builder.mutation<Friendship, { userId: number }>({
      query: ({ userId }) => ({
        url: `/friends/request/${userId}`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'Friends', id: 'LIST' }, { type: 'Friends', id: 'REQUESTS' }],
    }),
    acceptFriendRequest: builder.mutation<Friendship, { friendshipId: number }>({
      query: ({ friendshipId }) => ({
        url: `/friends/accept/${friendshipId}`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'Friends', id: 'LIST' }, { type: 'Friends', id: 'REQUESTS' }],
    }),
    removeFriend: builder.mutation<{ success: boolean }, { friendshipId: number }>({
      query: ({ friendshipId }) => ({
        url: `/friends/${friendshipId}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Friends', id: 'LIST' }, { type: 'Friends', id: 'REQUESTS' }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetFriendsQuery,
  useGetFriendRequestsQuery,
  useSendFriendRequestMutation,
  useAcceptFriendRequestMutation,
  useRemoveFriendMutation,
} = friendsApi;
