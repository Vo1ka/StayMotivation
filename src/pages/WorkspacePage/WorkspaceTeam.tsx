import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconUserPlus,
  IconSearch,
  IconCrown,
  IconShieldCheck,
  IconUsers,
  IconUser,
} from '@tabler/icons-react';

import './WorkspaceTeam.css';
import { useAppSelector } from '../../app/hooks';
import { useGetMembersQuery } from '../../features/workspace/api/membersApi';
import { selectWorkspaceRole } from '../../features/workspace/model/workspaceSlice';
import { InviteMemberModal } from '../../features/workspace/ui/InviteMemberModal';

const ROLE_ICONS = {
  owner: IconCrown,
  admin: IconShieldCheck,
  manager: IconUsers,
  member: IconUser,
};

const ROLE_COLORS = {
  owner: '#fbbf24',
  admin: '#ef4444',
  manager: '#6366f1',
  member: '#a0a0a0',
};

export function WorkspaceTeam() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const workspaceIdNum = Number(workspaceId);
  const currentUserRole = useAppSelector(selectWorkspaceRole);

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: members = [], isLoading } = useGetMembersQuery(workspaceIdNum);

  const canInvite = ['owner', 'admin', 'manager'].includes(currentUserRole || '');

  // Фильтрация
  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Сортировка по роли
  const sortedMembers = [...filteredMembers].sort((a, b) => {
    const roleOrder = { owner: 0, admin: 1, manager: 2, member: 3 };
    return roleOrder[a.role as keyof typeof roleOrder] - roleOrder[b.role as keyof typeof roleOrder];
  });

  return (
    <div className="workspace-team">
      {/* Header */}
      <header className="workspace-team__header">
        <div className="workspace-team__header-left">
          <h1>Участники команды</h1>
          <span className="workspace-team__count">
            {members.length} {members.length === 1 ? 'member' : 'members'}
          </span>
        </div>

        {canInvite && (
          <button className="btn-primary" onClick={() => setShowInviteModal(true)}>
            <IconUserPlus size={20} stroke={1.5} />
            <span>Пригласить участника</span>
          </button>
        )}
      </header>

      {/* Search */}
      <div className="workspace-team__search">
        <div className="search-input">
          <IconSearch size={18} stroke={1.5} />
          <input
            type="text"
            placeholder="Search members..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Members List */}
      {isLoading ? (
        <div className="workspace-team__loading">
          <div className="spinner" />
          <p>Загружаем участников...</p>
        </div>
      ) : sortedMembers.length === 0 ? (
        <div className="workspace-team__empty">
          <IconUsers size={48} stroke={1} />
          <p>
            {searchQuery ? `No members found for "${searchQuery}"` : 'No members yet'}
          </p>
        </div>
      ) : (
        <div className="workspace-team__list">
          {sortedMembers.map((member) => {
            const RoleIcon = ROLE_ICONS[member.role as keyof typeof ROLE_ICONS];
            const roleColor = ROLE_COLORS[member.role as keyof typeof ROLE_COLORS];

            return (
              <motion.div
                key={member.id}
                className="member-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                {/* Avatar */}
                <div className="member-card__avatar">
                  {member.avatarUrl ? (
                    <img src={member.avatarUrl} alt={member.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {member.name[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="member-card__info">
                  <div className="member-card__name-row">
                    <h3 className="member-card__name">{member.name}</h3>
                    <div className="member-card__role" style={{ color: roleColor }}>
                      <RoleIcon size={16} stroke={1.5} />
                      <span>{member.role}</span>
                    </div>
                  </div>

                  <p className="member-card__email">{member.email}</p>

                  {member.position && (
                    <p className="member-card__position">{member.position}</p>
                  )}

                  {member.bio && <p className="member-card__bio">{member.bio}</p>}
                </div>

                {/* Stats */}
                {member.stats && (
                  <div className="member-card__stats">
                    <div className="member-stat">
                      <span className="member-stat__value">
                        {member.stats.totalContribution}
                      </span>
                      <span className="member-stat__label">Вклад</span>
                    </div>
                    <div className="member-stat">
                      <span className="member-stat__value">{member.stats.stepsCount}</span>
                      <span className="member-stat__label">Шаги</span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                {/* TODO: Добавить кнопки управления (изменить роль, удалить) */}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Invite Modal */}
      <AnimatePresence>
        {showInviteModal && (
          <InviteMemberModal
            workspaceId={workspaceIdNum}
            onClose={() => setShowInviteModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
