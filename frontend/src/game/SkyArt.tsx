import type { IconName } from "./luminaries";

const rays = Array.from({ length: 12 }, (_, i) => i * 30);
const goldStar = "M0 -29 Q4 -8 25 -10 Q9 0 16 22 Q0 11 -16 22 Q-9 0 -25 -10 Q-4 -8 0 -29Z";

export function Orb({ kind }: { kind: IconName }) {
  return (
    <svg className={"nc-gem nc-" + kind} viewBox="-50 -50 100 100" aria-hidden="true">
      {kind === "sun" && (
        <>
          {rays.map((a) => (
            <path
              key={a}
              d="M-5 -33 L0 -47 L5 -33Z"
              transform={"rotate(" + a + ")"}
              fill="#ffe684"
              stroke="#ffaf1a"
              strokeWidth="1.5"
            />
          ))}
          <circle r="29" fill="url(#nc-gold)" stroke="#fffaaa" strokeWidth="3" />
          <path
            d="M-18 -9 Q-16 -17 -6 -19"
            stroke="#fffee3"
            fill="none"
            strokeLinecap="round"
            strokeWidth="5"
          />
        </>
      )}
      {kind === "moon" && (
        <>
          <path
            d="M7 -38 A39 39 0 1 0 39 13 A33 33 0 0 1 7 -38"
            fill="url(#nc-silver)"
            stroke="#ecfeff"
            strokeWidth="3"
          />
          <circle cx="-20" cy="10" r="6" fill="#7cacf7" />
          <circle cx="-7" cy="25" r="4" fill="#87baf5" />
          <path d={goldStar} fill="#ffffcc" transform="translate(24 -18) scale(.45) rotate(10)" />
        </>
      )}
      {kind === "years" && (
        <>
          <rect
            x="-36"
            y="-29"
            width="72"
            height="67"
            rx="11"
            fill="#b1c8ef"
            stroke="#ffefcd"
            strokeWidth="2"
          />
          <rect x="-36" y="-28" width="72" height="60" rx="9" fill="#fffbef" />
          <path d="M-36 -11 V-24 Q-36 -33 -27 -33 H27 Q36 -33 36 -24 V-11" fill="#ff5f63" />
          <path d="M-19 -39V-26 M19 -39V-26" stroke="#ffdf6a" strokeWidth="8" strokeLinecap="round" />
          {[-21, -7, 7, 21].flatMap((x) =>
            [0, 16].map((y) => (
              <rect
                key={x + "-" + y}
                x={x - 5}
                y={y - 5}
                width="10"
                height="10"
                rx="2"
                fill={x === -7 && y === 0 ? "#fe6475" : "#5752a5"}
              />
            )),
          )}
        </>
      )}
      {kind === "seasons" && (
        <>
          {["#ffab46", "#7cceff", "#67e093", "#fc7189"].map((c, i) => (
            <g key={c} transform={"rotate(" + i * 90 + ")"}>
              <path d="M4 -4 Q0 -44 39 -39 Q44 -3 4 -4Z" fill={c} stroke="#fff4ab" strokeWidth="2" />
              <path d="M8 -8 L25 -25" fill="none" stroke="#fffcf6" strokeWidth="4" strokeLinecap="round" />
            </g>
          ))}
          <circle r="8" fill="#fffadc" />
        </>
      )}
      {kind === "stars" && (
        <>
          <path
            d={goldStar}
            fill="url(#nc-gold)"
            stroke="#fff4a4"
            strokeWidth="2"
            transform="translate(-13 7) scale(1.32) rotate(-13)"
          />
          <path d={goldStar} fill="#fff49b" transform="translate(20 -25) scale(.65) rotate(12)" />
          <path d={goldStar} fill="#eeefff" transform="translate(31 16) scale(.52) rotate(14)" />
        </>
      )}
    </svg>
  );
}

export function SkyPaint() {
  return (
    <svg className="nc-paint" width="0" height="0" aria-hidden="true">
      <defs>
        <radialGradient id="nc-gold" cx="33%" cy="21%" r="80%">
          <stop stopColor="#fffec6" />
          <stop offset=".56" stopColor="#ffdf38" />
          <stop offset="1" stopColor="#ff830b" />
        </radialGradient>
        <linearGradient id="nc-silver" x2=".4" y2="1">
          <stop stopColor="white" />
          <stop offset=".5" stopColor="#c6f7ff" />
          <stop offset="1" stopColor="#7da2ff" />
        </linearGradient>
        <linearGradient id="nc-land" x2=".3" y2="1">
          <stop stopColor="#efff7e" />
          <stop offset="1" stopColor="#3ecf87" />
        </linearGradient>
        <radialGradient id="nc-ocean" cx=".4" cy=".2" r=".85">
          <stop stopColor="#5efbff" />
          <stop offset=".65" stopColor="#187cf3" />
          <stop offset="1" stopColor="#212797" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function Planet() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="45" fill="url(#nc-ocean)" stroke="#bdfaff" strokeWidth="2.8" />
      <path
        fill="url(#nc-land)"
        d="M-39 -20 Q-17 -50 12 -40 L4 -27 L-9 -22 L-4 -11 L-16 -5 L-16 3 L-30 -7 Z M-15 2 L-6 -2 L14 7 L3 19 L-7 35 L-12 15 L-20 9Z M24 -32 Q39 -19 41 0 L33 -6 L31 14 L23 21 L16 3 L9 -6 L20 -11 L14 -18Z"
      />
      <path
        d="M-25 -24 Q-18 -32 -6 -33 M-35 -5 L-29 -4 M24 19 Q20 24 13 26"
        stroke="#edfdff"
        strokeLinecap="round"
        strokeWidth="5"
        fill="none"
        opacity=".73"
      />
    </svg>
  );
}

export function Dial({ angle }: { angle: number }) {
  return (
    <svg viewBox="-50 -50 100 100" className="nc-dial" aria-hidden="true">
      <circle r="40" fill="#2116548c" stroke="#bd7b31" strokeWidth="1.6" />
      <circle r="40" fill="none" stroke="#ffed9a" strokeWidth=".75" />
      <circle r="34" fill="none" stroke="#ffc551" strokeWidth=".42" />
      {Array.from({ length: 60 }, (_, i) => (
        <path
          d={i % 5 === 0 ? "M0 -39V-35" : "M0 -39V-37.5"}
          key={i}
          transform={`rotate(${6 * i})`}
          stroke="#ffdd97"
          strokeWidth={i % 5 === 0 ? ".85" : ".45"}
        />
      ))}
      {rays.map((a) => (
        <path
          key={a}
          d="M-1 -13 L0 -28 L1 -13Z"
          transform={`rotate(${a + 15})`}
          opacity=".6"
          fill="#f3c678"
        />
      ))}
      <g className="nc-hand" style={{ transform: `rotate(${angle}deg)` }}>
        <path
          d="M0 17 L-2.2 9 L-1 6 L-1 -14 L-3.5 -13 L0 -22 L3.5 -13 L1 -14 L1 6 L2.2 9Z"
          fill="url(#nc-gold)"
          stroke="#fffeb4"
          strokeWidth=".6"
        />
      </g>
      <circle r="7.4" fill="#6e4035" stroke="#ffdc74" strokeWidth=".8" />
      <circle r="5.6" fill="#21dfec" stroke="#27819f" strokeWidth=".8" />
      <path d="M-3 -2Q-2 -4 0 -4" fill="none" stroke="#fff" strokeLinecap="round" />
    </svg>
  );
}
