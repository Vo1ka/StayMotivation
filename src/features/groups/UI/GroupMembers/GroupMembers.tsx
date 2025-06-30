import { useSelector } from "react-redux";
import type { RootState } from "../../../../app/store";
import { useGetGroupMembersQuery, useRemoveGroupMemberMutation, useChangeGroupMemberRoleMutation, useLeaveGroupMutation } from "../../groupsApi";
import { useState } from "react";
import './groupmembers.css'

export default function GroupMembers({ groupId }: { groupId: number }) {
  const user = useSelector((state: RootState) => state.auth.user);
  const { data: members = [], isLoading } = useGetGroupMembersQuery(groupId);
  const [removeMember, { isLoading: isRemoving }] = useRemoveGroupMemberMutation();
  const [changeRole, { isLoading: isChanging }] = useChangeGroupMemberRoleMutation();
  const [leaveGroup, {isLoading: isLeaving}] = useLeaveGroupMutation()
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  
  if (isLoading) return <div>Загрузка участников...</div>;
  if (!user) return null;

  // Найти свою роль в группе
  const myMembership = members.find(m => m.userId === user.id);
  const isOwner = myMembership?.role === "owner";

  return (
    <ul className="group-members-list">
      {members.map(member => (
        <li key={member.id} className="group-members-list__item">
          <span>
            {member.user.name} <span style={{ color: "#aaa" }}>({member.role})</span>
          </span>
          {isOwner && member.userId !== user.id && (
            <>
              <button
                onClick={() => removeMember({ groupId, memberId: member.id })}
                disabled={isRemoving}
              >
                Удалить
              </button>
              {member.role !== "admin" && (
                <button
                  onClick={() => changeRole({ groupId, memberId: member.id, role: "admin" })}
                  disabled={isChanging}
                >
                  Сделать админом
                </button>
              )}
            </>
          )}
          {member.userId === user.id && (
          <button
            onClick={async () => {
              await leaveGroup({ groupId });
              // сброс выбора группы, чтобы не остаться на чужой группе
              setSelectedGroupId(null);
            }}
            disabled={isLeaving}
          >
            Выйти из группы
          </button>
        )}
        </li>
      ))}
    </ul>
  );
}