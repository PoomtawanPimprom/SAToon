/** Fast start, soft landing; the same curve is in `index.css`. */
export const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Whether the visitor asked their device for less motion. */
export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Plays a 300 ms animation once, unless the visitor wants less motion. */
export function playOnce(element: Element | null, keyframes: Keyframe[]) {
  // Old browsers and jsdom cannot animate from a script.
  if (element?.animate && !prefersReducedMotion()) {
    element.animate(keyframes, 300);
  }
}
