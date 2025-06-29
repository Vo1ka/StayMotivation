import { api } from '../../shared/api/baseApi';
import type { Friendship } from '../../entities/friends/types';

export const friendsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Получить друзей и заявки (все дружбы, где ты requester или addressee)
    getFriends: builder.query<Friendship[], void>({
      query: () => '/friends',
      providesTags: [{ type: 'Friends', id: 'LIST' }],
    }),

    // Отправить заявку в друзья
    sendFriendRequest: builder.mutation<Friendship, { userId: number }>({
      query: ({ userId }) => ({
        url: `/friends/request/${userId}`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'Friends', id: 'LIST' }],
    }),

    // Принять заявку в друзья
    acceptFriendRequest: builder.mutation<Friendship, { friendshipId: number }>({
      query: ({ friendshipId }) => ({
        url: `/friends/accept/${friendshipId}`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'Friends', id: 'LIST' }],
    }),

    // Отклонить заявку или удалить друга
    removeFriend: builder.mutation<{ success: boolean }, { friendshipId: number }>({
      query: ({ friendshipId }) => ({
        url: `/friends/${friendshipId}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Friends', id: 'LIST' }],
    }),

    // Получить список всех входящих заявок (если нужно отдельным списком)
    getFriendRequests: builder.query<Friendship[], void>({
      query: () => '/friends/requests',
      providesTags: [{ type: 'Friends', id: 'REQUESTS' }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetFriendsQuery,
  useSendFriendRequestMutation,
  useAcceptFriendRequestMutation,
  useRemoveFriendMutation,
  useGetFriendRequestsQuery,
} = friendsApi;
