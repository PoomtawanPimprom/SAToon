import { Comment } from "../../interfaces/models";
import { CommentPayload } from "../../interfaces/payloads";
import { deleteResult, getData, Id, postResult } from "./client";

export const getCommentsByEpisode = (episodeId: Id) =>
  getData<Comment[]>(`/comments/${episodeId}`);

export const createComment = (
  memberId: Id,
  episodeId: Id,
  comment: CommentPayload,
) => postResult<Comment>(`/comments/${memberId}/${episodeId}`, comment);

export const deleteComment = (commentId: Id) =>
  deleteResult<string>(`/comments/${commentId}`);
