interface EpisodeEyesProps {
  state: "open" | "half" | "shut";
}

const LABELS = { open: "อ่านได้แล้ว", half: "กำลังจะซื้อ", shut: "ยังไม่ได้ซื้อ" };

/** Open eyes mark an episode that can be read, shut ones a locked episode. */
function EpisodeEyes({ state }: EpisodeEyesProps) {
  return (
    <svg
      className="episode-eyes"
      viewBox="0 0 84 64"
      role="img"
      aria-label={LABELS[state]}
    >
      {state === "open" && (
        <g>
          <ellipse cx="22" cy="34" rx="19" ry="27" fill="#fff" stroke="#c2268a" strokeWidth="5" />
          <ellipse cx="61" cy="32" rx="19" ry="27" fill="#fff" stroke="#c2268a" strokeWidth="5" />
          <ellipse cx="27" cy="40" rx="8" ry="11" />
          <ellipse cx="66" cy="38" rx="8" ry="11" />
        </g>
      )}
      {state === "half" && (
        <g>
          <path
            d="M4 34h36c0 14-8 25-18 25S4 48 4 34zM43 34h36c0 14-8 25-18 25S43 48 43 34z"
            fill="#fff"
            stroke="#c2268a"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path d="M17 37h18c0 8-4 13-9 13s-9-5-9-13zM56 37h18c0 8-4 13-9 13s-9-5-9-13z" />
        </g>
      )}
      {state === "shut" && (
        <path
          d="M4 32c4 14 32 14 36 0M44 32c4 14 32 14 36 0"
          fill="none"
          stroke="#c2268a"
          strokeWidth="6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export default EpisodeEyes;
