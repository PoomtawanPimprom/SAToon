import { deleteData, getData, getResult, postResult } from "./client";
import { getToken, getUsername, startSession } from "../../utils/session";

const respondWith = (body: unknown, status = 200) => {
  global.fetch = jest
    .fn()
    .mockResolvedValue({ status, json: async () => body });
};

afterEach(() => localStorage.clear());

test("getData returns the data, or false when there is none", async () => {
  respondWith({ data: [1, 2] });
  expect(await getData("/home")).toEqual([1, 2]);
  expect(global.fetch).toHaveBeenCalledWith(
    "http://localhost:8080/home",
    { headers: {} }
  );

  respondWith({ error: "boom" });
  expect(await getData("/home")).toBe(false);
});

test("getResult keeps the error message", async () => {
  respondWith({ error: "not found" });
  expect(await getResult("/x")).toEqual({ status: false, message: "not found" });
});

test("postResult sends a JSON body", async () => {
  respondWith({ data: { ID: 1 } });
  expect(await postResult("/members", { Username: "a" })).toEqual({
    status: true,
    message: { ID: 1 },
  });
  expect(global.fetch).toHaveBeenCalledWith("http://localhost:8080/members", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: '{"Username":"a"}',
  });
});

test("deleteData uses the DELETE method", async () => {
  respondWith({ data: "1" });
  expect(await deleteData("/x")).toBe("1");
  expect(global.fetch).toHaveBeenCalledWith("http://localhost:8080/x", {
    method: "DELETE",
    headers: {},
  });
});

test("sends the token of the logged-in member", async () => {
  startSession("a", "secret-token");
  respondWith({ data: {} });
  await postResult("/x", { Message: "hi" });
  expect(global.fetch).toHaveBeenCalledWith("http://localhost:8080/x", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer secret-token",
    },
    body: '{"Message":"hi"}',
  });
});

test("401 ends the session and returns to the login page, 403 does not", async () => {
  const originalLocation = window.location;
  const assign = jest.fn();
  Object.defineProperty(window, "location", {
    configurable: true,
    value: { ...originalLocation, assign },
  });

  startSession("a", "secret-token");
  respondWith({ error: "forbidden" }, 403);
  expect(await getData("/x")).toBe(false);
  expect(getToken()).toBe("secret-token");
  expect(assign).not.toHaveBeenCalled();

  respondWith({ error: "login required" }, 401);
  expect(await getData("/x")).toBe(false);
  expect(getToken()).toBeNull();
  expect(getUsername()).toBeUndefined();
  expect(assign).toHaveBeenCalledWith("/");

  Object.defineProperty(window, "location", {
    configurable: true,
    value: originalLocation,
  });
});
