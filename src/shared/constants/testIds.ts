export const TEST_IDS = {
  HEADER: {
    NOTIFICATIONS: 'header-action-notifications',
    MENU: 'header-action-menu',
    DIRECT: 'header-action-direct',
    CREATE: 'header-action-create',
    SETTINGS: 'header-action-settings',
    SAVE: 'header-action-save',
    BACK_BUTTON: 'header-back-button',
  },
  COMMON: {
    SCREEN_WRAPPER: 'screen-wrapper',
    USER_AVATAR: 'user-avatar',
  },
  LOGIN: {
    IDENTIFIER_INPUT: 'login-identifier-input',
    PASSWORD_INPUT: 'login-password-input',
    SUBMIT_BUTTON: 'login-submit-button',
  },
  SETTINGS: {
    LOGOUT: 'settings-logout',
    LOGOUT_CONFIRM: 'settings-logout-confirm',
    LOGOUT_CANCEL: 'settings-logout-cancel',
  },
} as const;

// Suffix FormField appends to its input testID for the error text (e.g. 'login-password-input-error')
export const TEST_ID_ERROR_SUFFIX = '-error';
