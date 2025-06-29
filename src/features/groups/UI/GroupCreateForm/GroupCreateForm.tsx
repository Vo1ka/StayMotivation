import { useState, useEffect } from "react";
import { PROGRESS_TEMPLATES } from "../../../../entities/goal/progressTemplate";
import './groupcreateform.css'
import { useCreateGroupMutation, useCreateGroupGoalMutation } from "../../groupsApi";
import type { Group } from "../../../../entities/group/types";
import './groupcreateform.css'
export interface GroupGoalFormValues {
  title: string;
  description?: string;
  progressTemplateId: string;
  unit: string;
  targetValue: number;
  subtasks?: { title: string }[];
}

interface GroupCreateFormProps {
  onSuccess?: (group?: Group) => void;
  isLoading?: boolean;
}


export default function GroupCreateForm({ onSuccess, isLoading }: GroupCreateFormProps) {
  // Поля для группы:
  const [groupTitle, setGroupTitle] = useState("");
  const [groupDescription, setGroupDescription] = useState("");

  // Поля для цели:
  const [goalTitle, setGoalTitle] = useState("");
  const [goalDescription, setGoalDescription] = useState("");
  const [progressTemplateId, setProgressTemplateId] = useState("");
  const [unit, setUnit] = useState("");
  const [targetValue, setTargetValue] = useState(1);
  const [subtasks, setSubtasks] = useState<{ title: string }[]>([]);

  const template = PROGRESS_TEMPLATES.find(t => t.id === progressTemplateId);

  const [createGroup, { isLoading: isCreatingGroup }] = useCreateGroupMutation();
  const [createGroupGoal, { isLoading: isCreatingGoal }] = useCreateGroupGoalMutation();

  const loading = isLoading || isCreatingGroup || isCreatingGoal;
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupTitle.trim() || !goalTitle.trim() || !progressTemplateId) return;
    try {
      // 1. Создать группу
      const group = await createGroup({ title: groupTitle.trim(), description: groupDescription.trim() || undefined }).unwrap();
      // 2. Создать цель для этой группы
      await createGroupGoal({
        groupId: group.id,
        title: goalTitle.trim(),
        description: goalDescription.trim() || undefined,
        // можно добавить другие поля из шаблона/формы если они есть на бэке
      }).unwrap();
      // 3. Очистить форму и закрыть
      setGroupTitle(""); setGroupDescription("");
      setGoalTitle(""); setGoalDescription(""); setProgressTemplateId(""); setUnit(""); setTargetValue(1); setSubtasks([]);
      if (onSuccess) onSuccess(group);
    } catch (error) {
      // обработка ошибок
    }
  };

  return (
    <form onSubmit={handleSubmit} className="group-create-form">
      <h3>Создание группы</h3>
      <input
        type="text"
        value={groupTitle}
        onChange={e => setGroupTitle(e.target.value)}
        placeholder="Название группы"
        required
        disabled={loading}
      />
      <textarea
        value={groupDescription}
        onChange={e => setGroupDescription(e.target.value)}
        placeholder="Описание группы (необязательно)"
        disabled={loading}
      />

      <h4>Общая цель для участников</h4>
      <input
        type="text"
        value={goalTitle}
        onChange={e => setGoalTitle(e.target.value)}
        placeholder="Название цели"
        required
        disabled={loading}
      />
      <textarea
        value={goalDescription}
        onChange={e => setGoalDescription(e.target.value)}
        placeholder="Описание цели (необязательно)"
        disabled={loading}
      />
      <select
        value={progressTemplateId}
        onChange={e => setProgressTemplateId(e.target.value)}
        required
        disabled={loading}
      >
        <option value="">Тип прогресса</option>
        {PROGRESS_TEMPLATES.map(t => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </select>
      {template && (
        <>
          <select value={unit} onChange={e => setUnit(e.target.value)} disabled={loading}>
            {template.units.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
          <input
            type="number"
            value={targetValue}
            min={template.minValue ?? 1}
            max={template.maxValue ?? undefined}
            onChange={e => setTargetValue(Number(e.target.value))}
            placeholder="Целевое значение"
            required
            disabled={loading}
          />
          {template.allowSubtasks && (
            <div>
              <label>Подцели</label>
              {subtasks.map((sub, i) => (
                <div key={i}>
                  <input
                    value={sub.title}
                    onChange={e => setSubtasks([
                      ...subtasks.slice(0, i),
                      { title: e.target.value },
                      ...subtasks.slice(i + 1)
                    ])}
                    placeholder={`Подцель #${i + 1}`}
                    disabled={loading}
                  />
                  <button type="button" onClick={() => setSubtasks(subtasks.filter((_, idx) => idx !== i))} disabled={loading}>Удалить</button>
                </div>
              ))}
              <button type="button" onClick={() => setSubtasks([...subtasks, { title: "" }])} disabled={loading}>Добавить подцель</button>
            </div>
          )}
        </>
      )}

      <button type="submit" disabled={loading || !groupTitle.trim() || !goalTitle.trim()}>
        {loading ? "Создаём..." : "Создать группу и цель"}
      </button>
    </form>
  );
}