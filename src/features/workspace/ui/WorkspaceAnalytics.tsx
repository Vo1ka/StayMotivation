import { useParams } from 'react-router-dom';
import {
  IconTrendingUp,
  IconUsers,
  IconTarget,
  IconFlame,
  IconClock,
  IconCalendar,
} from '@tabler/icons-react';
import './WorkspaceAnalytics.css';
import { useGetMembersQuery } from '../api/membersApi';
import { useGetTeamGoalsQuery } from '../api/teamGoalsApi';

// Мокированные данные для графиков
const MOCK_ACTIVITY_DATA = [
  { date: 'Пн', steps: 45 },
  { date: 'Вт', steps: 52 },
  { date: 'Ср', steps: 38 },
  { date: 'Чт', steps: 65 },
  { date: 'Пт', steps: 58 },
  { date: 'Сб', steps: 42 },
  { date: 'Вс', steps: 35 },
];

const MOCK_CATEGORY_DATA = [
  { category: 'Разработка', count: 8, progress: 65 },
  { category: 'Продажи', count: 5, progress: 80 },
  { category: 'Маркетинг', count: 3, progress: 45 },
  { category: 'HR', count: 2, progress: 90 },
];

const MOCK_ACTIVE_HOURS = [
  { hour: '9-10', percent: 45 },
  { hour: '10-11', percent: 38 },
  { hour: '14-15', percent: 52 },
  { hour: '15-16', percent: 35 },
  { hour: '18-19', percent: 28 },
];

export function WorkspaceAnalytics() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const workspaceIdNum = Number(workspaceId);

  const { data: members = [] } = useGetMembersQuery(workspaceIdNum);
  const { data: goals = [] } = useGetTeamGoalsQuery({
    workspaceId: workspaceIdNum,
  });

  // Вычисляем реальную статистику
  const activeGoals = goals.filter((g) => g.status === 'active').length;
  const completedGoals = goals.filter((g) => g.status === 'completed').length;
  const avgProgress =
    goals.length > 0
      ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)
      : 0;

  const topContributors = members
    .filter((m) => m.stats)
    .sort((a, b) => (b.stats?.totalContribution || 0) - (a.stats?.totalContribution || 0))
    .slice(0, 5);

  return (
    <div className="workspace-analytics">
      {/* Header */}
      <header className="workspace-analytics__header">
        <h1>Аналитика</h1>
        <div className="period-selector">
          <button className="period-btn active">Неделя</button>
          <button className="period-btn">Месяц</button>
          <button className="period-btn">Квартал</button>
        </div>
      </header>

      {/* Stats Overview */}
      <section className="analytics-stats">
        <div className="stat-card">
          <div className="stat-card__icon" style={{ background: 'rgba(18, 239, 147, 0.1)' }}>
            <IconTarget size={24} stroke={1.5} style={{ color: '#12ef93' }} />
          </div>
          <div className="stat-card__content">
            <span className="stat-card__label">Активные цели</span>
            <span className="stat-card__value">{activeGoals}</span>
            <span className="stat-card__change positive">+12% за неделю</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon" style={{ background: 'rgba(99, 102, 241, 0.1)' }}>
            <IconUsers size={24} stroke={1.5} style={{ color: '#6366f1' }} />
          </div>
          <div className="stat-card__content">
            <span className="stat-card__label">Активных участников</span>
            <span className="stat-card__value">{members.length}</span>
            <span className="stat-card__change positive">+2 за неделю</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon" style={{ background: 'rgba(251, 191, 36, 0.1)' }}>
            <IconTrendingUp size={24} stroke={1.5} style={{ color: '#fbbf24' }} />
          </div>
          <div className="stat-card__content">
            <span className="stat-card__label">Средний прогресс</span>
            <span className="stat-card__value">{avgProgress}%</span>
            <span className="stat-card__change positive">+8% за неделю</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon" style={{ background: 'rgba(239, 68, 68, 0.1)' }}>
            <IconFlame size={24} stroke={1.5} style={{ color: '#ef4444' }} />
          </div>
          <div className="stat-card__content">
            <span className="stat-card__label">Завершено</span>
            <span className="stat-card__value">{completedGoals}</span>
            <span className="stat-card__change positive">+5 за неделю</span>
          </div>
        </div>
      </section>

      {/* Charts Grid */}
      <div className="analytics-grid">
        {/* Activity Chart */}
        <div className="analytics-card analytics-card--large">
          <div className="analytics-card__header">
            <h2>Активность команды</h2>
            <IconCalendar size={20} stroke={1.5} />
          </div>
          <div className="activity-chart">
            {MOCK_ACTIVITY_DATA.map((day, index) => (
              <div key={index} className="activity-chart__bar">
                <div
                  className="activity-chart__fill"
                  style={{
                    height: `${(day.steps / 65) * 100}%`,
                    background: day.steps > 50 ? '#12ef93' : '#6366f1',
                  }}
                  title={`${day.steps} шагов`}
                />
                <span className="activity-chart__label">{day.date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Contributors */}
        <div className="analytics-card">
          <div className="analytics-card__header">
            <h2>Топ участников</h2>
            <IconUsers size={20} stroke={1.5} />
          </div>
          <div className="leaderboard">
            {topContributors.map((member, index) => (
              <div key={member.id} className="leaderboard__item">
                <span className="leaderboard__rank">{index + 1}</span>
                <div className="leaderboard__user">
                  {member.avatarUrl ? (
                    <img src={member.avatarUrl} alt={member.name} className="avatar-small" />
                  ) : (
                    <div className="avatar-small avatar-placeholder">
                      {member.name?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                  <span>{member.name}</span>
                </div>
                <span className="leaderboard__value">
                  +{member.stats?.totalContribution || 0}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Active Hours */}
        <div className="analytics-card">
          <div className="analytics-card__header">
            <h2>Активные часы</h2>
            <IconClock size={20} stroke={1.5} />
          </div>
          <div className="hours-chart">
            {MOCK_ACTIVE_HOURS.map((hour, index) => (
              <div key={index} className="hours-chart__row">
                <span className="hours-chart__label">{hour.hour}</span>
                <div className="hours-chart__bar-container">
                  <div
                    className="hours-chart__bar"
                    style={{ width: `${hour.percent}%` }}
                  />
                </div>
                <span className="hours-chart__value">{hour.percent}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="analytics-card">
          <div className="analytics-card__header">
            <h2>По категориям</h2>
            <IconTarget size={20} stroke={1.5} />
          </div>
          <div className="category-list">
            {MOCK_CATEGORY_DATA.map((cat, index) => (
              <div key={index} className="category-item">
                <div className="category-item__header">
                  <span className="category-item__name">{cat.category}</span>
                  <span className="category-item__count">{cat.count} целей</span>
                </div>
                <div className="category-item__progress">
                  <div className="progress-bar-small">
                    <div
                      className="progress-fill-small"
                      style={{ width: `${cat.progress}%` }}
                    />
                  </div>
                  <span className="category-item__percent">{cat.progress}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Insights (Mock) */}
      <div className="analytics-insights">
        <div className="analytics-insights__header">
          <h2>💡 AI Инсайты</h2>
          <span className="badge">Beta</span>
        </div>
        <div className="insights-grid">
          <div className="insight-card positive">
            <span className="insight-card__emoji">🎉</span>
            <p>
              Команда показала рост активности на <strong>35%</strong> за последнюю неделю!
              Особенно отличились: {topContributors.slice(0, 2).map(m => m.name).join(', ')}.
            </p>
          </div>
          <div className="insight-card warning">
            <span className="insight-card__emoji">⚠️</span>
            <p>
              Внимание: <strong>3 командные цели</strong> без прогресса более 7 дней.
              Возможно, стоит пересмотреть приоритеты.
            </p>
          </div>
          <div className="insight-card recommendation">
            <span className="insight-card__emoji">💡</span>
            <p>
              Топ-20% участников делают 80% работы. Рекомендуем провести 1-on-1 с менее активными участниками.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
