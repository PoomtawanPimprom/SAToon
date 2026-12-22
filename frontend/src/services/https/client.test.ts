import { deleteData, getData, getResult, postResult } from "./client";

const respondWith = (body: unknown) => {
  global.fetch = jest.fn().mockResolvedValue({ json: async () => body });
};

test("getData returns the data, or false when there is none", async () => {
  respondWith({ data: [1, 2] });
  expect(await getData("/home")).toEqual([1, 2]);
  expect(global.fetch).toHaveBeenCalledWith(
    "http://localhost:8080/home",
    undefined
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
  });
});
