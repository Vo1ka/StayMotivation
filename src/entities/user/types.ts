export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  privacy: 'public' | 'private';
  createdAt: string;
}