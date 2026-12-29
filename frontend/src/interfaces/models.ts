/** Records returned by the backend. Field names match the Go entities. */

export interface Member {
  ID: number;
  Username: string;
  Coins: number;
  /** Admins confirm the payment of coin top-ups. */
  IsAdmin?: boolean;
}

/** The answer to a login. */
export interface LoggedInMember extends Member {
  Token: string;
}

/** What members can see of each other. */
export type MemberSummary = Pick<Member, "ID" | "Username">;

export interface Cartoon {
  ID: number;
  CreatedAt: string;
  Title: string;
  Summary: string;
  Square_Thumbnail: string;
  Horizontal_Thumbnail: string;
  Datetime: string;
  CategoriesID: number | null;
}

export interface Episode {
  ID: number;
  CartoonID: number | null;
  Title: string;
  Epnumber: number;
  Price: number;
  Thumbnail: string;
  /** Data URLs separated by commas; empty in lists of episodes. */
  Pictures: string;
}

export interface Category {
  ID: number;
  Type: string;
}

export interface Comment {
  ID: number;
  Message: string;
  MemberID: number | null;
}

export interface CoinPackage {
  ID: number;
  Price: number;
  Coin: number;
}

/** A coin top-up that waits for an admin. */
export interface PendingTopUp {
  ID: number;
  Datetime: string;
  Username: string;
  Price: number;
  Coin: number;
}

/** A row that links a member to a cartoon (follow, history or rating). */
export interface MemberCartoonLink {
  ID: number;
  MemberID: number | null;
  CartoonID: number | null;
}

export interface EpisodePayment {
  ID: number;
  MemberID: number | null;
  EpisodesID: number | null;
}
