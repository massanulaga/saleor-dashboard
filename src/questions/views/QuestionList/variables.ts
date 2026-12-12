import { ProductQuestionStatus } from "@dashboard/graphql";

import { type QuestionListUrlQueryParams, QuestionListUrlTab } from "../../urls";

export const QUESTIONS_PAGE_SIZE = 20;

const tabStatus: Record<QuestionListUrlTab, ProductQuestionStatus | undefined> = {
  [QuestionListUrlTab.waiting]: ProductQuestionStatus.WAITING,
  [QuestionListUrlTab.published]: ProductQuestionStatus.PUBLISHED,
  [QuestionListUrlTab.hidden]: ProductQuestionStatus.HIDDEN,
  [QuestionListUrlTab.all]: undefined,
};

export const getActiveQuestionTab = (tab?: string): QuestionListUrlTab =>
  Object.values(QuestionListUrlTab).find(value => value === tab) ?? QuestionListUrlTab.waiting;

/** A question can outlive its product, so the product name may be missing. */
export const getQuestionProductName = (product: { name: string } | null): string =>
  product?.name ?? "";

/** Cursor pagination: the API returns newest first, so the page is never re-sorted here. */
export const getQuestionListVariables = (params: QuestionListUrlQueryParams) => {
  const status = tabStatus[getActiveQuestionTab(params.tab)];

  if (params.before) {
    return { status, last: QUESTIONS_PAGE_SIZE, before: params.before };
  }

  return { status, first: QUESTIONS_PAGE_SIZE, after: params.after };
};
