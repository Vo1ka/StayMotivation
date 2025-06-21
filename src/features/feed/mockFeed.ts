import type { ActivityEvent } from "../../entities/feed/types";

export const MOCK_FEED: ActivityEvent[] = [
  {
    id: '1',
    type: 'goal_completed',
    user: { id: 'u1', name: 'Иван', avatarUrl: 'https://...' },
    date: '2025-06-18T12:20:00Z',
    details: { goalTitle: 'Книга «Как развивать себя»' }
  },
  {
    id: '2',
    type: 'achievement',
    user: { id: 'u2', name: 'Ольга', avatarUrl: 'https://...' },
    date: '2025-06-16T15:40:00Z',
    details: { achievementName: '10 целей', achievementIcon: '🏅' }
  },
  {
    id: '3',
    type: 'progress_added',
    user: { id: 'u1', name: 'Иван', avatarUrl: 'https://...' },
    date: '2025-06-15T19:11:00Z',
    details: { goalTitle: 'Книга «Как развивать себя»', added: 30, unit: 'страниц' }
  },
  // ...
];
