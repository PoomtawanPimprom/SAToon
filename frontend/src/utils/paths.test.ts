import { loginPath, pageAfterLogin } from "./paths";

test("a login leads back to the page that asked for it", () => {
  const page = "/Publish_Series?edit=3";
  expect(pageAfterLogin(loginPath(page).replace("/Login", ""))).toBe(page);
  expect(pageAfterLogin("")).toBe("/Home");
});

test("a login does not lead to another site", () => {
  for (const next of ["https://example.com", "//example.com", "/\\example.com"]) {
    expect(pageAfterLogin(`?next=${encodeURIComponent(next)}`)).toBe("/Home");
  }
});
