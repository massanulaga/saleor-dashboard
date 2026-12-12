import { ProductQuestionStatus } from "@dashboard/graphql";

import { QuestionListUrlTab } from "../../urls";
import {
  getActiveQuestionTab,
  getQuestionListVariables,
  getQuestionProductName,
  QUESTIONS_PAGE_SIZE,
} from "./variables";

describe("getQuestionProductName", () => {
  it("returns the product name when the product exists", () => {
    expect(getQuestionProductName({ name: "Polo shirt" })).toBe("Polo shirt");
  });

  it("returns an empty name when the question has no product", () => {
    expect(getQuestionProductName(null)).toBe("");
  });
});

describe("getActiveQuestionTab", () => {
  it("selects the tab named in the URL", () => {
    expect(getActiveQuestionTab("published")).toBe(QuestionListUrlTab.published);
    expect(getActiveQuestionTab("hidden")).toBe(QuestionListUrlTab.hidden);
    expect(getActiveQuestionTab("all")).toBe(QuestionListUrlTab.all);
  });

  it("falls back to Waiting for a missing or unknown tab", () => {
    expect(getActiveQuestionTab(undefined)).toBe(QuestionListUrlTab.waiting);
    expect(getActiveQuestionTab("unknown")).toBe(QuestionListUrlTab.waiting);
  });
});

describe("getQuestionListVariables", () => {
  it.each([
    [QuestionListUrlTab.waiting, ProductQuestionStatus.WAITING],
    [QuestionListUrlTab.published, ProductQuestionStatus.PUBLISHED],
    [QuestionListUrlTab.hidden, ProductQuestionStatus.HIDDEN],
    [QuestionListUrlTab.all, undefined],
  ])("sends the status filter matching the %s tab", (tab, status) => {
    expect(getQuestionListVariables({ tab })).toEqual({
      status,
      first: QUESTIONS_PAGE_SIZE,
      after: undefined,
    });
  });

  it("requests the next page forward from the end cursor", () => {
    expect(getQuestionListVariables({ tab: QuestionListUrlTab.all, after: "cursor-2" })).toEqual({
      status: undefined,
      first: QUESTIONS_PAGE_SIZE,
      after: "cursor-2",
    });
  });

  it("requests the previous page backward from the start cursor", () => {
    expect(
      getQuestionListVariables({ tab: QuestionListUrlTab.waiting, before: "cursor-9" }),
    ).toEqual({
      status: ProductQuestionStatus.WAITING,
      last: QUESTIONS_PAGE_SIZE,
      before: "cursor-9",
    });
  });
});
