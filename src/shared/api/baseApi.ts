// src/shared/api/baseApi.ts

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '../../features/auth/model/authSlice';

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as { auth?: { accessToken?: string } };
    const token = state?.auth?.accessToken;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  }
});

const baseQueryWithAuth: typeof baseQuery = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);
  if (result?.error?.status === 401 || result?.error?.status === 403) {
    api.dispatch(logout());
    // здесь можно редиректить, если есть access к history/router
  }
  return result;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  tagTypes: [
    // Существующие
    'Goal',
    'Friends',
    'Feed',
    'Achievements',
    'User',
    'Insights',
    
    // 🆕 Workspace теги (убираем Groups, добавляем Workspace)
    'Workspaces',      // Список workspaces
    'Members',         // Участники workspace
    'TeamGoals',       // Командные цели
    'TeamGoalSteps',   // Шаги командных целей
    'Invites',         // Приглашения
    'Analytics',       // Аналитика команды
  ],
  endpoints: () => ({}),
});

export const baseApi = api;
export default api;