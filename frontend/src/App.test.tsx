import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { getToken, getUsername, startSession } from "./utils/session";

beforeEach(() => {
  // jsdom fails to match the selectors in the styles of antd.
  jest
    .spyOn(window, "getComputedStyle")
    .mockReturnValue(document.createElement("div").style);
});

test("shows the login page on the root path", () => {
  render(<App />);
  expect(screen.getByPlaceholderText("USER NAME")).toBeInTheDocument();
  expect(screen.getByPlaceholderText("PASSWORD")).toBeInTheDocument();
});

test("remembers the token after a login", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    status: 200,
    json: async () => ({ data: { ID: 1, Username: "a", Token: "t" } }),
  });
  render(<App />);
  userEvent.type(screen.getByPlaceholderText("USER NAME"), "a");
  userEvent.type(screen.getByPlaceholderText("PASSWORD"), "b");
  userEvent.click(screen.getByText("Login", { selector: "button *" }));

  await waitFor(() => expect(getToken()).toBe("t"));
  expect(getUsername()).toBe("a");
});

test("logs out from the menu", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    status: 200,
    json: async () => ({ data: [] }),
  });
  startSession("a", "t");
  window.history.pushState({}, "", "/Topups");
  render(<App />);
  userEvent.click(screen.getByRole("button", { name: "เมนู" }));
  userEvent.click(await screen.findByText("ออกจากระบบ"));

  expect(await screen.findByPlaceholderText("USER NAME")).toBeInTheDocument();
  expect(getToken()).toBeNull();
  expect(getUsername()).toBeUndefined();
});
