import './ProfileBanner.css'

type ProfileBannerProps = {
  avatarUrl: string;
  username: string;
  status?: string;
  stickers?: React.ReactNode[];
};

const ProfileBanner: React.FC<ProfileBannerProps> = ({
  avatarUrl,
  username,
  status,
  stickers = [],
}) => (
  <div className="profile-banner">
    <div className="profile-banner__overlay" />
    <div className="profile-banner__content">
      <img src={avatarUrl} alt={`${username} avatar`} className="profile-banner__avatar" />
      <div className="profile-banner__info">
        <h1 className="profile-banner__username">{username}</h1>
        {status && <p className="profile-banner__status">{status}</p>}
      </div>
      {stickers.length > 0 && (
        <div className="profile-banner__stickers">{stickers}</div>
      )}
    </div>
  </div>
);

export default ProfileBanner;
