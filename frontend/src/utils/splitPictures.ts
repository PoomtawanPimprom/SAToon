/** Splits "data:…,…,data:…,…", where each data URL has a comma of its own. */
export const splitPictures = (pictures: string) =>
  pictures.split(/,(?=data:)/);
