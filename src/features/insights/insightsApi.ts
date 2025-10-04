import { api } from '../../shared/api/baseApi';

interface SphereDistribution {
  sphere: string;
  events: number;
  weight: number;
}

export interface CalendarDay {
  date: string;
  count: number;
  level: number;
}

export interface CalendarInsight {
  days: CalendarDay[];
  totalDays: number;
  activeDays: number;
  totalEvents: number;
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
     getCalendar: builder.query<CalendarInsight, { days?: number }>({
      query: ({ days = 90 }) => `/insights/calendar?days=${days}`,
      providesTags: ['Insights'],
    }),
  }),
});

export const { useGetBalanceQuery, useGetCalendarQuery } = insightsApi;
