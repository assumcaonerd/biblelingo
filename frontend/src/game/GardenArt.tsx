// Original vector pieces for the garden, the harvest basket and the movable tokens.
function Apple({ x = 0, y = 0, size = 1 }: { x?: number; y?: number; size?: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + size + ")"}>
      <path d="M-2 0 Q-2 -24 9 -33" stroke="#66371a" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M1 -19Q-6 -39 -28 -31Q-20 -11 1 -19" fill="#78bd29" stroke="#37712f" strokeWidth="2" />
      <path
        d="M0 -12C-34 -29 -43 5 -24 30Q-16 43 0 37Q21 44 28 19C46 -16 16 -26 0 -12"
        fill="#ba202e"
        stroke="#76231b"
        strokeWidth="3"
      />
      <path d="M0 -10C-30 -24 -38 8 -18 26C-11 34 6 32 15 24C32 5 26 -18 12 -14Z" fill="#ff4936" />
      <path d="M-10 -7Q-22 -7 -23 4" stroke="#ffc396" strokeWidth="6" strokeLinecap="round" fill="none" />
    </g>
  );
}
function Grass() {
  return (
    <g stroke="#24652a" strokeLinejoin="round" strokeWidth="2.8">
      <path
        d="M16 74Q15 46 5 33Q28 40 32 58Q30 22 42 9Q51 21 50 54Q57 31 79 27Q65 50 67 74Z"
        fill="#50af3d"
      />
      <path
        d="M21 74Q23 55 14 48Q32 51 35 67Q35 50 43 39Q49 45 48 68Q54 50 71 48Q61 62 62 74Z"
        fill="#adcf2e"
      />
    </g>
  );
}
function Crown() {
  return (
    <g>
      <path
        d="M-9 12L-12 -21L-34 -40L-24 -43L-5 -32L-4 -67H6V-30L30 -46L33 -37L12 -19L10 12Z"
        fill="#aa5927"
        stroke="#6c3d1d"
        strokeWidth="4"
      />
      <path d="M-3 8L-6 -23L-26 -39L-1 -27L1 -61L4 7Z" fill="#f0aa49" />
      <path
        d="M0 -47C-15 -29 -55 -37 -55 -62Q-59 -80 -40 -87Q-39 -103 -25 -103C-10 -130 23 -119 27 -102Q45 -102 44 -85C71 -80 60 -52 49 -47Q31 -29 0 -47Z"
        fill="#217835"
        stroke="#125c34"
        strokeWidth="4"
      />
      <path
        d="M-44 -85Q-37 -103 -22 -102C-8 -124 20 -110 23 -100Q43 -103 39 -85C65 -76 42 -46 20 -60Q5 -43 -15 -59C-47 -44 -64 -79 -44 -85Z"
        fill="#62bc30"
      />
      <path
        d="M-35 -85Q-35 -96 -19 -96Q0 -121 17 -98Q35 -99 32 -88Q15 -93 9 -81C-15 -94 -15 -78 -35 -85"
        fill="#b9e842"
      />
      <Apple x={-30} y={-70} size={0.26} />
      <Apple x={8} y={-95} size={0.21} />
      <Apple x={30} y={-72} size={0.29} />
      <Apple x={-2} y={-54} size={0.23} />
    </g>
  );
}
export function Token({ word }: { word: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 84 84">
      {word === "trees" ? (
        <g transform="translate(42 72) scale(.56)">
          <Crown />
        </g>
      ) : word === "grass" ? (
        <Grass />
      ) : word === "seeds" ? (
        <g stroke="#703710" strokeWidth="3.2">
          {[
            [-15, 7, -21],
            [16, 4, 30],
            [0, 25, 62],
          ].map(([x, y, turn]) => (
            <g key={x} transform={"translate(" + (42 + x) + " " + (34 + y) + ") rotate(" + turn + ")"}>
              <path d="M0 -27C-37 9 -8 27 8 16Q24 7 0 -27" fill="#ffc343" />
              <path
                d="M-4 -11Q-13 0 -8 7"
                fill="none"
                stroke="#fff59d"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
      ) : (
        <Apple x={42} y={40} />
      )}
    </svg>
  );
}
export function Plant({ count }: { count: number }) {
  return (
    <svg aria-hidden="true" className="ga-plant" viewBox="0 0 280 184">
      <ellipse cx="140" cy="165" rx="124" ry="15" fill="#102f27" opacity=".38" />
      <path
        d="M16 138L35 164Q52 176 85 174Q140 190 200 175Q245 177 264 138"
        fill="#774123"
        stroke="#4a2917"
        strokeWidth="4"
      />
      <ellipse cx="140" cy="138" rx="124" ry="33" fill="#c17b35" stroke="#632f16" strokeWidth="4" />
      <ellipse cx="140" cy="135" rx="116" ry="28" fill="#915024" stroke="#efaa4c" strokeWidth="4" />
      {Array.from({ length: 24 }, (_, n) => (
        <ellipse
          key={n}
          cx={140 + Math.sin(n * 6.7) * 100}
          cy={135 + Math.cos(n * 11) * 13}
          rx={2 + (n % 4)}
          ry="2.5"
          fill={n % 2 ? "#e29b4d" : "#693315"}
        />
      ))}
      {count === 0 ? (
        <ellipse
          cx="140"
          cy="134"
          rx="42"
          ry="11"
          fill="#51290e"
          stroke="#ffce5a"
          strokeWidth="3"
          strokeDasharray="5 5"
        />
      ) : (
        <g className="ga-grow" key={count}>
          {count >= 2 &&
            [32, 66, 108, 146, 184].map((x, i) => (
              <g key={x} transform={"translate(" + x + " " + (102 + (i % 2) * 9) + ") scale(.7)"}>
                <Grass />
              </g>
            ))}
          {count === 3 ? (
            <g transform="translate(141 132)">
              <Crown />
            </g>
          ) : (
            <g stroke="#205920" strokeWidth="4">
              <path d="M141 138Q134 113 140 90" strokeWidth="8" fill="none" />
              <path d="M137 110Q91 113 90 78Q137 74 137 110" fill="#91d334" />
              <path d="M140 94Q140 56 185 55Q186 93 140 94" fill="#a8e436" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
}
export function Basket({ count }: { count: number }) {
  return (
    <svg aria-hidden="true" className="ga-plant" viewBox="0 0 280 184">
      <ellipse cx="140" cy="168" rx="100" ry="13" fill="#102f27" opacity=".38" />
      <path d="M52 92Q60 -22 140 12Q210 20 228 94" stroke="#813d1a" strokeWidth="19" fill="none" />
      <path d="M52 92Q60 -22 140 12Q210 20 228 94" stroke="#ffb547" strokeWidth="11" fill="none" />
      <ellipse cx="140" cy="86" rx="106" ry="22" fill="#693016" stroke="#7e3e13" strokeWidth="6" />
      {[
        [96, 71],
        [179, 72],
        [139, 52],
      ]
        .slice(0, count)
        .map(([x, y]) => (
          <g key={x} transform={"translate(" + x + " " + y + ")"}>
            <g className="ga-fall">
              <Apple />
            </g>
          </g>
        ))}
      <path
        d="M36 84Q140 120 244 84L220 152Q140 190 60 152Z"
        fill="#cb7228"
        stroke="#753b18"
        strokeWidth="6"
      />
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={"M" + (35 + i * 8) + " " + (84 + i * 18) + "q" + (105 - 8 * i) + " 37 " + (210 - 16 * i) + " 0"}
          fill="none"
          stroke="#ffb139"
          strokeWidth={i === 0 ? 16 : 8}
          strokeLinecap="round"
        />
      ))}
      <path d="M80 104L94 162M199 104L185 162" stroke="#8c4819" strokeWidth="9" />
      <path
        d="M140 101L148 117L167 119L153 133L156 153L140 144L123 153L127 133L112 119L132 117Z"
        fill="#fff08b"
        stroke="#ad5212"
        strokeWidth="4"
      />
    </svg>
  );
}
