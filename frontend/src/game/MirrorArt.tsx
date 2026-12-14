import { useId } from "react";

const sprite = {
  "aria-hidden": true,
  viewBox: "0 0 120 120",
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;

function Shade({ id, colors }: { id: string; colors: [string, string, string] }) {
  return (
    <linearGradient id={id} x1=".25" y1="0" x2=".7" y2="1">
      <stop stopColor={colors[0]} />
      <stop offset=".55" stopColor={colors[1]} />
      <stop offset="1" stopColor={colors[2]} />
    </linearGradient>
  );
}

function Glint({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0-13Q1-2 10 0Q1 2 0 13Q-1 2-10 0Q-1-2 0-13Z"
      fill="#fffde4"
    />
  );
}

function Eye({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-8 1C-7-6 6-7 7 0Q5 6-2 5Q-7 5-8 1Z" fill="#fff5df" />
      <ellipse cx="1.5" rx="4.7" ry="5.2" fill="#211635" />
      <path d="M-1 2Q1 4 5 1Q2 7-1 2" fill="#bb6537" />
      <path d="M-9-1Q-8 0-6-3Q1-9 7-2L8 1Q3-6-6 0Q-8 1-9-1Z" fill="#301633" />
      <circle cx="3" cy="-2.5" r="1.8" fill="white" />
    </g>
  );
}

export function Man() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "skin"} colors={["#ffbf75", "#d77b42", "#a0412b"]} />
        <Shade id={id + "hair"} colors={["#63373a", "#372336", "#1f1833"]} />
        <Shade id={id + "cloth"} colors={["#7dfae9", "#12b6b9", "#114a87"]} />
      </defs>
      <path
        d="M7 105Q11 83 44 78L71 77Q103 81 110 107Q98 117 61 117Q22 117 7 105Z"
        fill={`url(#${id}cloth)`}
        stroke="#142643"
        strokeWidth="3.2"
      />
      <path d="M10 103Q14 89 29 85L44 80L44 89Q26 89 10 103M74 82L87 85L100 98L78 89" fill="#78ffde" />
      <path d="M18 109L29 98L26 111ZM43 114L45 101L56 115ZM79 114L92 96L91 112Z" fill="#106880" />
      <path d="M36 81L40 90L64 109L83 89L80 80L66 77Z" fill="#fff6c5" stroke="#145577" strokeWidth="2.6" />
      <path d="M42 63L42 84L64 99L76 85L75 60Z" fill="#a84b2e" stroke="#452033" strokeWidth="3" />
      <path d="M44 72Q51 84 71 88L64 96L44 83Z" fill="#eb8443" />
      <path d="M34 83L38 95L61 115M85 84L85 92L68 114" fill="none" stroke="#ffd350" strokeWidth="2.8" />
      <path
        d="M32 49C15 40 18 21 30 19Q30 11 42 13Q53-1 67 8Q80 2 88 13Q104 12 100 28Q103 40 94 47L67 60Z"
        fill={`url(#${id}hair)`}
        stroke="#23162f"
        strokeWidth="3.2"
      />
      <path
        d="M35 37Q31 17 57 17L84 18Q98 27 93 45L94 56Q92 81 69 81Q51 81 36 62C21 64 18 41 31 41L36 43Z"
        fill={`url(#${id}skin)`}
        stroke="#301832"
        strokeWidth="3.1"
      />
      <path d="M34 51L46 47L55 23L52 18L33 30Z" fill="#a7482e" />
      <path
        d="M39 53Q38 35 30 42L25 36C20 31 23 19 32 21Q30 11 44 14Q52 4 68 10Q76 5 86 14Q98 11 97 20Q98 30 83 28L80 22Q74 33 57 27L60 24Q54 29 44 29Q48 37 42 42L42 53Z"
        fill={`url(#${id}hair)`}
      />
      <path
        d="M33 19Q36 16 42 17Q39 17 34 24Q30 27 27 25ZM44 16Q48 8 61 10Q51 13 49 18ZM69 12Q76 6 82 14L75 12Z"
        fill="#a16046"
      />
      <path
        d="M41 47Q45 57 54 59Q68 55 79 56Q90 57 94 51C98 71 84 87 67 87Q38 81 38 55Z"
        fill={`url(#${id}hair)`}
        stroke="#2d1931"
        strokeWidth="2.4"
      />
      <path d="M46 63L59 74L56 76Q48 72 46 63M77 80L86 73Q85 80 77 80" fill="#60343a" />
      <path d="M29 50Q33 48 34 54M70 45L74 53L69 54" stroke="#87302a" fill="none" strokeWidth="2.8" />
      <path d="M47 38Q52 30 64 35L63 38Q55 35 47 38M75 35Q83 29 91 35L90 37L76 38Z" fill="#382033" />
      <Eye x={56} y={44} />
      <Eye x={83} y={43} scale={0.91} />
      <path d="M50 52L55 53M87 51L89 50" stroke="#ea7650" strokeWidth="4" />
      <path d="M59 61Q71 65 83 60Q73 81 59 61Z" fill="#8d263b" />
      <path d="M59 61Q71 65 83 60Q74 75 59 61Z" fill="#fff5d6" />
      <path d="M88 30L91 34M67 48L68 49" stroke="#ffcf84" strokeWidth="2.5" />
    </svg>
  );
}

export function Woman() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "skin"} colors={["#ffca83", "#e1824c", "#ad492f"]} />
        <Shade id={id + "hair"} colors={["#673542", "#322138", "#1e1937"]} />
        <Shade id={id + "cloth"} colors={["#ffb96f", "#ff624c", "#aa2361"]} />
      </defs>
      <path
        d="M29 18C44-1 84-2 93 30C103 50 91 64 108 79Q119 105 84 109L31 105Q1 93 18 73C28 58 10 38 29 18Z"
        fill={`url(#${id}hair)`}
        stroke="#261531"
        strokeWidth="3.2"
      />
      <path
        d="M19 107Q24 85 51 79L75 79Q98 83 106 106Q94 117 62 117Q32 117 19 107Z"
        fill={`url(#${id}cloth)`}
        stroke="#472038"
        strokeWidth="3.2"
      />
      <path
        d="M24 105Q28 91 42 86L39 93ZM74 88L94 105L77 96L63 114L54 115ZM38 102L44 114L36 112Z"
        fill="#ff9980"
      />
      <path d="M49 63L46 82Q53 106 79 83L74 60Z" fill="#d87041" stroke="#54223b" strokeWidth="3" />
      <path d="M47 82Q54 85 74 73L74 61L50 60Z" fill="#9f402c" />
      <path d="M41 84Q51 117 85 83L80 80Q54 103 46 81Z" fill="#fffad5" stroke="#a93848" strokeWidth="2.1" />
      <path d="M39 91Q51 121 86 88" stroke="#ffd744" strokeWidth="2.8" fill="none" />
      <path
        d="M26 45Q24 23 54 18Q81 18 85 40L81 44C94 38 92 62 78 60Q68 77 51 78C38 76 23 65 26 45Z"
        fill={`url(#${id}skin)`}
        stroke="#351a36"
        strokeWidth="3"
      />
      <path d="M79 56Q76 39 60 25Q41 42 26 42L28 27L69 14L83 39Z" fill="#b8553b" />
      <path d="M86 49Q84 47 82 53M48 46L44 54L49 55" stroke="#9e382b" strokeWidth="2.6" fill="none" />
      <path d="M29 37Q37 30 43 36L42 38Q36 34 29 37M55 36Q64 29 73 37Q66 34 56 39Z" fill="#392134" />
      <g transform="translate(99 0) scale(-1 1)">
        <Eye x={63} y={44} scale={0.91} />
        <Eye x={36} y={44} />
      </g>
      <path d="M31 53l4 1M65 54l5-1" stroke="#f97a63" strokeWidth="5" />
      <path d="M41 61Q52 65 63 59Q54 79 41 61" fill="#952438" />
      <path d="M44 62Q52 64 61 60Q55 68 44 62Z" fill="#fff5d7" />
      <path d="M29 62L39 71M46 48L45 50" stroke="#ffbf7c" strokeWidth="2.4" />
      <path
        d="M22 46Q19 33 27 22Q43 0 70 10Q91 15 98 47C89 64 109 71 103 88Q101 105 77 110Q87 101 79 90C71 79 84 69 79 60C94 59 93 37 80 45Q76 30 60 22Q46 34 32 33L41 28Q33 31 22 46Z"
        fill={`url(#${id}hair)`}
      />
      <path
        d="M85 62Q78 70 84 79Q92 92 85 100M93 49Q89 65 100 77"
        fill="none"
        stroke="#673343"
        strokeWidth="3.3"
      />
      <path d="M28 26Q42 1 69 11Q48 8 36 23ZM65 17Q86 18 89 36L82 26Z" fill="#a3614d" />
      <path d="M33 20Q50 4 72 14Q86 20 90 38" fill="none" stroke="#ffcf53" strokeWidth="3.2" />
      <path d="M31 21Q46 8 64 12M78 18L82 22" stroke="#fff49d" strokeWidth="1.8" fill="none" />
    </svg>
  );
}

function Fruit({ x, y, shade }: { x: number; y: number; shade: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-5Q1-13 9-11Q7-5 0-5" fill="#bffc43" stroke="#196942" strokeWidth="1.8" />
      <circle r="8.1" fill={`url(#${shade})`} stroke="#703234" strokeWidth="2" />
      <path d="M-4-1Q-4-4-1-4" stroke="#fffcb1" strokeWidth="3" fill="none" />
    </g>
  );
}

export function FruitTree() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "bark"} colors={["#ffda69", "#ba5b2b", "#6e3040"]} />
        <Shade id={id + "leaves"} colors={["#e1ff4d", "#60d937", "#049967"]} />
        <Shade id={id + "fruit"} colors={["#fff14d", "#ff5326", "#c91959"]} />
      </defs>
      <path
        d="M26 107Q59 93 95 107Q100 116 60 116Q18 116 26 107Z"
        fill="#31935a"
        stroke="#174946"
        strokeWidth="3"
      />
      <path
        d="M27 71Q4 67 9 43Q10 29 25 26Q30 8 48 12Q65-1 79 16Q98 12 100 30Q117 39 111 58Q107 75 90 73Q86 81 71 78Q50 90 38 74Z"
        fill="#04755a"
        stroke="#124248"
        strokeWidth="3.5"
      />
      <path
        d="M34 109Q51 98 50 84L24 58L34 55L55 72L53 43H65L65 69L88 47L95 55L70 83Q68 102 85 109L67 106L58 112L52 106Z"
        fill={`url(#${id}bark)`}
        stroke="#602b32"
        strokeWidth="3"
      />
      <path
        d="M48 104Q65 81 42 68L56 76L58 61L63 79L80 62L65 83Q59 93 65 102L58 106L54 101Z"
        fill="#ffd05b"
      />
      <path
        d="M30 58Q11 57 10 43Q14 27 27 27Q31 9 50 14Q63-1 79 17Q99 15 99 33Q116 41 108 55Q102 63 90 61Q79 70 67 59Q55 72 39 59Z"
        fill={`url(#${id}leaves)`}
      />
      <path
        d="M18 40Q21 30 32 31Q31 17 47 17Q37 22 39 31Q31 36 18 40M48 21Q61 4 75 19Q62 15 55 23M79 23Q90 18 95 30L87 26Z"
        fill="#e9ff68"
      />
      <path
        d="M37 39Q37 29 49 30Q46 37 37 39M62 32Q68 23 76 29Q73 36 62 32M16 48Q27 48 27 55Q20 55 16 48M52 54Q56 42 65 48Q61 56 52 54M98 49Q108 43 106 40Q100 41 98 49"
        fill="#1c9f52"
      />
      <Fruit x={28} y={44} shade={id + "fruit"} />
      <Fruit x={46} y={50} shade={id + "fruit"} />
      <Fruit x={58} y={27} shade={id + "fruit"} />
      <Fruit x={76} y={47} shade={id + "fruit"} />
      <Fruit x={91} y={36} shade={id + "fruit"} />
      <path
        d="M26 109Q19 103 18 98Q25 96 31 101Q27 88 33 89Q42 93 37 103L46 98Q45 106 34 109ZM85 109Q78 101 81 95L89 101Q92 87 98 91L96 101Q107 95 106 101Q100 109 85 109Z"
        fill={`url(#${id}leaves)`}
        stroke="#175444"
        strokeWidth="2.7"
      />
      <Glint x={17} y={27} size={0.8} />
      <Glint x={109} y={28} size={0.7} />
    </svg>
  );
}

function Shoot({ x, y, shade }: { x: number; y: number; shade: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="1" rx="9" ry="3.5" fill="#6a3632" />
      <path d="M0 0V-18" stroke="#135044" strokeWidth="6" />
      <path d="M0 0V-17" stroke="#70dd43" strokeWidth="2.7" />
      <path
        d="M0-13Q-16-11-19-27Q-2-29 0-13Q1-32 20-32Q19-15 0-13Z"
        fill={`url(#${shade})`}
        stroke="#124e46"
        strokeWidth="2.8"
      />
      <path d="M-11-22L-3-15M12-26L2-15" stroke="#f1ff85" strokeWidth="2.6" />
    </g>
  );
}

export function Plot() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "soil"} colors={["#ffda71", "#db7835", "#8d3d30"]} />
        <Shade id={id + "shoot"} colors={["#e9ff66", "#80e434", "#0bb16c"]} />
      </defs>
      <path
        d="M5 67L60 40L115 67V84L64 114Q59 116 55 113L5 84Z"
        fill="#a95334"
        stroke="#55243a"
        strokeWidth="3.2"
      />
      <path d="M60 98L113 70V83L60 112Z" fill="#743246" />
      <path d="M9 78L18 83M24 86L30 89M41 98L52 104" stroke="#f79c49" strokeWidth="3.1" />
      <path
        d="M5 67Q4 59 15 57L55 34Q60 30 65 33L111 59Q120 65 111 70L65 97Q60 100 54 97L9 72Z"
        fill={`url(#${id}soil)`}
        stroke="#683233"
        strokeWidth="3"
      />
      <path d="M20 73L72 44M42 85L94 56" stroke="#823334" strokeWidth="8" />
      <path d="M22 76L74 47M44 88L96 59M9 65L58 37M60 93L111 64" stroke="#ffc554" strokeWidth="3.8" />
      <Shoot x={59} y={44} shade={id + "shoot"} />
      <Shoot x={31} y={65} shade={id + "shoot"} />
      <Shoot x={88} y={65} shade={id + "shoot"} />
      <Shoot x={58} y={83} shade={id + "shoot"} />
      <Glint x={30} y={23} size={0.7} />
      <Glint x={98} y={20} size={0.94} />
    </svg>
  );
}

export function Gem() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "gold"} colors={["#fffed4", "#ffde18", "#ff7f08"]} />
        <Shade id={id + "fire"} colors={["#ffbd0a", "#ef5c0a", "#bc245b"]} />
      </defs>
      <path
        d="M55 8Q60 2 65 8L105 54Q110 60 105 66L65 112Q60 118 55 112L15 66Q10 60 15 54Z"
        fill={`url(#${id}fire)`}
        stroke="#662741"
        strokeWidth="4.5"
      />
      <path d="M60 7L105 60L60 113L15 60Z" fill={`url(#${id}gold)`} stroke="#ffca22" strokeWidth="3" />
      <path d="M60 7V27L34 60H15Z" fill="#ff9c00" />
      <path d="M60 7L86 60L60 27Z" fill="#fff57c" />
      <path d="M105 60H86L60 27L65 15Z" fill="#ffac04" />
      <path d="M105 60L60 113V93L86 60Z" fill={`url(#${id}fire)`} />
      <path d="M15 60L34 60L60 93L60 113Z" fill="#ffbb00" />
      <path d="M15 60L60 93L34 60Z" fill="#ff6d0b" />
      <path d="M60 27L86 60L60 93L34 60Z" fill={`url(#${id}gold)`} stroke="#ffbc12" strokeWidth="2.4" />
      <path d="M60 27L86 60L60 93L34 60Z" fill="none" stroke="#fff898" strokeWidth="3" />
      <path d="M42 65L65 36L73 46L49 74ZM53 78L77 48L79 52L56 81Z" fill="#fffed0" opacity=".86" />
      <path d="M17 58L60 8L91 44" fill="none" stroke="#fffac5" strokeWidth="3.6" />
      <path d="M22 66L56 106M83 84L101 63" stroke="#ffe551" strokeWidth="2.7" />
      <Glint x={41} y={32} size={1.45} />
      <Glint x={84} y={67} size={0.96} />
      <Glint x={102} y={24} size={0.8} />
      <Glint x={16} y={94} size={0.76} />
    </svg>
  );
}
