import { CoinPackage } from "../../interfaces/models";
import { getData, Id } from "./client";

export const getCoinPackages = () => getData<CoinPackage[]>("/package");

export const buyCoinPackage = (memberId: Id, packageId: Id) =>
  getData<unknown>(`/package/${memberId}/${packageId}`);
