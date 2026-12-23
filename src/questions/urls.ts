import { stringifyQs } from "@dashboard/utils/urls";

export const questionListPath = "/questions/";
export const questionDetailRoutePath = `${questionListPath}:id/`;

export enum QuestionListUrlTab {
  waiting = "waiting",
  published = "published",
  hidden = "hidden",
  all = "all",
}

export interface QuestionListUrlQueryParams {
  tab?: QuestionListUrlTab;
  after?: string;
  before?: string;
}

export const questionListUrl = (params?: QuestionListUrlQueryParams) =>
  questionListPath + "?" + stringifyQs(params);

/** The product id travels in the query: the API only lists questions per product. */
export const questionDetailUrl = (id: string, productId: string) =>
  questionListPath + encodeURIComponent(id) + "/?" + stringifyQs({ product: productId });
