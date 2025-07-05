import { api } from '../../shared/api/baseApi';
import type { Friendship } from '../../entities/friends/types';
import type { User } from '../../entities/user/types';

export const friendsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getFriends: builder.query<User[], void>({
      query: () => '/friends',
      providesTags: [{ type: 'Friends', id: 'LIST' }],
    }),
    getFriendRequests: builder.query<Friendship[], void>({
      query: () => '/friends/requests',
      providesTags: [{ type: 'Friends', id: 'REQUESTS' }],
    }),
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