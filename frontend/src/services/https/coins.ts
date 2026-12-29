import { CoinEntry, CoinPackage, PendingTopUp } from "../../interfaces/models";
import { getData, Id, postResult } from "./client";

export const getCoinPackages = () => getData<CoinPackage[]>("/package");

/** Asks for a package; the coins follow when an admin approves it. */
export const requestTopUp = (memberId: Id, packageId: Id) =>
  postResult<unknown>(`/package/${memberId}/${packageId}`);

/** The latest top-ups, purchases and sales, newest first. */
export const getCoinHistory = (memberId: Id) =>
  getData<CoinEntry[]>(`/coins/${memberId}`);

export const getPendingTopUps = () => getData<PendingTopUp[]>("/topups");

export const approveTopUp = (topUpId: Id) =>
  postResult<unknown>(`/topups/${topUpId}/approve`);

export const rejectTopUp = (topUpId: Id) =>
  postResult<unknown>(`/topups/${topUpId}/reject`);
