/** Addresses of the pages that belong to one cartoon, episode or author. */
export const cartoonPath = (cartoonId: number) => `/cartoon/${cartoonId}`;

export const episodePath = (cartoonId: number, episodeId: number) =>
  `${cartoonPath(cartoonId)}/episode/${episodeId}`;

export const commentsPath = (cartoonId: number, episodeId: number) =>
  `${episodePath(cartoonId, episodeId)}/comments`;

export const authorPath = (memberId: number) => `/author/${memberId}`;

export const newEpisodePath = (cartoonId: number) =>
  `/Publish_Episodes?cartoon=${cartoonId}`;

/** The login page, which leads back to the page that asked for the login. */
export const loginPath = (page: string) =>
  `/Login?next=${encodeURIComponent(page)}`;

/**
 * The page to open after a login. Only pages of this site count: a link could
 * name another site here.
 */
export function pageAfterLogin(search: string): string {
  const next = new URLSearchParams(search).get("next") ?? "";
  return /^\/(?![/\\])/.test(next) ? next : "/Home";
}
