import Cookies from "js-cookie";

/**
 * Proves to the API who is logged in. It is kept out of the cookies because
 * the browser would send those to every server on this host.
 */
const TOKEN = "token";

/** Cookie that remembers who is logged in. */
const USERNAME = "username";

const EXPIRES_IN_DAYS = 7;

export const getUsername = () => Cookies.get(USERNAME);

export const getToken = () => localStorage.getItem(TOKEN);

export const isLoggedIn = () => Boolean(getToken() && getUsername());

export const startSession = (username: string, token: string) => {
  Cookies.set(USERNAME, username, { expires: EXPIRES_IN_DAYS });
  localStorage.setItem(TOKEN, token);
};

export const endSession = () => {
  Cookies.remove(USERNAME);
  localStorage.removeItem(TOKEN);
};
