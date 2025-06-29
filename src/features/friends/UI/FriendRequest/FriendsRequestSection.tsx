import { useAcceptFriendRequestMutation, useRemoveFriendMutation, useGetFriendsQuery } from "../../friendsApi";
import { useSelector } from "react-redux";
import type { RootState } from "../../../../app/store";
import  { AnimatePresence, motion } from "framer-motion";
import './FriendRequest.css'

export function FriendRequestsSection() {
  const user = useSelector((state: RootState) => state.auth.user);
  const { data: friendships = [] } = useGetFriendsQuery();
  const [acceptRequest] = useAcceptFriendRequestMutation();
  const [removeFriend] = useRemoveFriendMutation();

  // Входящие заявки — те, где ты addressee и статус pending
  const incoming = friendships.filter(f => f.status === "pending" && f.addressee.id === user?.id);

  if (incoming.length === 0) {
    return <div style={{ color: "#bbb", padding: 16 }}>Нет входящих заявок.</div>;
  }

  return (
    <section className="friends-section">
    <h3 className="friends-section__title">Входящие заявки</h3>
    <ul className="friends-list">
      <AnimatePresence>
        {incoming.length === 0 && <motion.li key="empty" className="friends-list__empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Нет новых заявок</motion.li>}
        {incoming.map(f => (
          <motion.li
            key={f.id}
            className="friends-list__item"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            layout
          >
            <span className="friends-list__name">{f.requester.name}</span>
            <div className="friends-list__actions">
              <button className="btn btn--accept" onClick={() => acceptRequest({ friendshipId: f.id })}>Принять</button>
              <button className="btn btn--decline" onClick={() => removeFriend({ friendshipId: f.id })}>Отклонить</button>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  </section>
  );
}
