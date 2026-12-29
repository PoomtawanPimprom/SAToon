import { MemberCartoonLink } from "../../interfaces/models";
import { deleteData, getData, Id, postResult } from "./client";

export type Rank = 1 | 2 | 3;

const TOP_RATED_PATHS: Record<Rank, string> = {
  1: "/cartoon/rating",
  2: "/cartoon/ratings2nd",
  3: "/cartoon/ratings3th",
};

/** Only `CartoonID` is filled in; it is null when the rank is empty. */
export const getTopRating = (rank: Rank) =>
  getData<MemberCartoonLink>(TOP_RATED_PATHS[rank]);

export const checkRating = (memberId: Id, cartoonId: Id) =>
  getData<MemberCartoonLink>(`/cartoon/ratingCheck/${memberId}/${cartoonId}`);

export const createRating = (memberId: Id, cartoonId: Id) =>
  postResult<MemberCartoonLink>(`/cartoon/ratings/${memberId}/${cartoonId}`);

export const deleteRating = (memberId: Id, cartoonId: Id) =>
  deleteData<string>(`/cartoon/ratingDEL/${memberId}/${cartoonId}`);
