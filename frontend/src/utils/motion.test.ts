import { playOnce } from "./motion";

const matchMedia = window.matchMedia;
afterEach(() => {
  window.matchMedia = matchMedia;
});

const setReducedMotion = (matches: boolean) => {
  window.matchMedia = () => ({ matches } as MediaQueryList);
};

test("plays an animation, but not for those who want less motion", () => {
  const element = document.createElement("div");
  element.animate = jest.fn();

  setReducedMotion(true);
  playOnce(element, []);
  expect(element.animate).not.toHaveBeenCalled();

  setReducedMotion(false);
  playOnce(element, []);
  expect(element.animate).toHaveBeenCalledTimes(1);
});

test("does nothing where scripts cannot animate", () => {
  setReducedMotion(false);
  expect(() => playOnce(document.createElement("div"), [])).not.toThrow();
  expect(() => playOnce(null, [])).not.toThrow();
});
