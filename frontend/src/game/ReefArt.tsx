import { useId } from "react";

const sprite = {
  "aria-hidden": true,
  viewBox: "0 0 120 100",
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;

function Shade({ id, colors }: { id: string; colors: [string, string, string] }) {
  return (
    <linearGradient id={id} x2="0" y2="1">
      <stop stopColor={colors[0]} />
      <stop offset=".55" stopColor={colors[1]} />
      <stop offset="1" stopColor={colors[2]} />
    </linearGradient>
  );
}

function Eye({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="6" ry="7.5" fill="#17234f" />
      <path d="M-3 3Q0 6 4 2Q1 9-3 3" fill="#5796e6" />
      <circle cx="1.8" cy="-3" r="2.5" fill="white" />
    </g>
  );
}

function Glint({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10"
      fill="#fffde3"
    />
  );
}

export function Parrot() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "red"} colors={["#ff9163", "#ff3942", "#bd175b"]} />
        <Shade id={id + "blue"} colors={["#7ffaff", "#18b8f7", "#3b5cdf"]} />
        <Shade id={id + "gold"} colors={["#ffff98", "#ffce28", "#ff8114"]} />
      </defs>
      <g stroke="#38265a" strokeWidth="3.1">
        <path d="M61 46Q63 22 79 7Q83 16 81 21L90 13Q93 23 89 31L76 48Z" fill={`url(#${id}blue)`} />
        <path d="M56 64Q40 95 9 95L29 76 4 77Q19 61 51 57Z" fill={`url(#${id}blue)`} />
        <path d="M53 65Q34 85 6 87L44 60Z" fill={`url(#${id}red)`} />
        <path
          d="M33 63Q49 44 67 41Q67 34 61 28Q66 26 73 30C88 17 108 29 106 49Q100 83 62 80Q43 79 33 63Z"
          fill={`url(#${id}red)`}
        />
      </g>
      <path d="M55 68Q81 73 99 58Q85 85 55 68" fill="#ff9156" />
      <path d="M72 50C72 31 100 27 102 47Q97 63 84 62Q72 61 72 50" fill="#fff6d9" />
      <path d="M77 55l6 1m-5-5 3 1" stroke="#ff9661" strokeWidth="2" />
      <Eye x={89} y={45} />
      <path d="M101 45L113 56Q111 65 100 66L96 60Z" fill="#302451" />
      <path
        d="M103 39Q122 42 116 63Q111 54 97 55Q96 45 103 39Z"
        fill={`url(#${id}gold)`}
        stroke="#422343"
        strokeWidth="3"
      />
      <path d="M106 44l5 3M77 32q6-4 12-3" stroke="#fff3c2" strokeWidth="3.1" />
      <path
        d="M66 58C55 72 29 59 19 47L29 46Q11 38 9 27L21 30Q6 18 5 5Q31 14 49 23Q75 36 66 58Z"
        fill={`url(#${id}blue)`}
        stroke="#30275d"
        strokeWidth="3.2"
      />
      <path d="M22 22L43 35M27 39L44 45M37 51L48 53" stroke="#2354bc" strokeWidth="3.3" />
      <path
        d="M61 59Q41 63 31 45L40 45Q29 38 28 31L38 34Q31 26 29 16Q73 29 66 56Z"
        fill={`url(#${id}gold)`}
      />
      <path d="M64 58Q49 58 44 46L51 46Q39 34 40 21Q71 32 68 52Z" fill={`url(#${id}red)`} />
      <path d="M14 13L28 20M48 30Q59 35 62 42" stroke="#fff2ba" strokeWidth="3" />
    </svg>
  );
}

export function Whale() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "body"} colors={["#83edff", "#2b9dff", "#4858d8"]} />
        <Shade id={id + "foam"} colors={["#f0ffff", "#87f5ff", "#22cbf0"]} />
      </defs>
      <path
        d="M77 34Q74 17 58 16C45 16 54 3 63 8Q74 11 78 23Q78 9 73 7Q70 1 79 2Q86 3 82 21Q96 1 104 13C110 22 100 22 97 19Q88 16 82 34Z"
        stroke="#087cad"
        strokeWidth="2"
        fill={`url(#${id}foam)`}
      />
      <g fill="#93faff" stroke="#1d9ecd" strokeWidth="1.5">
        <circle cx="48" cy="24" r="3.6" />
        <circle cx="105" cy="27" r="2.5" />
      </g>
      <path d="M58 10Q62 9 66 13M94 13Q98 11 101 15" stroke="white" strokeWidth="2.6" fill="none" />
      <path
        d="M23 58Q9 58 4 41Q17 37 24 46Q24 33 39 30Q43 45 31 52Q35 61 46 59C47 22 106 16 115 56C124 99 41 102 23 58Z"
        fill={`url(#${id}body)`}
        stroke="#182f6c"
        strokeWidth="3.3"
      />
      <path d="M30 66Q53 84 89 71Q106 74 114 63C114 95 47 96 30 66Z" fill="#ddfbff" />
      <path d="M75 80L79 86M84 78L89 84M95 77L98 81" stroke="#8dcce8" strokeWidth="2.6" />
      <path d="M56 45Q65 33 80 35M88 36L90 37M10 44L16 45" stroke="#acf9ff" strokeWidth="4" fill="none" />
      <path d="M91 66Q99 77 113 63" stroke="#192656" strokeWidth="3.1" fill="none" />
      <ellipse cx="77" cy="67" rx="6" ry="3.3" fill="#ff9fb7" />
      <Eye x={84} y={56} />
      <path d="M61 67Q57 74 45 84Q63 98 77 74" fill={`url(#${id}body)`} stroke="#182f6c" strokeWidth="3" />
      <path d="M52 84L60 79" stroke="#7ae8ff" strokeWidth="3.1" />
    </svg>
  );
}

export function Fish() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "fin"} colors={["#ffdc43", "#ff8238", "#eb3856"]} />
        <Shade id={id + "body"} colors={["#fff282", "#ff9620", "#f34921"]} />
        <Shade id={id + "band"} colors={["#fffbe2", "#fffcef", "#74dcec"]} />
      </defs>
      <g fill={`url(#${id}fin)`} stroke="#352350" strokeWidth="3.4">
        <path d="M38 53Q23 28 7 32Q0 54 8 75Q23 77 38 53ZM43 35Q48 7 75 10L72 27M47 72Q53 92 77 91L73 74" />
        <path d="M34 52C45 13 102 13 114 48Q118 54 112 56C114 77 64 98 34 57Z" fill={`url(#${id}body)`} />
      </g>
      <path
        d="M45 35Q36 55 46 69L53 74Q46 49 60 27ZM77 24Q62 47 76 80L88 78Q73 52 90 27Z"
        stroke="#452852"
        strokeWidth="2.7"
        fill={`url(#${id}band)`}
      />
      <path d="M17 44l9 7M16 61l10-5M52 23l5-5M62 20l3-4" stroke="#ffe661" strokeWidth="3.2" />
      <path
        d="M63 50Q58 47 47 52Q49 67 65 66Q73 62 68 55"
        fill={`url(#${id}fin)`}
        stroke="#53234c"
        strokeWidth="2.7"
      />
      <path d="M53 55L60 57M65 32L69 31M89 33L93 35" stroke="#fff9aa" strokeWidth="3.7" />
      <path d="M101 59Q105 64 112 56" fill="none" stroke="#53234c" strokeWidth="3.1" />
      <ellipse cx="93" cy="60" rx="5.7" ry="3.2" fill="#ff6570" />
      <Eye x={96} y={48} />
    </svg>
  );
}

export function Islet() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "sand"} colors={["#fffaa6", "#ffcc4f", "#f5812e"]} />
        <Shade id={id + "leaf"} colors={["#c5f841", "#55d534", "#04a66c"]} />
      </defs>
      <ellipse cx="60" cy="83" rx="58" ry="14" fill="#16deeb" />
      <ellipse cx="60" cy="81" rx="51" ry="11" fill="#f0ffff" />
      <path
        d="M11 80Q25 62 60 64Q91 61 109 80Q63 97 11 80Z"
        fill={`url(#${id}sand)`}
        stroke="#8b4634"
        strokeWidth="3"
      />
      <path
        d="M39 68Q14 53 35 56Q25 36 47 56Q62 44 54 66ZM71 68Q75 48 84 55L84 61Q98 56 98 61Q98 67 87 70Z"
        fill={`url(#${id}leaf)`}
        stroke="#135052"
        strokeWidth="3"
      />
      <path
        d="M52 70Q61 44 42 29L52 24Q75 38 73 69Q62 74 52 70Z"
        fill="#d57630"
        stroke="#653036"
        strokeWidth="3.2"
      />
      <path d="M65 67Q67 46 53 32L48 35Q60 46 58 69" fill="#ffb23e" />
      <path d="M54 45L61 42M57 55L67 52M56 64L63 62" stroke="#853f2d" strokeWidth="3" />
      <g stroke="#135052" strokeWidth="3" fill={`url(#${id}leaf)`}>
        <path d="M49 31Q43 12 23 5Q46-1 54 19Q72-1 93 12Q75 12 63 29Z" />
        <path d="M49 30Q28 22 6 37Q10 18 25 16L30 20 29 15Q45 13 49 30Z" />
        <path d="M46 29Q20 23 23 52Q39 40 53 35Z" />
        <path d="M50 29Q83 5 105 35L85 33 79 27 80 33Q64 34 50 29Z" />
        <path d="M53 29Q80 23 85 48Q67 45 53 29Z" />
      </g>
      <g fill="#b95826" stroke="#663032" strokeWidth="2.6">
        <circle cx="55" cy="30" r="6.5" />
        <circle cx="43" cy="34" r="7.5" />
      </g>
      <path d="M39 33l2-2M53 28h1" stroke="#ffb445" strokeWidth="3" />
      <path d="M28 76H42M80 75H88M14 92H28M81 93H92" stroke="#fff9c2" strokeWidth="3.6" />
      <Glint x={107} y={69} size={0.78} />
    </svg>
  );
}

export function Boat() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "hull"} colors={["#ffd13d", "#ec7126", "#b93336"]} />
        <Shade id={id + "sail"} colors={["#fffef6", "#fff7d3", "#ffca81"]} />
      </defs>
      <path
        d="M53 7Q44 3 38 7Q30 11 21 8L28 15 22 23Q31 25 40 20Q45 17 53 20Z"
        fill="#ff3e56"
        stroke="#512346"
        strokeWidth="3"
      />
      <path d="M53 7V71" stroke="#532440" strokeWidth="8" />
      <path d="M53 7V71" stroke="#e78e36" strokeWidth="3" />
      <circle cx="53" cy="7" r="5.3" fill="#ffc72c" stroke="#603039" strokeWidth="2.7" />
      <g fill={`url(#${id}sail)`} stroke="#372550" strokeWidth="3.2">
        <path d="M46 23Q41 43 46 60L10 54Q27 44 46 23Z" />
        <path d="M61 11Q88 20 104 55L61 60Q74 37 61 11Z" />
      </g>
      <path
        d="M66 21Q82 27 91 38L69 41Q69 36 68 31L79 31Q73 26 66 24ZM24 47L42 39 42 49 16 53Z"
        fill="#f93844"
      />
      <path d="M72 22Q84 31 90 42" fill="none" stroke="#fff7de" strokeWidth="3.4" opacity=".65" />
      <path
        d="M11 62Q69 70 110 60Q102 82 86 87Q55 91 30 86Q17 80 11 62Z"
        fill={`url(#${id}hull)`}
        stroke="#382349"
        strokeWidth="3.6"
      />
      <path d="M17 69Q60 78 104 67" fill="none" stroke="#783035" strokeWidth="3" />
      <g fill="#392351" stroke="#ffda68" strokeWidth="2">
        <circle cx="37" cy="77" r="4" />
        <circle cx="57" cy="78" r="4" />
        <circle cx="77" cy="77" r="4" />
      </g>
      <path
        d="M3 85Q14 72 27 82Q38 91 49 85Q59 80 71 84C100 94 91 71 117 72Q103 89 89 92Q81 94 67 92Q59 90 49 94Q32 99 22 91Q14 84 3 85Z"
        fill="#3aecff"
        stroke="#12649a"
        strokeWidth="2.8"
      />
      <path
        d="M8 81Q16 75 26 82Q37 90 48 85Q60 80 71 84C100 94 91 71 115 72"
        fill="none"
        stroke="#faffff"
        strokeWidth="4"
      />
    </svg>
  );
}

export function Shell() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "fan"} colors={["#ffede0", "#ff88b0", "#ae43af"]} />
        <Shade id={id + "lip"} colors={["#fff0d0", "#ff80a3", "#ca3484"]} />
        <radialGradient id={id + "pearl"} cx=".38" cy=".3" r=".68">
          <stop stopColor="#ffffed" />
          <stop offset=".58" stopColor="#b7fbff" />
          <stop offset=".85" stopColor="#93a6ff" />
          <stop offset="1" stopColor="#dbb9ff" />
        </radialGradient>
      </defs>
      <path
        d="M33 73Q2 58 14 40Q11 23 28 23Q30 9 47 13Q60 -1 73 13Q90 9 92 23Q109 23 106 40Q118 58 87 73Z"
        fill={`url(#${id}fan)`}
        stroke="#632462"
        strokeWidth="3.5"
      />
      <path
        d="M38 67Q14 49 17 42Q30 40 48 65Q21 30 31 27Q40 22 55 63Q39 17 49 16Q56 13 60 58Q64 13 71 16Q81 17 65 63Q80 22 89 27Q99 30 72 65Q90 40 103 42Q106 49 82 67Z"
        fill="#ae3196"
        opacity=".57"
      />
      <path
        d="M8 65Q8 53 60 53Q112 53 112 65Q109 79 95 80Q90 92 75 88Q60 100 45 88Q30 92 25 80Q11 79 8 65Z"
        fill={`url(#${id}lip)`}
        stroke="#632462"
        strokeWidth="3.5"
      />
      <path d="M26 77L21 68M45 84L41 73M75 84L79 73M94 77L99 68" stroke="#df4381" strokeWidth="4.5" />
      <ellipse cx="60" cy="64" rx="46" ry="11" fill="#77226e" stroke="#fff3c5" strokeWidth="3.6" />
      <circle cx="60" cy="51" r="23" fill={`url(#${id}pearl)`} stroke="#663073" strokeWidth="3.2" />
      <ellipse cx="51" cy="41" rx="5" ry="4" fill="white" transform="rotate(-28 51 41)" />
      <path d="M61 67Q69 67 74 59" fill="none" stroke="#ffeaff" strokeWidth="3" />
      <Glint x={78} y={35} size={1.35} />
      <Glint x={30} y={55} size={0.7} />
      <Glint x={101} y={14} />
    </svg>
  );
}
