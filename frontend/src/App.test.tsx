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
  expect(screen.getByLabelText("ชื่อผู้ใช้")).toBeInTheDocument();
  expect(screen.getByLabelText("รหัสผ่าน")).toBeInTheDocument();
});

test("remembers the token after a login", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    status: 200,
    json: async () => ({ data: { ID: 1, Username: "a", Token: "t" } }),
  });
  render(<App />);
  userEvent.type(screen.getByLabelText("ชื่อผู้ใช้"), "a");
  userEvent.type(screen.getByLabelText("รหัสผ่าน"), "b");
  userEvent.click(screen.getByRole("button", { name: "เข้าสู่ระบบ" }));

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

  expect(await screen.findByLabelText("ชื่อผู้ใช้")).toBeInTheDocument();
  expect(getToken()).toBeNull();
  expect(getUsername()).toBeUndefined();
});
