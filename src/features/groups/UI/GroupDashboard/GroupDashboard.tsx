import { useState } from "react";
import { GroupCreateForm } from "../GroupCreateForm/GroupCreateForm";
import { GroupList } from "../GroupList/GorupList";
import { GroupMembers } from "../GroupMembers/GroupMembers";


export default function GroupDashboard() {
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  return (
    <section className="dashboard__section dashboard__groups">
      <h2 className="dashboard__section-title">Группы</h2>
      <button onClick={() => setShowCreate(s => !s)} style={{ margin: "8px 0" }}>
        {showCreate ? "Скрыть создание" : "Создать новую группу"}
      </button>
      {showCreate && <GroupCreateForm onSuccess={() => setShowCreate(false)} />}
      <GroupList onSelectGroup={setSelectedGroupId} />
      {selectedGroupId && (
        <div style={{ marginTop: 24 }}>
          <h3>Участники группы</h3>
          <GroupMembers groupId={selectedGroupId} />
        </div>
      )}
    </section>
  );
}
