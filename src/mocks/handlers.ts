import { http, HttpResponse } from 'msw'

export const handlers = [
  http.get('/api/user', () => {
    return HttpResponse.json({
      id: '1',
      name: 'Test User',
      email: 'test@example.com',
      avatarUrl: 'https://...',
    })
  }),

  http.post('/api/login', async ({ request }) => {
    // Явно приведи к типу объект
    const { email, password } = (await request.json()) as { email: string; password: string };
    return HttpResponse.json({
      id: '1',
      name: 'Test User',
      email,
      avatarUrl: 'https://...',
    });
  }),

  http.get('/api/goals', () => {
    return HttpResponse.json([
      {
        id: 'g1',
        userId: '1',
        sphere: 'education',
        title: 'Прочитать 5 книг',
        description: 'В этом году прочитать 5 новых книг',
        progress: 60,
        targetValue: 5,
        unit: 'книг',
        steps: [
          { id: 'gs1', goalId: 'g1', date: '2025-06-08', progressValue: 1 },
        ],
        createdAt: '2025-01-01',
      },
    ])
  }),

  http.get('/api/achievements', () => {
    return HttpResponse.json([
      {
        id: 'a1',
        name: 'Первая цель!',
        description: 'Вы выполнили свою первую цель!',
        icon: '🏆',
        criteria: 'completedGoals',
        value: 1,
        progress: 1,
        achievedAt: '2025-06-08',
      },
    ])
  }),

  http.get('/api/friends', () => {
    return HttpResponse.json([
      { id: '2', name: 'Alice', avatarUrl: 'https://...', progress: 80 },
      { id: '3', name: 'Bob', avatarUrl: 'https://...', progress: 30 },
    ])
  }),
];
