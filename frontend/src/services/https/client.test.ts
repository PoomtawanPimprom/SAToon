import {
  deleteData,
  deleteResult,
  getData,
  postResult,
  putResult,
} from "./client";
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

test("deleteResult keeps the error message", async () => {
  respondWith({ error: "sold" }, 409);
  expect(await deleteResult("/x")).toEqual({ status: false, message: "sold" });
});

test("putResult uses the PUT method", async () => {
  respondWith({ data: { ID: 1 } });
  expect((await putResult("/x", { title: "a" })).status).toBe(true);
  expect(global.fetch).toHaveBeenCalledWith("http://localhost:8080/x", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: '{"title":"a"}',
  });
});

test("an unreachable server is an error, not an exception", async () => {
  global.fetch = jest.fn().mockRejectedValue(new TypeError("Failed to fetch"));
  expect(await getData("/x")).toBe(false);
  expect(await postResult("/x")).toEqual({
    status: false,
    message: "ติดต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง",
  });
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

test("401 ends the session and asks for a login, 403 does not", async () => {
  const originalLocation = window.location;
  const assign = jest.fn();
  Object.defineProperty(window, "location", {
    configurable: true,
    value: { pathname: "/cartoon/3", search: "", assign },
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
  expect(assign).toHaveBeenCalledWith("/Login?next=%2Fcartoon%2F3");

  Object.defineProperty(window, "location", {
    configurable: true,
    value: originalLocation,
  });
});
