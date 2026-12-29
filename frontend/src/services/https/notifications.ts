import { Notification } from "../../interfaces/models";
import { getData, Id, postResult } from "./client";

export const getNotifications = (memberId: Id) =>
  getData<Notification[]>(`/notifications/${memberId}`);

export const markNotificationsSeen = (memberId: Id) =>
  postResult<string>(`/notifications/${memberId}/seen`);
