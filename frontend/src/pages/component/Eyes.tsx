import { useEffect, useRef } from "react";
import "./styles/eyes.css";
import { EASE_OUT, playOnce, prefersReducedMotion } from "../../utils/motion";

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

const EYES = [
  { side: "left", cx: 91, cy: 184 },
  { side: "right", cx: 246, cy: 142 },
];

/**
 * The eyes of the logo. They follow the pointer, taps and the focused field,
 * and blink when someone pokes them.
 */
function Eyes({ closed = false, className = "" }: EyesProps) {
  const drawing = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const lookAt = (x: number, y: number) => {
      if (!drawing.current || prefersReducedMotion()) {
        return;
      }
      const box = drawing.current.getBoundingClientRect();
      const dx = x - (box.left + box.width / 2);
      const dy = y - (box.top + box.height / 2);
      const distance = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, distance / FULL_REACH_AT) / distance;
      // Set directly: a render for every mouse move would be wasteful.
      const { style } = drawing.current;
      style.setProperty("--look-x", `${dx * reach * REACH_X}px`);
      style.setProperty("--look-y", `${dy * reach * REACH_Y}px`);
    };
    const onPointer = (event: MouseEvent) =>
      lookAt(event.clientX, event.clientY);
    const onFocusIn = (event: FocusEvent) => {
      const box = (event.target as Element).getBoundingClientRect();
      lookAt(box.left + box.width / 2, box.top + box.height / 2);
    };

    window.addEventListener("mousemove", onPointer);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("mousemove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  const blink = () =>
    drawing.current
      ?.querySelectorAll(".eye")
      .forEach((eye) =>
        playOnce(eye, [
          { transform: "scaleY(0.08)", offset: 0.4, easing: EASE_OUT },
        ]),
      );

  return (
    <svg
      ref={drawing}
      className={`${className} ${closed ? "eyes--closed" : ""}`}
      viewBox="0 0 340 330"
      aria-hidden="true"
      onClick={closed ? undefined : blink}
    >
      {EYES.map(({ side, cx, cy }) => (
        <g key={side} className={`eye eye--${side}`}>
          <ellipse
            cx={cx}
            cy={cy}
            rx="88"
            ry="136"
            transform={`rotate(-10 ${cx} ${cy})`}
            fill="#fff"
          />
          <g className="eye-pupil">
            <ellipse
              cx={cx}
              cy={cy}
              rx="39"
              ry="53"
              transform={`rotate(-10 ${cx} ${cy})`}
            />
          </g>
        </g>
      ))}
      <g
        className="eye-lashes"
        fill="none"
        stroke="#fff"
        strokeWidth="22"
        strokeLinecap="round"
      >
        <path d="M14 196c28 62 122 46 142-24" />
        <path d="M178 158c28 62 122 46 142-24" />
      </g>
    </svg>
  );
}

export default Eyes;
