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

/** Mind the capital "P", unlike in `getEpisodePayment`. */
export const buyEpisode = (episodeId: Id, memberId: Id) =>
  postResult<EpisodePayment>(`/PaymentEP/${memberId}/${episodeId}`);
