/** Request bodies sent to the backend. */

export interface LoginPayload {
  Username: string;
  Password: string;
}

export interface RegisterPayload extends LoginPayload {
  Email: string;
}

/** Changes to an account need the current password. */
export interface EmailPayload {
  CurrentPassword: string;
  Email: string;
}

export interface PasswordPayload {
  CurrentPassword: string;
  NewPassword: string;
}

export interface CommentPayload {
  Message?: string;
}

export interface SeriesPayload {
  title: string;
  summary?: string;
  categoriesID: number;
  square_thumbnail: string;
  horizontal_Thumbnail: string;
}

export interface EpisodePayload {
  title: string;
  epnumber: number;
  price: number;
  thumbnail: string;
  pictures: string;
}
