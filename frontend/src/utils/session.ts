import Cookies from "js-cookie";

/**
 * Proves to the API who is logged in. It is kept out of the cookies because
 * the browser would send those to every server on this host.
 */
const TOKEN = "token";

/** Cookies that remember who is logged in and what they are reading. */
const USERNAME = "username";
const SELECTED_CARTOON_ID = "ID";
const SELECTED_EPISODE_ID = "ID_ep";

const EXPIRES_IN_DAYS = 7;

const setCookie = (name: string, value: string) =>
  Cookies.set(name, value, { expires: EXPIRES_IN_DAYS });

export const getUsername = () => Cookies.get(USERNAME);
const setUsername = (username: string) => setCookie(USERNAME, username);

export const getToken = () => localStorage.getItem(TOKEN);

export const startSession = (username: string, token: string) => {
  setUsername(username);
  localStorage.setItem(TOKEN, token);
};

export const endSession = () => {
  Cookies.remove(USERNAME);
  localStorage.removeItem(TOKEN);
};

export const getSelectedCartoonId = () => Cookies.get(SELECTED_CARTOON_ID);
export const setSelectedCartoonId = (id: number | undefined) =>
  setCookie(SELECTED_CARTOON_ID, `${id}`);

export const getSelectedEpisodeId = () => Cookies.get(SELECTED_EPISODE_ID);
export const setSelectedEpisodeId = (id: number | undefined) =>
  setCookie(SELECTED_EPISODE_ID, `${id}`);
