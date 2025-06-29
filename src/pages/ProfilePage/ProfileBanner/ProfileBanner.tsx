type ProfileBannerProps = {
  backgroundUrl?: string;
  overlayColor?: string;
  avatarUrl: string;
  username: string;
  status?: string;
  stickers?: React.ReactNode[];
};

const ProfileBanner = ({
  backgroundUrl,
  overlayColor = 'rgba(18, 239, 147, 0.4)',
  avatarUrl,
  username,
  status,
  stickers = [],
}: ProfileBannerProps) => (
  <div
    className="profile-banner"
    style={{ backgroundImage: `url(${backgroundUrl})` }}
  >
    <div className="profile-banner__overlay" style={{ backgroundColor: overlayColor }} />
    <div className="profile-banner__content">
      <img src={avatarUrl} alt={`${username} avatar`} className="profile-banner__avatar" />
      <div className="profile-banner__info">
        <h1 className="profile-banner__username">{username}</h1>
        {status && <p className="profile-banner__status">{status}</p>}
      </div>
      <div className="profile-banner__stickers">{stickers}</div>
    </div>
  </div>
);

export default ProfileBanner;
