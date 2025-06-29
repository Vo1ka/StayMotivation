import { useState } from "react";
import { useCreateGroupMutation } from "../../groupsApi";

export function GroupCreateForm({ onSuccess }: { onSuccess?: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [createGroup, { isLoading, error }] = useCreateGroupMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) return;
    await createGroup({ title: title.trim(), description: description.trim() || undefined }).unwrap();
    setTitle("");
    setDescription("");
    if (onSuccess) onSuccess();
  };

  return (
    <form className="group-create-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Название группы"
        required
      />
      <textarea
        value={description}
        onChange={e => setDescription(e.target.value)}
        placeholder="Описание (необязательно)"
      />
      <button type="submit" disabled={isLoading || !title.trim()}>
        {isLoading ? "Создаём..." : "Создать группу"}
      </button>
      {error && <div style={{ color: "red" }}>Ошибка создания</div>}
    </form>
  );
}
