import { useState } from "react";
import { useGetGroupMessagesQuery, useSendGroupMessageMutation } from "../../groupsApi";
import { useSelector } from "react-redux";
import type { RootState } from "../../../../app/store";

export default function GroupChat({ groupId }: { groupId: number }) {
  const user = useSelector((state: RootState) => state.auth.user);
  const { data: messages = [], isLoading } = useGetGroupMessagesQuery(groupId);
  const [sendMessage, { isLoading: isSending }] = useSendGroupMessageMutation();
  const [text, setText] = useState("");

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    await sendMessage({ groupId, text: text.trim() });
    setText("");
  };

  return (
    <section className="group-chat">
      <h3>Чат группы</h3>
      {isLoading ? <div>Загрузка сообщений...</div> : (
        <ul className="group-chat__messages">
          {messages.map(msg => (
            <li key={msg.id} className={msg.userId === user?.id ? "my-message" : ""}>
              <div>
                <img
                  src={msg.user?.avatarUrl || ""}
                  alt={msg.user?.name}
                  width={22}
                  height={22}
                  style={{ borderRadius: "50%", marginRight: 8, verticalAlign: "middle" }}
                />
                <b>{msg.user?.name || "Пользователь"}</b>
                <span style={{ marginLeft: 12, fontSize: 11, color: "#888" }}>
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </span>
              </div>
              <div>{msg.text}</div>
            </li>
          ))}
        </ul>
      )}
      <form className="group-chat__form" onSubmit={handleSend}>
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Введите сообщение..."
          disabled={isSending}
        />
        <button type="submit" disabled={isSending || !text.trim()}>Отправить</button>
      </form>
    </section>
  );
}
