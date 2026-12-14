import { useId } from "react";
import "./constellation.css";

// Five groups of SVG polylines. A shared corner lights up on its first appearance.
type Strokes = [string[], string[], string[], string[], string[]];
function figure(beacons: string[], strokes: Strokes) {
  const seen = new Set<string>();
  return strokes.map((lines) => {
    const stars = [];
    for (const corner of lines.join(" ").split(" ")) {
      if (seen.has(corner)) continue;
      seen.add(corner);
      const [x, y] = corner.split(",").map(Number);
      stars.push({ x, y, bright: beacons.includes(corner) });
    }
    return { lines, stars };
  });
}

const charts = [
  // Barco
  figure(
    ["66,94", "145,18", "254,94", "162,79"],
    [
      ["66,94 100,128 218,128 254,94"],
      ["254,94 145,94 66,94"],
      ["145,94 145,18 84,79 145,79"],
      ["162,27 162,79 238,79"],
      ["238,79 204,44 162,27"],
    ],
  ),
  // Coroa
  figure(
    ["62,42", "160,14", "258,42", "160,103"],
    [
      ["90,124 85,103 62,42 109,73"],
      ["109,73 113,30 139,64 160,14"],
      ["160,14 181,64 207,30 211,73"],
      ["211,73 258,42 235,103 230,124"],
      ["230,124 160,124 90,124", "85,103 160,103 235,103"],
    ],
  ),
  // Peixe
  figure(
    ["45,72", "147,28", "147,116", "229,72", "83,66"],
    [
      ["45,72 80,45 147,28"],
      ["147,28 201,45 229,72"],
      ["229,72 276,31 265,72 276,113 229,72"],
      ["229,72 201,99 147,116 80,99 45,72"],
      ["108,38 124,72 108,106", "83,66"],
    ],
  ),
  // Estrela de Belém
  figure(
    ["160,14", "249,64", "160,132", "71,64", "160,64"],
    [
      ["160,14 172,43 208,27 187,54 249,64"],
      ["249,64 187,74 206,97 171,84 160,132"],
      ["160,132 149,84 114,97 133,74 71,64"],
      ["71,64 133,54 112,27 148,43 160,14"],
      ["160,14 160,64 160,132", "71,64 160,64 249,64"],
    ],
  ),
  // Harpa
  figure(
    ["116,15", "236,18", "93,130", "145,36"],
    [
      ["93,130 86,18 116,15 145,36"],
      ["145,36 177,42 208,33 236,18 218,56"],
      ["218,56 186,91 146,117 93,130"],
      ["116,15 121,123", "145,36 146,117"],
      ["177,42 179,96", "208,33 209,66"],
    ],
  ),
  // Pomba
  figure(
    ["75,130", "81,20", "223,14", "238,61", "165,118"],
    [
      ["75,130 83,114 55,104 94,88 120,63"],
      ["120,63 81,20 142,34 166,61"],
      ["166,61 169,24 223,14 198,54"],
      ["198,54 220,47 238,61 263,66 235,73 209,105"],
      ["209,105 165,118 120,109 75,130"],
    ],
  ),
  // Cálice
  figure(
    ["91,19", "229,19", "160,86", "108,129", "212,129"],
    [
      ["91,19 129,14 191,14 229,19"],
      ["229,19 194,30 126,30 91,19"],
      ["91,19 104,63 136,82 160,86"],
      ["229,19 216,63 184,82 160,86 160,111"],
      ["160,111 108,129 212,129 160,111"],
    ],
  ),
];

const glint =
  "M0 -12 Q1 -2 4 -4 Q2 -1 10 0 Q2 1 4 4 Q1 2 0 12 Q-1 2 -4 4 Q-2 1 -10 0 Q-2 -1 -4 -4 Q-1 -2 0 -12Z";
export default function Constellation({ index, steps }: { index: number; steps: number }) {
  const id = useId().replace(/:/g, "");
  const chart = charts[index] ?? charts[0];
  return (
    <svg className="bl-constellation" viewBox="0 0 320 146" width="100%" aria-hidden="true" focusable="false">
      <defs>
        {["#77bcff", "#ffb13d"].map((color, n) => (
          <radialGradient key={n} id={id + "-halo-" + n}>
            <stop offset="0%" stopColor={color} stopOpacity=".95" />
            <stop offset="42%" stopColor={color} stopOpacity=".38" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {chart.map(({ lines }, i) => (
          <g key={index + "-" + i}>
            {lines.map(
              (points) =>
                points.includes(" ") && (
                  <g key={points}>
                    <polyline points={points} stroke="#a8ccff" opacity=".71" strokeWidth="1.6" />
                    {i < steps && (
                      <g className="cs-trace" stroke="#ffdc72">
                        <polyline points={points} strokeWidth="8" opacity=".1" />
                        <polyline points={points} strokeWidth="4" opacity=".28" />
                        <polyline points={points} strokeWidth="2.1" />
                      </g>
                    )}
                  </g>
                ),
            )}
          </g>
        ))}
      </g>
      {chart.map(({ stars }, i) => (
        <g key={index + "-" + i} className={i < steps ? "cs-lit" : undefined}>
          {stars.map(({ x, y, bright }) => (
            <g transform={"translate(" + x + " " + y + ")"} key={x + "-" + y}>
              <g className="cs-spark">
                <circle r={bright ? 21 : 12} fill={"url(#" + id + "-halo-" + (i < steps ? 1 : 0) + ")"} />
                {bright && <path d={glint} fill={i < steps ? "#ffdd72" : "#acd8ff"} />}
                <circle r={bright ? 3.6 : 2.5} fill={i < steps ? "#fff9df" : "#d7ebff"} />
              </g>
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}
