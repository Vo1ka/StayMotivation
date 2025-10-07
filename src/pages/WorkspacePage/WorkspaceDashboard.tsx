import { useParams } from 'react-router-dom';

import { IconTarget, IconUsers, IconTrendingUp, IconFlame } from '@tabler/icons-react';
import './WorkspaceDashboard.css';
import { useGetMembersQuery } from '../../features/workspace/api/membersApi';
import { useGetTeamGoalsQuery } from '../../features/workspace/api/teamGoalsApi';

export function WorkspaceDashboard() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const workspaceIdNum = Number(workspaceId);

  const { data: goals = [], isLoading: goalsLoading } = useGetTeamGoalsQuery({
    workspaceId: workspaceIdNum,
    status: 'active',
  });

  const { data: members = [], isLoading: membersLoading } = useGetMembersQuery(workspaceIdNum);

  const stats = {
    totalGoals: goals.length,
    activeMembers: members.length,
    avgProgress: goals.length > 0
      ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)
      : 0,
    completedGoals: goals.filter(g => g.status === 'completed').length,
  };

  if (goalsLoading || membersLoading) {
    return (
      <div className="workspace-dashboard">
        <div className="loading">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="workspace-dashboard">
      <header className="workspace-dashboard__header">
         <h1>Обзор команды</h1>
      </header>

      {/* Stats Cards */}
      <div className="workspace-dashboard__stats">
        <div className="stat-card">
          <div className="stat-card__icon" style={{ background: 'rgba(18, 239, 147, 0.1)' }}>
            <IconTarget size={24} stroke={1.5} style={{ color: '#12ef93' }} />
          </div>
          <div className="stat-card__content">
            <span className="stat-card__label">Активные цели</span>
            <span className="stat-card__value">{stats.totalGoals}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon" style={{ background: 'rgba(99, 102, 241, 0.1)' }}>
            <IconUsers size={24} stroke={1.5} style={{ color: '#6366f1' }} />
          </div>
          <div className="stat-card__content">
            <span className="stat-card__label">Участники команды</span>
            <span className="stat-card__value">{stats.activeMembers}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon" style={{ background: 'rgba(251, 191, 36, 0.1)' }}>
            <IconTrendingUp size={24} stroke={1.5} style={{ color: '#fbbf24' }} />
          </div>
          <div className="stat-card__content">
            <span className="stat-card__label">Средний прогресс</span>
            <span className="stat-card__value">{stats.avgProgress}%</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon" style={{ background: 'rgba(239, 68, 68, 0.1)' }}>
            <IconFlame size={24} stroke={1.5} style={{ color: '#ef4444' }} />
          </div>
          <div className="stat-card__content">
            <span className="stat-card__label">Завершено</span>
            <span className="stat-card__value">{stats.completedGoals}</span>
          </div>
        </div>
      </div>

      {/* Recent Goals */}
      <section className="workspace-dashboard__section">
        <h2>Последние цели</h2>
        {goals.length === 0 ? (
          <div className="empty-state">
            <IconTarget size={48} stroke={1} />
            <p>Целей пока нет. Создайте первую командную цель!</p>
          </div>
        ) : (
          <div className="goals-grid">
            {goals.slice(0, 6).map((goal) => (
              <div key={goal.id} className="goal-card-mini">
                <h3>{goal.title}</h3>
                <div className="goal-card-mini__progress">
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${goal.progress}%`,
                        background: goal.progress >= 100 ? '#12ef93' : '#6366f1',
                      }}
                    />
                  </div>
                  <span className="progress-text">{Math.round(goal.progress)}%</span>
                </div>
                <div className="goal-card-mini__meta">
                  <span>{goal.contributorsCount} участников</span>
                  {goal.category && <span className="category-badge">{goal.category}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
