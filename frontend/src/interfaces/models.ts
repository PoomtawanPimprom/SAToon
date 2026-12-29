/** Records returned by the backend. Field names match the Go entities. */

export interface Member {
  ID: number;
  Username: string;
  Email: string;
  Coins: number;
  /** Admins confirm the payment of coin top-ups. */
  IsAdmin?: boolean;
}

/** The answer to a login. */
export interface LoggedInMember extends Member {
  Token: string;
}

export interface Cartoon {
  ID: number;
  CreatedAt: string;
  Title: string;
  Summary: string;
  Square_Thumbnail: string;
  Horizontal_Thumbnail: string;
  Datetime: string;
  CategoriesID: number | null;
  MemberID: number | null;
}

/** A cartoon with the name of its author. */
export interface SignedCartoon extends Cartoon {
  Author: string;
}

/** What everyone can see of a member who publishes. */
export interface Author {
  ID: number;
  Username: string;
  /** Newest first. */
  Cartoons: Cartoon[];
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

/** An episode in the list of its cartoon. */
export interface ListedEpisode extends Episode {
  /** Free, bought, or published by the member. */
  CanRead: boolean;
}

/** A cartoon with the episode that the member read last, if it still exists. */
export interface ReadCartoon extends Cartoon {
  EpisodeID: number | null;
  Epnumber: number | null;
}

/** A cartoon of the member with the coins it earned. */
export interface PublishedCartoon extends Cartoon {
  Sales: number;
  Earned: number;
}

/** Tells about a new episode of a followed cartoon. */
export interface Notification {
  EpisodeID: number;
  Epnumber: number;
  Title: string;
  Thumbnail: string;
  CreatedAt: string;
  CartoonID: number;
  CartoonTitle: string;
  IsNew: boolean;
}

export interface Category {
  ID: number;
  Type: string;
}

export interface Comment {
  ID: number;
  Message: string;
  Datetime: string;
  MemberID: number | null;
  /** The writer. */
  Username: string;
}

export interface CoinPackage {
  ID: number;
  Price: number;
  Coin: number;
}

/** Something that changed the coins of a member. */
export interface CoinEntry {
  Kind: "topup" | "purchase" | "sale";
  At: string;
  /** Negative when they were spent. */
  Coins: number;
  /** Only for top-ups: the coins count once it is approved. */
  Status?: "pending" | "approved" | "rejected";
  /** Only for top-ups: the price. */
  Baht?: number;
  /** Only for purchases and sales. */
  CartoonID?: number;
  CartoonTitle?: string;
  Epnumber: number;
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
