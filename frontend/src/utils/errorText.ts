/** Messages of the API in Thai are for members, the others for developers. */
export const errorText = (message: string | undefined, fallback: string) =>
  message && /[ก-๙]/.test(message) ? message : fallback;
