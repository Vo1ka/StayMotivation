import { useSelector } from "react-redux";

import {
  useRemoveGroupMemberMutation,
  useChangeGroupMemberRoleMutation,
  useLeaveGroupMutation,
  useGetGroupMembersQuery,
} from "../../groupsApi";
import type { RootState } from "../../../../app/store";
import './groupmembers.css'

interface GroupMembersProps {
  groupId: number;
  onLeaveGroup?: () => void; // колбэк для сброса selectedGroupId в родителе
}

export default function GroupMembers({ groupId, onLeaveGroup }: GroupMembersProps) {
  const user = useSelector((state: RootState) => state.auth.user);
  const { data: members = [], isLoading } = useGetGroupMembersQuery(groupId);
  const [removeMember, { isLoading: isRemoving }] = useRemoveGroupMemberMutation();
  const [changeRole, { isLoading: isChanging }] = useChangeGroupMemberRoleMutation();
  const [leaveGroup, { isLoading: isLeaving }] = useLeaveGroupMutation();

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
                if (onLeaveGroup) onLeaveGroup(); // сброс выбранной группы после выхода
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
