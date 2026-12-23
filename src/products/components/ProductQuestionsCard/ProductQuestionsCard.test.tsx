import { useProductQuestionsQuery } from "@dashboard/graphql";
import useNavigator from "@dashboard/hooks/useNavigator";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IntlProvider } from "react-intl";

import { ProductQuestionsCard } from "./ProductQuestionsCard";

jest.mock("@dashboard/graphql", () => ({
  ...(jest.requireActual("@dashboard/graphql") as object),
  useProductQuestionsQuery: jest.fn(),
}));
jest.mock("@dashboard/hooks/useNavigator", () => jest.fn());

const renderCard = () =>
  render(
    <IntlProvider locale="en">
      <ProductQuestionsCard productId="UHJvZHVjdDox" />
    </IntlProvider>,
  );

describe("ProductQuestionsCard", () => {
  it("shows the empty state when the product has no questions", () => {
    (useNavigator as jest.Mock).mockReturnValue(jest.fn());
    (useProductQuestionsQuery as jest.Mock).mockReturnValue({
      data: { productQuestions: [] },
    });

    renderCard();

    expect(screen.getByText("Questions and answers")).toBeInTheDocument();
    expect(screen.getByText("No questions yet.")).toBeInTheDocument();
    expect(screen.getByText("0 waiting")).toBeInTheDocument();
  });

  it("lists each question with its answer state and opens the waiting list", async () => {
    const navigate = jest.fn();

    (useNavigator as jest.Mock).mockReturnValue(navigate);
    (useProductQuestionsQuery as jest.Mock).mockReturnValue({
      data: {
        productQuestions: [
          {
            id: "q1",
            text: "Is it machine washable?",
            answer: "",
            status: "WAITING",
          },
          {
            id: "q2",
            text: "Does it run small?",
            answer: "Order one size up.",
            status: "PUBLISHED",
          },
        ],
      },
    });

    renderCard();

    expect(screen.getByText("No answer yet.")).toBeInTheDocument();
    expect(screen.getByText("Order one size up.")).toBeInTheDocument();
    expect(screen.getByText("1 waiting")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Review waiting questions" }));

    expect(navigate).toHaveBeenCalledWith(expect.stringContaining("tab=waiting"));
  });
});
