import { Episode, EpisodePayment, ListedEpisode } from "../../interfaces/models";
import { EpisodePayload } from "../../interfaces/payloads";
import { deleteResult, getData, Id, postResult, putResult } from "./client";

/** The episodes of a cartoon in reading order, without their pictures. */
export const getEpisodesByCartoon = (cartoonId: Id) =>
  getData<ListedEpisode[]>(`/episodes/${cartoonId}`);

/** The API returns the single episode wrapped in a list. */
export const getEpisodeById = (episodeId: Id) =>
  getData<Episode[]>(`/episode/${episodeId}`);

export const createEpisode = (cartoonId: Id, episode: EpisodePayload) =>
  postResult<Episode>(`/episodes/${cartoonId}`, episode);

export const updateEpisode = (episodeId: Id, episode: EpisodePayload) =>
  putResult<Episode>(`/episode/${episodeId}`, episode);

export const deleteEpisode = (episodeId: Id) =>
  deleteResult<string>(`/episode/${episodeId}`);

/** Pays for an episode with the coins of the member. */
export const buyEpisode = (episodeId: Id, memberId: Id) =>
  postResult<EpisodePayment>(`/PaymentEP/${memberId}/${episodeId}`);
