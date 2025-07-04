import './FriendsPage.css';
import { FriendSearch } from '../../features/friends/UI/FriendSearch/FriendSearch';
import { FriendRequestsSection } from '../../features/friends/UI/FriendRequest/FriendsRequestSection';
import FriendsList from '../../features/friends/UI/FriendsList/FriendsList';

export default function FriendsPage() {
  return (
    <div className="friends-page">
      <h1 className="friends-page__title">Друзья</h1>
      <FriendSearch />
      <section className="friends-page__section">
        <h2>Заявки в друзья</h2>
        <FriendRequestsSection />
      </section>
      <section className="friends-page__section">
        <h2>Мои друзья</h2>
        <FriendsList />
      </section>
    </div>
  );
}
