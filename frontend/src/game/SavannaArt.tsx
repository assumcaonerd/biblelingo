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

function Eye({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse rx="5.2" ry="6.7" fill="#1a1b42" />
      <path d="M-3 2Q1 5 4 1Q2 9-3 2" fill="#6172cd" />
      <circle cx="1.5" cy="-2.8" r="2.2" fill="#fff" />
    </g>
  );
}

export function Calf() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "coat"} colors={["#ffbf5f", "#ca6733", "#9e3f2a"]} />
        <Shade id={id + "muzzle"} colors={["#ffd6aa", "#ffad8c", "#f57a74"]} />
      </defs>
      <g stroke="#48223a" strokeWidth="3.4">
        <path d="M28 44Q11 35 11 57" strokeWidth="5" fill="none" />
        <path d="M12 52Q16 59 4 65Q1 55 12 52Z" fill="#843124" />
        <path d="M29 63L36 84L45 83L41 64M60 64L60 83L51 84L50 67" fill="#9a4933" />
        <path
          d="M19 55C19 31 50 27 78 41L84 70Q76 83 73 89L61 87L60 75Q48 82 36 75L28 92L15 88L22 69Q18 63 19 55Z"
          fill={`url(#${id}coat)`}
        />
      </g>
      <path
        d="M25 44Q31 37 41 37Q60 51 40 58Q36 64 40 75Q33 71 34 75L27 89L18 86L24 70Q20 64 21 57Q38 56 25 44Z"
        fill="#fff6db"
      />
      <path d="M45 75Q57 67 66 70L73 76L70 87L63 86L61 73Q49 78 45 75" fill="#ffefcf" />
      <path
        d="M15 81L32 87L30 93Q20 96 12 89ZM60 82L77 85L75 92Q66 95 58 90ZM33 81L46 79L48 86Q43 89 35 88ZM49 80H61V87Q56 89 49 87Z"
        fill="#412339"
      />
      <g stroke="#48223a" strokeWidth="3.1">
        <path d="M62 30Q41 33 40 18Q56 11 65 21M97 24Q103 13 117 18Q115 33 101 34" fill={`url(#${id}coat)`} />
        <path d="M71 21Q56 20 57 6L69 13ZM93 23Q104 18 101 5L90 14Z" fill="#fff2bc" />
        <path
          d="M53 44Q51 24 67 17L64 10L76 12Q78 6 87 7L85 12C106 12 113 33 108 51Q103 71 81 71Q51 70 53 44Z"
          fill={`url(#${id}coat)`}
        />
      </g>
      <path d="M45 21Q55 18 58 25Q50 28 45 21M107 23L113 21Q111 26 108 26Z" fill="#ff988b" />
      <path d="M78 16Q87 12 92 19Q86 30 92 38Q99 47 96 56H72Q66 49 76 38Q83 32 78 16" fill="#fff5de" />
      <path d="M61 47Q68 42 73 47M98 47Q103 44 106 46" fill="none" stroke="#ff9075" strokeWidth="4" />
      <Eye x={69} y={37} />
      <Eye x={99} y={36} scale={0.94} />
      <path
        d="M63 58C63 41 99 39 109 50C118 62 104 73 88 73Q64 74 63 58Z"
        fill={`url(#${id}muzzle)`}
        stroke="#51223c"
        strokeWidth="3"
      />
      <path d="M78 55l2 2M101 53l-2 2M84 64Q91 69 98 62" fill="none" stroke="#72283d" strokeWidth="3.5" />
      <path d="M66 24L71 21M71 54L73 52" stroke="#ffe6b8" strokeWidth="3.2" />
    </svg>
  );
}

export function Sheep() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "fleece"} colors={["#fffdee", "#fffbea", "#c1b8ff"]} />
        <Shade id={id + "face"} colors={["#ad8f9c", "#835c73", "#473453"]} />
      </defs>
      <g stroke="#342148" strokeWidth="3.4">
        <path d="M24 55C3 60 3 35 19 40L25 43Z" fill="#fffaee" />
        <path d="M30 62L37 84L46 83L42 64M61 65L54 84H64L71 66" fill="#624262" />
        <path d="M25 64L17 88L28 91L40 67M59 67L73 90L84 83L73 61" fill={`url(#${id}face)`} />
        <path
          d="M17 60Q7 45 20 37Q19 22 35 23Q43 10 57 19Q73 14 81 28Q98 37 89 57Q94 72 79 75Q69 89 53 79Q40 87 32 77Q15 78 17 60Z"
          fill={`url(#${id}fleece)`}
        />
      </g>
      <path
        d="M16 82L32 87L30 94Q21 96 14 91ZM68 86L83 77L89 84Q84 92 73 94ZM34 80L47 79L48 86Q42 90 36 88ZM53 81H66V88Q57 90 51 87Z"
        fill="#32213f"
      />
      <path
        d="M26 52Q22 39 36 37M32 60Q36 69 43 63M45 28q6-6 10 0"
        fill="none"
        stroke="#e2d0ec"
        strokeWidth="4.5"
      />
      <g fill={`url(#${id}face)`} stroke="#342148" strokeWidth="3.2">
        <path d="M101 23Q117 29 116 46Q99 50 94 36Z" />
        <path d="M59 36C59 13 104 10 105 36L105 51C105 78 58 78 58 51Z" />
        <path d="M63 27Q42 30 44 51Q61 51 67 32" />
      </g>
      <path d="M50 45Q51 36 59 34Q57 42 50 45M108 34L113 41Q108 44 108 34" fill="#ff9bab" />
      <path
        d="M56 31Q46 20 59 15Q62 4 73 9Q85 1 92 10Q104 8 105 18Q116 27 103 34Q98 39 89 34Q80 43 71 35Q60 41 56 31Z"
        fill={`url(#${id}fleece)`}
        stroke="#342148"
        strokeWidth="3.2"
      />
      <path d="M68 23Q73 16 81 21M87 17Q94 17 95 23" stroke="#eddbef" strokeWidth="4" fill="none" />
      <ellipse cx="84" cy="57" rx="13" ry="9" fill="#e4bbaf" />
      <ellipse cx="67" cy="55" rx="5" ry="3" fill="#f38398" />
      <ellipse cx="100" cy="54" rx="4" ry="3" fill="#f38398" />
      <Eye x={72} y={46} scale={0.88} />
      <Eye x={96} y={45} scale={0.86} />
      <path d="M79 52Q84 49 89 52Q86 57 84 56Q82 57 79 52" fill="#332544" />
      <path d="M84 55V58M78 59Q80 62 84 58Q88 62 91 58" fill="none" stroke="#402442" strokeWidth="2.1" />
    </svg>
  );
}

export function Gecko() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "body"} colors={["#e6ff5a", "#79e639", "#1daf67"]} />
        <Shade id={id + "belly"} colors={["#ffffaa", "#ffe561", "#f9bd31"]} />
      </defs>
      <g stroke="#133746" strokeWidth="3.5">
        <path d="M46 58L59 79H73M83 65L99 79L111 77" strokeWidth="11" fill="none" />
        <path d="M46 58L59 79H73M83 65L99 79L111 77" stroke="#35b04f" strokeWidth="5" fill="none" />
        <path
          d="M92 56C89 79 30 88 12 65C-4 44 6 21 22 21C41 21 43 45 27 49C20 51 16 43 22 41C28 39 26 32 20 34C9 40 19 60 32 57Q52 41 72 51Z"
          fill={`url(#${id}body)`}
        />
      </g>
      <path d="M29 68Q59 72 81 57Q81 79 44 76Q36 75 29 68" fill={`url(#${id}belly)`} />
      <g fill="#14a061">
        <circle cx="43" cy="57" r="4" />
        <circle cx="19" cy="28" r="3" />
        <circle cx="11" cy="54" r="3.5" />
        <circle cx="54" cy="54" r="2.6" />
      </g>
      <g stroke="#133746" strokeWidth="3.1" fill={`url(#${id}body)`}>
        <path d="M36 61Q28 67 29 77L19 79Q12 79 16 85L21 86Q18 91 24 91L29 88Q30 94 35 91L43 83L42 75L49 68" />
        <path d="M68 64Q66 73 77 85L74 88Q72 96 80 93L85 91Q90 97 93 91L97 90Q102 88 98 83L88 79L83 65" />
        <path d="M56 51Q53 45 53 35Q51 13 69 12Q81 11 86 22Q95 9 106 18Q114 24 111 37Q122 42 115 55Q107 70 83 70Q63 70 56 51Z" />
      </g>
      <path d="M60 49Q80 60 114 46Q115 62 93 67Q68 70 60 49" fill={`url(#${id}belly)`} />
      <ellipse cx="71" cy="31" rx="13.5" ry="14.5" fill="#fffde5" />
      <ellipse cx="99" cy="31" rx="10.4" ry="12.2" fill="#fffde5" />
      <Eye x={75} y={32} scale={1.5} />
      <Eye x={102} y={32} scale={1.3} />
      <path d="M73 49Q86 65 109 49Q93 76 73 49Z" fill="#9c2646" stroke="#332139" strokeWidth="2.5" />
      <path d="M84 58Q92 64 99 56Q93 56 84 58" fill="#ff7786" />
      <path d="M89 45h.5M98 44h.5" stroke="#267447" strokeWidth="3" />
      <path d="M62 48L66 49M110 45L113 44" stroke="#ff845d" strokeWidth="5" />
      <path d="M31 69L36 65M22 25L27 27M78 74L84 82" stroke="#ddff85" strokeWidth="3.4" />
    </svg>
  );
}

export function Snail() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "skin"} colors={["#fff780", "#ffb22d", "#ff732c"]} />
        <Shade id={id + "shell"} colors={["#ff9062", "#f54245", "#bc244c"]} />
      </defs>
      <path
        d="M18 70C-4 34 27 4 57 19C83 31 79 68 60 76Z"
        fill={`url(#${id}shell)`}
        stroke="#5d223c"
        strokeWidth="3.5"
      />
      <path
        d="M30 72C2 58 17 19 46 27C73 34 64 71 40 65C22 61 27 36 42 39Q53 41 48 52L43 53"
        fill="none"
        stroke="#a11f39"
        strokeWidth="8"
      />
      <path
        d="M30 70C2 56 17 17 46 25C73 32 64 69 40 63C22 59 27 34 42 37Q53 39 48 50L43 51"
        fill="none"
        stroke="#ffc144"
        strokeWidth="6"
      />
      <path d="M20 37Q25 27 36 26M37 41L42 40" stroke="#fffaa3" strokeWidth="3.5" fill="none" />
      <path d="M82 50L75 26M97 48L103 22" stroke="#5d223c" strokeWidth="12" />
      <path d="M82 50L75 26M97 48L103 22" stroke="#ffa62c" strokeWidth="6" />
      <path
        d="M4 76Q11 72 26 73C43 72 65 81 67 57C68 38 95 35 108 46C118 54 112 67 100 70L93 71Q91 78 107 80Q116 85 106 90C87 99 15 94 4 76Z"
        fill={`url(#${id}skin)`}
        stroke="#5d223c"
        strokeWidth="3.5"
      />
      <path d="M15 80Q43 87 66 79Q76 76 78 66Q86 71 92 70Q86 79 106 85Q92 95 35 89Z" fill="#ffe98a" />
      <g fill="#ef6825">
        <circle cx="65" cy="70" r="3.5" />
        <circle cx="57" cy="77" r="2.4" />
        <circle cx="38" cy="79" r="3" />
      </g>
      <g fill="#fffbea" stroke="#5d223c" strokeWidth="3.2">
        <circle cx="74" cy="23" r="13.5" />
        <circle cx="104" cy="19" r="12" />
      </g>
      <Eye x={77} y={24} scale={1.4} />
      <Eye x={106} y={20} scale={1.25} />
      <path d="M82 53Q92 62 103 52Q96 76 82 53Z" stroke="#63223b" strokeWidth="2.8" fill="#ba3344" />
      <path d="M89 59Q94 57 98 59Q94 64 89 59" fill="#ff9081" />
      <path d="M75 55L77 56M107 54H108" stroke="#ff7858" strokeWidth="5" />
      <path d="M78 46L85 44" stroke="#fffcc0" strokeWidth="3.5" />
    </svg>
  );
}

export function Zebra() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "coat"} colors={["#fffef9", "#fff8e4", "#cdcffa"]} />
        <Shade id={id + "nose"} colors={["#a0a0cc", "#7874a6", "#5a4e7e"]} />
      </defs>
      <g stroke="#262342" strokeWidth="3.5">
        <path d="M26 46Q10 30 11 55" fill="none" strokeWidth="5" />
        <path d="M11 50Q16 60 5 70Q1 57 11 50Z" fill="#3f3a62" />
        <path d="M28 63L36 83L46 81L42 65M57 67L53 85L63 86L68 68" fill="#a9a9d9" />
        <path
          d="M22 67Q14 45 30 38Q38 33 53 35C57 16 67 13 81 20Q98 28 80 54Q78 66 77 71L89 77L81 88L62 77L60 71Q51 76 39 71L26 92L14 86Z"
          fill={`url(#${id}coat)`}
        />
      </g>
      <path
        d="M30 39Q26 55 34 69Q17 51 30 39ZM37 36Q36 53 44 61L44 35ZM50 35Q53 58 50 73L57 72Q61 53 56 35ZM22 68L33 76L30 81L19 74ZM62 75L70 79L76 71L70 66ZM16 80L32 87L27 95Q14 95 11 88ZM79 71L91 78L85 89L72 85ZM33 79L46 77L48 86Q44 88 35 87ZM52 80H65V88Q57 90 50 86Z"
        fill="#272242"
      />
      <path
        d="M55 47L43 40L50 36L42 28L52 27L49 17L60 20L60 10L75 16L76 28Z"
        fill="#413e68"
        stroke="#262342"
        strokeWidth="3"
      />
      <g stroke="#262342" strokeWidth="3.1" fill={`url(#${id}coat)`}>
        <path d="M86 21Q97 2 107 8Q109 18 98 28Z" />
        <path d="M65 24Q51 15 55 5Q68 2 75 19Z" />
        <path d="M59 42C58 17 81 8 96 21Q103 26 105 38L115 50L106 66Q90 72 83 64Q59 65 59 42Z" />
      </g>
      <path d="M59 9Q65 10 68 17Q61 17 59 9M96 19L103 11Q104 18 96 19" fill="#fe8d91" />
      <path
        d="M59 35L72 40L60 42ZM60 46L75 49L64 53ZM68 58L81 55L75 61ZM91 19L87 34L85 18ZM97 22L93 31L93 20ZM78 9L94 17Q86 26 74 26L79 20L67 23Z"
        fill="#272242"
      />
      <Eye x={79} y={38} />
      <Eye x={100} y={35} scale={0.8} />
      <path d="M75 49l4 1" stroke="#ff9480" strokeWidth="4.5" />
      <path
        d="M80 57C79 42 108 38 115 49C125 68 87 80 80 57Z"
        fill={`url(#${id}nose)`}
        stroke="#262342"
        strokeWidth="3.2"
      />
      <path
        d="M95 53L97 55M109 50L108 52M96 62Q104 65 109 58"
        stroke="#272242"
        strokeWidth="3.2"
        fill="none"
      />
      <path d="M86 54L89 51M53 30L56 26" stroke="#bfc1ea" strokeWidth="3.1" />
    </svg>
  );
}

export function Elephant() {
  const id = useId();
  return (
    <svg {...sprite}>
      <defs>
        <Shade id={id + "skin"} colors={["#97e9ff", "#6aafff", "#7168dc"]} />
        <Shade id={id + "ear"} colors={["#ffd0d4", "#f39ac3", "#c667b0"]} />
      </defs>
      <g stroke="#272659" strokeWidth="3.4" fill={`url(#${id}skin)`}>
        <path d="M21 46Q7 46 8 62" strokeWidth="5" fill="none" />
        <path d="M8 55Q14 62 5 68Q3 59 8 55Z" fill="#564191" />
        <path d="M32 62L34 85Q42 90 50 85L52 69L56 86Q66 90 73 83L69 64Z" fill="#5654a7" />
        <path d="M17 61C10 25 76 20 81 57L74 68L87 77Q86 87 76 91L58 76Q51 81 40 77L32 94Q20 96 13 87L20 72Z" />
        <path d="M86 23Q101 2 109 12Q116 26 98 42Z" />
        <path d="M47 31Q59 6 83 16Q105 24 99 51Q97 66 106 66Q111 66 108 54L116 53Q123 84 98 81Q86 78 83 64Q58 72 47 55Z" />
        <path d="M60 20C34-8 10 15 29 43C34 49 36 69 53 63Q67 59 62 39" />
      </g>
      <path d="M55 26C36 8 22 20 36 40C41 47 42 59 52 55Q60 52 55 26" fill={`url(#${id}ear)`} />
      <path d="M34 25Q37 20 44 24M68 21L75 20" stroke="#ffefed" strokeWidth="3.6" fill="none" />
      <Eye x={76} y={39} />
      <Eye x={95} y={38} scale={0.8} />
      <path d="M73 52Q80 62 87 52" fill="none" stroke="#292053" strokeWidth="3.1" />
      <path d="M68 48L71 49" stroke="#f995b4" strokeWidth="5" />
      <path d="M82 56Q84 64 93 64Q87 72 78 59Z" fill="#fffad5" stroke="#3b275a" strokeWidth="1.5" />
      <path d="M91 54h6M94 61l4-1M98 71l3-4M113 56h1" stroke="#5650b6" strokeWidth="2.8" />
      <path
        d="M18 89Q19 81 24 88Q30 83 31 92Q25 94 18 89M76 88Q71 81 79 81Q76 75 85 77Q85 83 76 88"
        fill="#d5eaff"
      />
    </svg>
  );
}
