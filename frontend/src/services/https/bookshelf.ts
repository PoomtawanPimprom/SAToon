import { Cartoon, Episode, MemberCartoonLink, ReadCartoon } from "../../interfaces/models";
import { deleteData, getData, Id, postResult } from "./client";

export const getFollowedCartoons = (memberId: Id) =>
  getData<Cartoon[]>(`/bookshelf/follow/${memberId}`);

export const checkFollow = (memberId: Id, cartoonId: Id) =>
  getData<MemberCartoonLink>(
    `/bookshelf/followsCheck/${memberId}/${cartoonId}`,
  );

export const createFollow = (memberId: Id, cartoonId: Id) =>
  postResult<MemberCartoonLink>(`/bookshelf/follows/${memberId}/${cartoonId}`);

export const deleteFollow = (memberId: Id, cartoonId: Id) =>
  deleteData<string>(`/bookshelf/follows/${memberId}/${cartoonId}`);

export const getReadingHistory = (memberId: Id) =>
  getData<ReadCartoon[]>(`/bookshelf/history/${memberId}`);

export const createHistory = (memberId: Id, episodeId: Id) =>
  postResult<MemberCartoonLink>(`/bookshelf/history/${memberId}/${episodeId}`);

export const getBoughtEpisodes = (memberId: Id) =>
  getData<Episode[]>(`/bookshelf/paymentEpisodes/${memberId}`);
