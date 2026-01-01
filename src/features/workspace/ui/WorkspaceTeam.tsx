import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconSearch,
  IconUserPlus,
  IconCrown,
  IconShield,
  IconUser,
  IconSettings,
} from '@tabler/icons-react';

import './WorkspaceTeam.css';
import { ROLE_TRANSLATIONS } from '../../../shared/constants/translations';
import { useGetMembersQuery } from '../api/membersApi';
import { InviteMemberModal } from './InviteMemberModal';

const ROLE_ICONS = {
  owner: IconCrown,
  admin: IconShield,
  manager: IconSettings,
  member: IconUser,
};

const ROLE_COLORS = {
  owner: '#fbbf24',
  admin: '#ef4444',
  manager: '#6366f1',
  member: '#10b981',
};

export function WorkspaceTeam() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const workspaceIdNum = Number(workspaceId);

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: members = [], isLoading } = useGetMembersQuery(workspaceIdNum);

  // Фильтрация по поиску
  const filteredMembers = members.filter(
    (member) =>
      member.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.position?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Группировка по ролям
  const membersByRole = {
    owner: filteredMembers.filter((m) => m.role === 'owner'),
    admin: filteredMembers.filter((m) => m.role === 'admin'),
    manager: filteredMembers.filter((m) => m.role === 'manager'),
    member: filteredMembers.filter((m) => m.role === 'member'),
  };

  return (
    <>
      <div className="workspace-team">
        {/* Header */}
        <header className="workspace-team__header">
          <div className="workspace-team__header-left">
            <h1>Команда</h1>
            <span className="workspace-team__count">
              {members.length} {members.length === 1 ? 'участник' : members.length < 5 ? 'участника' : 'участников'}
            </span>
          </div>

          <button
            className="btn-primary"
            onClick={() => setShowInviteModal(true)}
          >
            <IconUserPlus size={20} stroke={1.5} />
            <span>Пригласить</span>
          </button>
        </header>

        {/* Search */}
        <div className="workspace-team__search">
          <div className="search-input">
            <IconSearch size={18} stroke={1.5} />
            <input
              type="text"
              placeholder="Поиск по имени, email или должности..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Loading */}
        {isLoading ? (
          <div className="workspace-team__loading">
            <div className="spinner" />
            <p>Загрузка команды...</p>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="workspace-team__empty">
            <IconUser size={48} stroke={1} />
            <p>
              {searchQuery
                ? `Участники по запросу "${searchQuery}" не найдены`
                : 'В команде пока нет участников'}
            </p>
            {!searchQuery && (
              <button
                className="btn-primary"
                onClick={() => setShowInviteModal(true)}
              >
                <IconUserPlus size={20} stroke={1.5} />
                <span>Пригласить первого участника</span>
              </button>
            )}
          </div>
        ) : (
          /* Members List */
          <div className="workspace-team__content">
            {/* Owners */}
            {membersByRole.owner.length > 0 && (
              <section className="members-section">
                <h2 className="members-section__title">
                  <IconCrown size={20} stroke={1.5} style={{ color: ROLE_COLORS.owner }} />
                  <span>Владельцы ({membersByRole.owner.length})</span>
                </h2>
                <div className="members-grid">
                  {membersByRole.owner.map((member) => (
                    <MemberCard key={member.id} member={member} />
                  ))}
                </div>
              </section>
            )}

            {/* Admins */}
            {membersByRole.admin.length > 0 && (
              <section className="members-section">
                <h2 className="members-section__title">
                  <IconShield size={20} stroke={1.5} style={{ color: ROLE_COLORS.admin }} />
                  <span>Администраторы ({membersByRole.admin.length})</span>
                </h2>
                <div className="members-grid">
                  {membersByRole.admin.map((member) => (
                    <MemberCard key={member.id} member={member} />
                  ))}
                </div>
              </section>
            )}

            {/* Managers */}
            {membersByRole.manager.length > 0 && (
              <section className="members-section">
                <h2 className="members-section__title">
                  <IconSettings size={20} stroke={1.5} style={{ color: ROLE_COLORS.manager }} />
                  <span>Менеджеры ({membersByRole.manager.length})</span>
                </h2>
                <div className="members-grid">
                  {membersByRole.manager.map((member) => (
                    <MemberCard key={member.id} member={member} />
                  ))}
                </div>
              </section>
            )}

            {/* Members */}
            {membersByRole.member.length > 0 && (
              <section className="members-section">
                <h2 className="members-section__title">
                  <IconUser size={20} stroke={1.5} style={{ color: ROLE_COLORS.member }} />
                  <span>Участники ({membersByRole.member.length})</span>
                </h2>
                <div className="members-grid">
                  {membersByRole.member.map((member) => (
                    <MemberCard key={member.id} member={member} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {/* Invite Modal */}
      <AnimatePresence>
        {showInviteModal && (
          <InviteMemberModal
            workspaceId={workspaceIdNum}
            onClose={() => setShowInviteModal(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// Member Card Component
interface MemberCardProps {
  member: {
    id: number;
    userId: number;
    name: string;
    email: string;
    avatarUrl?: string;
    bio?: string;
    role: string;
    position?: string;
    joinedAt: string;
    stats?: {
      totalContribution: number;
      stepsCount: number;
    };
  };
}

function MemberCard({ member }: MemberCardProps) {
  const RoleIcon = ROLE_ICONS[member.role as keyof typeof ROLE_ICONS] || IconUser;
  const roleColor = ROLE_COLORS[member.role as keyof typeof ROLE_COLORS] || '#10b981';

  return (
    <motion.div
      className="member-card"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      {/* Avatar */}
      <div className="member-card__avatar-wrapper">
        {member.avatarUrl ? (
          <img
            src={member.avatarUrl}
            alt={member.name}
            className="member-card__avatar"
          />
        ) : (
          <div className="member-card__avatar member-card__avatar--placeholder">
            {member.name?.[0]?.toUpperCase() || '?'}
          </div>
        )}
        <div
          className="member-card__role-badge"
          style={{ background: roleColor }}
          title={ROLE_TRANSLATIONS[member.role]}
        >
          <RoleIcon size={14} stroke={2} />
        </div>
      </div>

      {/* Info */}
      <div className="member-card__info">
        <h3 className="member-card__name">{member.name}</h3>
        {member.position && (
          <p className="member-card__position">{member.position}</p>
        )}
        <p className="member-card__email">{member.email}</p>
      </div>

      {/* Stats */}
      {member.stats && (
        <div className="member-card__stats">
          <div className="member-card__stat">
            <span className="member-card__stat-value">
              {member.stats.totalContribution}
            </span>
            <span className="member-card__stat-label">Вклад</span>
          </div>
          <div className="member-card__stat">
            <span className="member-card__stat-value">
              {member.stats.stepsCount}
            </span>
            <span className="member-card__stat-label">Шагов</span>
          </div>
        </div>
      )}

      {/* Meta */}
      <div className="member-card__meta">
        <span className="member-card__role" style={{ color: roleColor }}>
          {ROLE_TRANSLATIONS[member.role]}
        </span>
        <span className="member-card__joined">
          Присоединился{' '}
          {new Date(member.joinedAt).toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </span>
      </div>
    </motion.div>
  );
}
