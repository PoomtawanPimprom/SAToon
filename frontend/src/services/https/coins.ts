import { CoinPackage } from "../../interfaces/models";
import { getData, Id, postResult } from "./client";

export const getCoinPackages = () => getData<CoinPackage[]>("/package");

export const buyCoinPackage = (memberId: Id, packageId: Id) =>
  postResult<unknown>(`/package/${memberId}/${packageId}`);
