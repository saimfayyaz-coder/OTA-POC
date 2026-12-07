export interface User {
  id: string;
  username: string;
  email?: string;
  name?: string;
  avatarUrl?: string | null;
}

export interface UserState {
  currentUser: User | null;
}
