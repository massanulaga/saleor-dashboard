import { stringifyQs } from "@dashboard/utils/urls";

export const questionListPath = "/questions/";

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
