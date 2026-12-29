import { Cartoon, Category, PublishedCartoon } from "../../interfaces/models";
import { SeriesPayload } from "../../interfaces/payloads";
import { deleteResult, getData, Id, postResult, putResult } from "./client";

export const getAllCartoons = () => getData<Cartoon[]>("/home");

export const getCartoonById = (cartoonId: Id) =>
  getData<Cartoon>(`/cartoon/${cartoonId}`);

export const getCartoonsByMember = (memberId: Id) =>
  getData<PublishedCartoon[]>(`/cartoons/${memberId}`);

export const getCategories = () => getData<Category[]>("/categories");

export const createSeries = (memberId: Id, series: SeriesPayload) =>
  postResult<Cartoon>(`/cartoons/${memberId}`, series);

export const updateSeries = (cartoonId: Id, series: SeriesPayload) =>
  putResult<Cartoon>(`/cartoon/${cartoonId}`, series);

export const deleteSeries = (cartoonId: Id) =>
  deleteResult<string>(`/cartoon/${cartoonId}`);
