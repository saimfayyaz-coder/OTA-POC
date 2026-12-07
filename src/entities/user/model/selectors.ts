import { User, UserState } from './types';

export const selectCurrentUser = (state: { user: UserState }): User | null =>
  state.user.currentUser;

export const getUserDisplayName = (user?: User | null): string =>
  user?.name || user?.username || '';

export const selectCurrentUserDisplayName = (state: { user: UserState }): string =>
  getUserDisplayName(state.user.currentUser);
