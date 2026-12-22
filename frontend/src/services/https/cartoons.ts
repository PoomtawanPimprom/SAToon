import { Cartoon, Category } from "../../interfaces/models";
import { SeriesPayload } from "../../interfaces/payloads";
import { getData, Id, postResult } from "./client";

export const getAllCartoons = () => getData<Cartoon[]>("/home");

export const getCartoonById = (cartoonId: Id) =>
  getData<Cartoon>(`/cartoon/${cartoonId}`);

export const getCartoonsByMember = (memberId: Id) =>
  getData<Cartoon[]>(`/cartoons/${memberId}`);

export const getCategories = () => getData<Category[]>("/categories");

export const createSeries = (
  memberId: Id,
  categoryId: Id,
  series: SeriesPayload,
) => postResult<Cartoon[]>(`/cartoons/${memberId}/${categoryId}`, series);
