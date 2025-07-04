import { useState } from "react";
import GroupCreateForm from "../GroupCreateForm/GroupCreateForm";
import GroupGoals from "../GroupGoal/GroupGoals";
import GroupList from "../GroupList/GroupList";
import GroupMembers from "../GroupMembers/GroupMembers";
import GroupSearch from "../GroupSearch/GroupsSearch";
import './groupDashboard.css'


export default function GroupDashboard() {
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  return (
    <section className="dashboard__section dashboard__groups">
      <h2 className="dashboard__section-title">Группы</h2>
      <button onClick={() => setShowCreate(s => !s)} style={{ margin: "8px 0" }}>
        {showCreate ? "Скрыть создание" : "Создать новую группу"}
      </button>
      {showCreate && <GroupCreateForm onSuccess={() => setShowCreate(!showCreate)} />}
      <GroupSearch onJoinSuccess={setSelectedGroupId} />
      <GroupList onSelectGroup={setSelectedGroupId} />

      {selectedGroupId && (
        <div>
          <h3>Участники группы</h3>
          <GroupMembers
            groupId={selectedGroupId}
            onLeaveGroup={() => setSelectedGroupId(null)}
          />
          <h3>Цели группы</h3>
          <GroupGoals groupId={selectedGroupId} />
        </div>
      )}
    </section>
  );
}
