export const AUTH_ROUTES = {
  LOGIN: 'Login',
} as const;

export type AuthRoute = (typeof AUTH_ROUTES)[keyof typeof AUTH_ROUTES];

export const ROOT_ROUTES = {
  AUTH: 'Auth',
  MAIN: 'Main',
} as const;

export type RootRoute = (typeof ROOT_ROUTES)[keyof typeof ROOT_ROUTES];

export const MAIN_ROUTES = {
  HOME: 'Home',
} as const;

export type MainRoute = (typeof MAIN_ROUTES)[keyof typeof MAIN_ROUTES];
