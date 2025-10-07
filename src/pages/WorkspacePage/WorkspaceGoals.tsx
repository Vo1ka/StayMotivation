import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import './WorkspaceGoals.css';
import { IconPlus, IconSearch, IconFilter } from '@tabler/icons-react';
import { useGetTeamGoalsQuery } from '../../features/workspace/api/teamGoalsApi';
import { CreateTeamGoalModal } from '../../features/workspace/ui/CreateTeamGoalModal';
import { TeamGoalCard } from '../../features/workspace/ui/TeamGoalCard';

export function WorkspaceGoals() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const workspaceIdNum = Number(workspaceId);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: goals = [], isLoading } = useGetTeamGoalsQuery({
    workspaceId: workspaceIdNum,
    status: filter === 'all' ? undefined : filter,
  });

  // Фильтрация по поиску
  const filteredGoals = goals.filter((goal) =>
    goal.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="workspace-goals">
      {/* Header */}
     <header className="workspace-goals__header">
        <div className="workspace-goals__header-left">
            <h1>Командные цели</h1>
            <span className="workspace-goals__count">
            {filteredGoals.length} {filteredGoals.length === 1 ? 'цель' : filteredGoals.length < 5 ? 'цели' : 'целей'}
            </span>
        </div>

        <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
            <IconPlus size={20} stroke={1.5} />
            <span>Новая цель</span>
        </button>
    </header>


      {/* Filters */}
      <div className="workspace-goals__filters">
        {/* Search */}
        <div className="search-input">
          <IconSearch size={18} stroke={1.5} />
          <input
            type="text"
            placeholder="Поиск целей..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Status Filter */}
        <div className="filter-tabs">
          <button
            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Все
          </button>
          <button
            className={`filter-tab ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Активные
          </button>
          <button
            className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Завершенные
          </button>
        </div>
      </div>

      {/* Goals List */}
      {isLoading ? (
        <div className="workspace-goals__loading">
          <div className="spinner" />
          <p>Загрузка целей...</p>
        </div>
      ) : filteredGoals.length === 0 ? (
        <div className="workspace-goals__empty">
          <IconFilter size={48} stroke={1} />
            <p>
                {searchQuery
                ? `Цели по запросу "${searchQuery}" не найдены`
                : 'Целей пока нет. Создайте первую командную цель!'}
            </p>
          {!searchQuery && (
            <button
              className="btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              <IconPlus size={20} stroke={1.5} />
              <span>Создать цель</span>
            </button>
          )}
        </div>
      ) : (
        <div className="workspace-goals__grid">
          {filteredGoals.map((goal) => (
            <TeamGoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}

      {/* Create Goal Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <CreateTeamGoalModal
            workspaceId={workspaceIdNum}
            onClose={() => setShowCreateModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
