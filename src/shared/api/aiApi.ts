import { api } from './baseApi';

export interface AIMessage {
  id: number;
  type: 'celebration' | 'insight' | 'motivation' | 'recommendation' | 'challenge';
  priority: number;
  message: string;
  emoji: string;
  metadata: Record<string, any>;
  shown: boolean;
  dismissed: boolean;
  createdAt: string;
  expiresAt?: string;
}

export interface InsightsResponse {
  messages: AIMessage[];
  stats: {
    streak: number;
    totalProgress: number;
    activeGoals: number;
  };
}

export const aiApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getInsights: builder.query<InsightsResponse, void>({
      query: () => '/ai/insights',
      providesTags: ['Insights'],
    }),
    dismissMessage: builder.mutation<void, number>({
      query: (messageId) => ({
        url: `/ai/messages/${messageId}/dismiss`,
        method: 'POST',
      }),
      invalidatesTags: ['Insights'],
    }),
    markAsShown: builder.mutation<void, number>({
      query: (messageId) => ({
        url: `/ai/messages/${messageId}/shown`,
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useGetInsightsQuery,
  useDismissMessageMutation,
  useMarkAsShownMutation,
} = aiApi;
