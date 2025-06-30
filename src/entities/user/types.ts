export type PrivacyType = 'public' | 'private' | 'friends-only' | null;

export interface User {
  id: number;
  email: string;
  name: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  privacy?: PrivacyType;

  bannerUrl?: string;          // <--- добавь
  overlayColor?: string;       // <--- добавь
  stickers?: any[];

  isBlocked?: boolean;
  blockReason?: string | null;

  currentStreak?: number | null;
  longestStreak?: number | null;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}
