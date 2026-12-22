import { Episode, EpisodePayment } from "../../interfaces/models";
import { EpisodePayload } from "../../interfaces/payloads";
import { getData, getResult, Id, postResult } from "./client";

export const getEpisodesByCartoon = (cartoonId: Id) =>
  getData<Episode[]>(`/episodes/${cartoonId}`);

/** The API returns the single episode wrapped in a list. */
export const getEpisodeById = (episodeId: Id) =>
  getData<Episode[]>(`/episode/${episodeId}`);

export const createEpisode = (cartoonId: Id, episode: EpisodePayload) =>
  postResult<Episode>(`/episodes/${cartoonId}`, episode);

/** `status` tells whether the member already bought the episode. */
export const getEpisodePayment = (episodeId: Id, memberId: Id) =>
  getResult<EpisodePayment>(`/paymentEP/${memberId}/${episodeId}`);

/** Differs from `getEpisodePayment` only by the capital "P" in the path. */
export const buyEpisode = (episodeId: Id, memberId: Id) =>
  getData<EpisodePayment>(`/PaymentEP/${memberId}/${episodeId}`);
