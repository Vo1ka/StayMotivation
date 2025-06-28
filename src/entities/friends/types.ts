import type { User } from '../user/types';

export type FriendshipStatus = 'pending' | 'accepted' | 'rejected';

export interface Friendship {
  id: number;
  requester: User;
  addressee: User;
  status: FriendshipStatus;
  createdAt: string;
}