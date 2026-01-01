import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '../../features/auth/model/authSlice';

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || 'https://trackerbackend-so26.onrender.com/api',
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as { auth?: { accessToken?: string } };
    const token = state?.auth?.accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }
});

const baseQueryWithAuth: typeof baseQuery = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);
  
  // ✅ ИСПРАВЛЕНИЕ: Разлогиниваем ТОЛЬКО при 401/403 от критичных endpoints
  if (result?.error?.status === 401 || result?.error?.status === 403) {
    const url = typeof args === 'string' ? args : args.url;
    
    console.warn('⚠️ 401/403 error from:', url);
    
    // Разлогиниваем только если это auth endpoint
    if (url === '/auth/me' || url?.includes('/auth/')) {
      console.log('❌ Critical auth error, logging out');
      api.dispatch(logout());
    } else {
      console.log('⚠️ Non-critical 401 from:', url, '- keeping session');
    }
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
    
    // Workspace теги
    'Workspaces',
    'Members',
    'TeamGoals',
    'TeamGoalSteps',
    'Invites',
    'Analytics',
  ],
  endpoints: () => ({}),
});

export const baseApi = api;
export default api;
