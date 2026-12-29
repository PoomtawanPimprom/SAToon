import { useEffect, useRef } from "react";

interface EyesProps {
  /** Shut eyes, for when someone types a password. */
  closed?: boolean;
  className?: string;
}

/** How far the pupils can move, in units of the drawing. */
const REACH_X = 38;
const REACH_Y = 64;
/** From this distance in pixels the pupils are at the edge of the eyes. */
const FULL_REACH_AT = 260;

/** The eyes of the logo. They follow the pointer and the focused field. */
function Eyes({ closed = false, className }: EyesProps) {
  const drawing = useRef<SVGSVGElement>(null);
  const pupils = useRef<SVGGElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const lookAt = (x: number, y: number) => {
      if (!drawing.current || !pupils.current || reducedMotion.matches) {
        return;
      }
      const box = drawing.current.getBoundingClientRect();
      const dx = x - (box.left + box.width / 2);
      const dy = y - (box.top + box.height / 2);
      const distance = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, distance / FULL_REACH_AT) / distance;
      // Set directly: a render for every mouse move would be wasteful.
      pupils.current.setAttribute(
        "transform",
        `translate(${dx * reach * REACH_X} ${dy * reach * REACH_Y})`,
      );
    };
    const onMouseMove = (event: MouseEvent) =>
      lookAt(event.clientX, event.clientY);
    const onFocusIn = (event: FocusEvent) => {
      const box = (event.target as Element).getBoundingClientRect();
      lookAt(box.left + box.width / 2, box.top + box.height / 2);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  return (
    <svg
      ref={drawing}
      className={className}
      viewBox="0 0 340 330"
      aria-hidden="true"
    >
      {closed ? (
        <g fill="none" stroke="#fff" strokeWidth="22" strokeLinecap="round">
          <path d="M14 196c28 62 122 46 142-24" />
          <path d="M178 158c28 62 122 46 142-24" />
        </g>
      ) : (
        <>
          <g fill="#fff">
            <ellipse cx="91" cy="184" rx="88" ry="136" transform="rotate(-10 91 184)" />
            <ellipse cx="246" cy="142" rx="88" ry="136" transform="rotate(-10 246 142)" />
          </g>
          <g ref={pupils} transform="translate(-14 34)">
            <ellipse cx="91" cy="184" rx="39" ry="53" transform="rotate(-10 91 184)" />
            <ellipse cx="246" cy="142" rx="39" ry="53" transform="rotate(-10 246 142)" />
          </g>
        </>
      )}
    </svg>
  );
}

export default Eyes;
