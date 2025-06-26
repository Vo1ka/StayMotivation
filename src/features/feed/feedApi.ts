import { api } from '../../shared/api/baseApi';
import type { ActivityEvent } from '../../entities/feed/types';

export const feedApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getFeed: builder.query<ActivityEvent[], void>({
      query: () => '/feed',
      providesTags: [{ type: 'Feed', id: 'LIST' }],
    }),
    // Возможна пагинация, getFeed: builder.query<...>({ query: ({ page, size }) => ... })
  }),
  overrideExisting: false,
});

export const { useGetFeedQuery } = feedApi;
