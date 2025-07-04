import { useEffect, useRef, useState } from "react";
import { useGetGroupMessagesQuery, useSendGroupMessageMutation } from "../../groupsApi";
import { useSelector } from "react-redux";
import type { RootState } from "../../../../app/store";
import './GroupChat.css'
import { AnimatePresence, motion } from "framer-motion";
import { getFullUrl } from "../../../../shared/utils/getFullUrl";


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

   const messagesContainerRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    if (messagesContainerRef.current) {
      // Если используете column-reverse, scrollTop = 0
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <section className="group-chat">
      <h3>Чат группы</h3>
      {isLoading ? <div>Загрузка сообщений...</div> : (
        <ul className="group-chat__messages" ref={messagesContainerRef}>
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.li
                key={msg.id}
                className={msg.user?.id === user?.id ? "my-message" : ""}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                layout
                transition={{ duration: 0.3 }}
              >
                <div>
                  <img
                    src={getFullUrl(msg.user?.avatarUrl) || "/default-avatar.png"}
                    alt={msg.user?.name || "Пользователь"}
                    width={22}
                    height={22}
                    style={{ borderRadius: "50%", marginRight: 8, verticalAlign: "middle" }}
                  />
                  <b>{msg.user?.name ?? "Пользователь"}</b>
                  <span style={{ marginLeft: 12, fontSize: 11, color: "#888" }}>
                    {new Date(msg.createdAt).toLocaleTimeString()}
                  </span>
                </div>
                <div>{msg.text}</div>
              </motion.li>

            ))}
          </AnimatePresence>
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
