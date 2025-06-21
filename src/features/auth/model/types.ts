import type { User } from "../../../entities/user/types";

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}
