import {
  ProductQuestionStatus,
  useProductQuestionsQuery,
  useQuestionAnswerMutation,
  useQuestionHideMutation,
  useQuestionPublishMutation,
  useQuestionUnhideMutation,
} from "@dashboard/graphql";
import useNavigator from "@dashboard/hooks/useNavigator";
import { useNotifier } from "@dashboard/hooks/useNotifier/useNotifier";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IntlProvider } from "react-intl";

import { QuestionDetail } from "./QuestionDetail";

jest.mock("@dashboard/graphql", () => ({
  ...(jest.requireActual("@dashboard/graphql") as object),
  useProductQuestionsQuery: jest.fn(),
  useQuestionAnswerMutation: jest.fn(),
  useQuestionPublishMutation: jest.fn(),
  useQuestionHideMutation: jest.fn(),
  useQuestionUnhideMutation: jest.fn(),
}));
jest.mock("@dashboard/hooks/useNotifier/useNotifier", () => ({ useNotifier: jest.fn() }));
jest.mock("@dashboard/hooks/useNavigator", () => jest.fn());

const mutation = () => [jest.fn().mockResolvedValue({ data: {} }), { loading: false }];

const question = (overrides: Record<string, unknown>) => ({
  id: "UHJvZHVjdFF1ZXN0aW9uOjE=",
  text: "Is it machine washable?",
  answer: "",
  status: ProductQuestionStatus.WAITING,
  askerFirstName: "Ana",
  createdAt: "2026-12-01T10:00:00Z",
  product: { id: "UHJvZHVjdDox", name: "Darko Polo" },
  ...overrides,
});

const renderDetail = (questionId = "UHJvZHVjdFF1ZXN0aW9uOjE=") =>
  render(
    <IntlProvider locale="en">
      <QuestionDetail questionId={questionId} productId="UHJvZHVjdDox" />
    </IntlProvider>,
  );

describe("QuestionDetail", () => {
  beforeEach(() => {
    (useNotifier as jest.Mock).mockReturnValue(jest.fn());
    (useNavigator as jest.Mock).mockReturnValue(jest.fn());
    (useQuestionAnswerMutation as jest.Mock).mockReturnValue(mutation());
    (useQuestionPublishMutation as jest.Mock).mockReturnValue(mutation());
    (useQuestionHideMutation as jest.Mock).mockReturnValue(mutation());
    (useQuestionUnhideMutation as jest.Mock).mockReturnValue(mutation());
  });

  it("shows Publish and Hide (spam, rude) for a waiting question", () => {
    (useProductQuestionsQuery as jest.Mock).mockReturnValue({
      data: { productQuestions: [question({})] },
      loading: false,
    });

    renderDetail();

    expect(screen.getByRole("button", { name: "Publish" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hide (spam, rude)" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Move back to waiting" })).not.toBeInTheDocument();
  });

  it("blocks publishing an empty answer and does not call the publish mutation", async () => {
    const publish = jest.fn().mockResolvedValue({ data: {} });

    (useQuestionPublishMutation as jest.Mock).mockReturnValue([publish, { loading: false }]);
    (useProductQuestionsQuery as jest.Mock).mockReturnValue({
      data: { productQuestions: [question({})] },
      loading: false,
    });

    renderDetail();
    await userEvent.click(screen.getByRole("button", { name: "Publish" }));

    expect(screen.getByText("Write an answer before publishing.")).toBeInTheDocument();
    expect(publish).not.toHaveBeenCalled();
  });

  it("offers Move back to waiting for a hidden question and no Publish", () => {
    (useProductQuestionsQuery as jest.Mock).mockReturnValue({
      data: {
        productQuestions: [
          question({ status: ProductQuestionStatus.HIDDEN, text: "BUY CHEAP WATCHES" }),
        ],
      },
      loading: false,
    });

    renderDetail();

    expect(screen.getByRole("button", { name: "Move back to waiting" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Publish" })).not.toBeInTheDocument();
  });

  it("publishes a waiting question with a saved answer by its id", async () => {
    const publish = jest.fn().mockResolvedValue({ data: {} });

    (useQuestionPublishMutation as jest.Mock).mockReturnValue([publish, { loading: false }]);
    (useProductQuestionsQuery as jest.Mock).mockReturnValue({
      data: { productQuestions: [question({ answer: "Yes, machine wash cold." })] },
      loading: false,
    });

    renderDetail();
    await userEvent.click(screen.getByRole("button", { name: "Publish" }));

    await waitFor(() =>
      expect(publish).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: { questionId: "UHJvZHVjdFF1ZXN0aW9uOjE=" },
        }),
      ),
    );
  });

  it("hides a waiting question by its id", async () => {
    const hide = jest.fn().mockResolvedValue({ data: {} });

    (useQuestionHideMutation as jest.Mock).mockReturnValue([hide, { loading: false }]);
    (useProductQuestionsQuery as jest.Mock).mockReturnValue({
      data: { productQuestions: [question({})] },
      loading: false,
    });

    renderDetail();
    await userEvent.click(screen.getByRole("button", { name: "Hide (spam, rude)" }));

    await waitFor(() =>
      expect(hide).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: { questionId: "UHJvZHVjdFF1ZXN0aW9uOjE=" },
        }),
      ),
    );
  });

  it("moves a hidden question back to waiting by its id", async () => {
    const unhide = jest.fn().mockResolvedValue({ data: {} });

    (useQuestionUnhideMutation as jest.Mock).mockReturnValue([unhide, { loading: false }]);
    (useProductQuestionsQuery as jest.Mock).mockReturnValue({
      data: {
        productQuestions: [question({ status: ProductQuestionStatus.HIDDEN })],
      },
      loading: false,
    });

    renderDetail();
    await userEvent.click(screen.getByRole("button", { name: "Move back to waiting" }));

    await waitFor(() =>
      expect(unhide).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: { questionId: "UHJvZHVjdFF1ZXN0aW9uOjE=" },
        }),
      ),
    );
  });

  it("shows a not-found message when the question is not in the product's list", async () => {
    (useProductQuestionsQuery as jest.Mock).mockReturnValue({
      data: { productQuestions: [] },
      loading: false,
    });

    renderDetail("missing");

    await waitFor(() =>
      expect(screen.getByText("This question could not be found.")).toBeInTheDocument(),
    );
  });
});
