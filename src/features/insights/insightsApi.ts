import { api } from '../../shared/api/baseApi';

interface SphereDistribution {
  sphere: string;
  events: number;
  weight: number;
}

export interface BalanceInsight {
  balanceScore: number;
  perSphere: SphereDistribution[];
  streakDays: number;
  adherenceRate: number;
  lastActiveAt: string | null;
  totalEvents: number;
  windowDays: number;
}

export const insightsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getBalance: builder.query<BalanceInsight, { window?: 14 | 30 }>({
      query: ({ window = 14 }) => `/insights/balance?window=${window}`,
      providesTags: ['Insights'], 
    }),
  }),
});

export const { useGetBalanceQuery } = insightsApi;
