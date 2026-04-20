import Cookies from 'js-cookie';

const TOKEN_KEY = 'admin_token';
const COOKIE_EXPIRES = 7; // days

export const saveToken = (token: string): void => {
  Cookies.set(TOKEN_KEY, token, { expires: COOKIE_EXPIRES, sameSite: 'strict' });
};

export const getToken = (): string | undefined => {
  return Cookies.get(TOKEN_KEY);
};

export const clearToken = (): void => {
  Cookies.remove(TOKEN_KEY);
};

export const isAuthenticated = (): boolean => {
  return Boolean(Cookies.get(TOKEN_KEY));
};
