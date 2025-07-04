import { api } from '../../shared/api/baseApi';
import type { UserAchievement } from '../../entities/achievements/types';

export const achievementsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getUserAchievements: builder.query<UserAchievement[], void>({
      query: () => '/achievements',
      providesTags: [{ type: 'Achievements', id: 'USER' }],
    }),
    // Можно добавить getAllAchievements (справочник/каталог), если потребуется
    getAllAchievements: builder.query<any, void>({
      query: () => '/achievements/all',
      providesTags: [{ type: 'Achievements', id: 'ALL' }],
    }),
    getAchievementsByUserId: builder.query<UserAchievement[], number>({
      query: (userId) => `/achievements/user/${userId}`,
      providesTags: [{ type: 'Achievements', id: 'USER' }],
    }),
  }),
  overrideExisting: false,
});

export const { useGetUserAchievementsQuery, useGetAllAchievementsQuery, useGetAchievementsByUserIdQuery } = achievementsApi;
