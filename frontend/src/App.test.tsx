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

const open = (path: string) => {
  window.history.pushState({}, "", path);
  render(<App />);
};

const respondWith = (data: unknown) => {
  global.fetch = jest
    .fn()
    .mockResolvedValue({ status: 200, json: async () => ({ data }) });
};

test("visitors can look around without a login", async () => {
  respondWith([]);
  open("/");
  expect(screen.getByLabelText("พิมพ์ชื่อเรื่องที่อยากอ่าน")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "เข้าสู่ระบบ" })).toBeInTheDocument();
  await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  // Nothing is asked about a member.
  for (const [url] of (global.fetch as jest.Mock).mock.calls) {
    expect(url).not.toContain("/login");
  }
});

test("asks visitors to log in before pages of members", () => {
  open("/Bookshelf/History");
  expect(window.location.search).toBe("?next=%2FBookshelf%2FHistory");
  expect(screen.getByLabelText("ชื่อผู้ใช้")).toBeInTheDocument();
  expect(screen.getByLabelText("รหัสผ่าน")).toBeInTheDocument();
});

test("remembers the token after a login", async () => {
  respondWith({ ID: 1, Username: "a", Token: "t" });
  open("/Login");
  userEvent.type(screen.getByLabelText("ชื่อผู้ใช้"), "a");
  userEvent.type(screen.getByLabelText("รหัสผ่าน"), "b");
  userEvent.click(screen.getByRole("button", { name: "เข้าสู่ระบบ" }));

  await waitFor(() => expect(getToken()).toBe("t"));
  expect(getUsername()).toBe("a");
});

test("logs out from the menu", async () => {
  respondWith([]);
  startSession("a", "t");
  open("/Topups");
  userEvent.click(screen.getByRole("button", { name: "เมนู" }));
  userEvent.click(await screen.findByText("ออกจากระบบ"));

  expect(
    await screen.findByRole("link", { name: "เข้าสู่ระบบ" }),
  ).toBeInTheDocument();
  expect(getToken()).toBeNull();
  expect(getUsername()).toBeUndefined();
});
