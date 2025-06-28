import { api } from '../../shared/api/baseApi';
import type { Friendship } from '../../entities/friends/types';

export const friendsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getFriends: builder.query<Friendship[], void>({
      query: () => '/friends',
      providesTags: [{ type: 'Friends', id: 'LIST' }],
    }),
    // Тут можно добавить другие endpoints: запросы, удаление, добавление и т.д.
  }),
  overrideExisting: false,
});

export const { useGetFriendsQuery } = friendsApi;
