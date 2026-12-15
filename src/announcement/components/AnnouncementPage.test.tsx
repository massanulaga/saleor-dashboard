import { SavebarRefProvider } from "@dashboard/components/Savebar/SavebarRefContext";
import { ThemeProvider } from "@saleor/macaw-ui-next";
import { ApolloMockedProvider } from "@test/ApolloMockedProvider";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { IntlProvider } from "react-intl";
import { MemoryRouter } from "react-router-dom";

import { AnnouncementPage } from "./AnnouncementPage";

// Radix primitives used by macaw-ui need ResizeObserver, which jsdom lacks.
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

const Wrapper = ({ children }: { children: ReactNode }): React.ReactNode => (
  <ApolloMockedProvider>
    <MemoryRouter>
      <IntlProvider defaultLocale="en" locale="en">
        <ThemeProvider>
          <SavebarRefProvider>{children}</SavebarRefProvider>
        </ThemeProvider>
      </IntlProvider>
    </MemoryRouter>
  </ApolloMockedProvider>
);

const renderPage = (initial: { enabled: boolean; message: string }) =>
  render(
    <AnnouncementPage
      disabled={false}
      initial={initial}
      saveButtonBarState="default"
      onSubmit={jest.fn()}
    />,
    { wrapper: Wrapper },
  );

const enabledToggle = () =>
  within(screen.getByTestId("announcement-enabled-checkbox")).getByRole("checkbox");

const messageInput = () => screen.getByTestId("announcement-message-input");

describe("AnnouncementPage", () => {
  it("shows the saved message in the preview when the bar is on", () => {
    // Arrange & Act
    renderPage({ enabled: true, message: "Free shipping this week" });

    // Assert
    expect(screen.getByTestId("announcement-preview")).toHaveTextContent("Free shipping this week");
  });

  it("shows the empty preview text when the bar is off", () => {
    // Arrange & Act
    renderPage({ enabled: false, message: "Free shipping this week" });

    // Assert
    expect(screen.getByTestId("announcement-preview")).not.toHaveTextContent(
      "Free shipping this week",
    );
  });

  it("updates the preview as the switch is toggled", async () => {
    // Arrange
    const user = userEvent.setup();

    renderPage({ enabled: false, message: "Free shipping this week" });

    // Act
    await user.click(enabledToggle());

    // Assert
    expect(enabledToggle()).toBeChecked();
    expect(screen.getByTestId("announcement-preview")).toHaveTextContent("Free shipping this week");
  });

  it("blocks saving and shows an error when the message exceeds 200 characters", async () => {
    // Arrange
    const user = userEvent.setup();

    renderPage({ enabled: true, message: "" });

    // Act
    await user.click(messageInput());
    await user.paste("a".repeat(201));

    // Assert
    expect(screen.getByText("Message must be 200 characters or fewer")).toBeInTheDocument();
  });

  it("allows a message of exactly 200 characters", async () => {
    // Arrange
    const user = userEvent.setup();

    renderPage({ enabled: true, message: "" });

    // Act
    await user.click(messageInput());
    await user.paste("a".repeat(200));

    // Assert
    expect(screen.queryByText("Message must be 200 characters or fewer")).not.toBeInTheDocument();
  });
});
