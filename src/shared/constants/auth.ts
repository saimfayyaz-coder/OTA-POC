// Session actions dispatched from shared/api, which can't import entities/session
export const SESSION_ACTION_TYPES = {
  SET_ACCESS_TOKEN: 'session/setAccessToken',
  CLEAR_SESSION: 'session/clearSession',
} as const;
