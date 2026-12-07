"use client";

import { useId } from "react";

type StrataSceneProps = {
  activeId?: string;
  onSelect?: (id: string) => void;
  collected?: string[];
  interactive?: boolean;
  compact?: boolean;
};

const specimens = [
  {
    id: "plutonium",
    name: "플루토늄",
    x: 300,
    y: 337,
    lx: 115,
    ly: 338,
    align: "end",
  },
  {
    id: "plastic",
    name: "플라스틱",
    x: 388,
    y: 430,
    lx: 213,
    ly: 470,
    align: "end",
  },
  {
    id: "ash",
    name: "비산재",
    x: 632,
    y: 432,
    lx: 841,
    ly: 457,
    align: "start",
  },
  {
    id: "chicken",
    name: "닭뼈",
    x: 563,
    y: 514,
    lx: 727,
    ly: 579,
    align: "start",
  },
  {
    id: "silicon",
    name: "실리콘 칩",
    x: 745,
    y: 325,
    lx: 878,
    ly: 336,
    align: "start",
  },
  {
    id: "bird",
    name: "도요새",
    x: 573,
    y: 238,
    lx: 686,
    ly: 153,
    align: "start",
  },
];

const boundary = (side: "left" | "right", v: number, reverse = false) => {
  const points = Array.from({ length: 31 }, (_, i) => {
    const u = i / 30;
    const wobble =
      Math.sin(u * 19 + v * 0.16) * 3 + Math.sin(u * 47 + v * 0.06) * 1.5;
    return side === "left"
      ? [150 + u * 340, 259 + u * 126 + v + wobble]
      : [490 + u * 360, 385 - u * 135 + v + wobble];
  });
  // V8 and JavaScriptCore can differ in Math.sin's final bit. Serialize only
  // useful drawing precision so server and browser attributes stay identical.
  return (reverse ? points.reverse() : points)
    .map((p) => p.map((value) => Number(value.toFixed(3))).join(","))
    .join(" ");
};

const layers = [0, 16, 26, 30, 39, 56, 77, 100, 122, 145, 163, 181, 199, 222];
const palettes = [
  "#394d47",
  "#2d4543",
  "#d2b87f",
  "#4e7a6c",
  "#30514d",
  "#2d4344",
  "#3e4e51",
  "#45504f",
  "#495553",
  "#3b4846",
  "#3b4946",
  "#2e423e",
  "#213635",
];

export default function StrataScene({
  activeId,
  onSelect,
  collected = [],
  interactive = false,
  compact = false,
}: StrataSceneProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 1000 700"
      className={`strata-scene${interactive ? " strata-scene--interactive" : ""}${compact ? " strata-scene--compact" : ""}`}
      style={{
        width: "100%",
        height: "auto",
        overflow: "visible",
        display: "block",
      }}
      role={interactive ? "group" : "img"}
      aria-label={
        interactive
          ? "지층 조사 지도. 여섯 표본을 선택해 증언을 복원하세요."
          : "미래의 조사단이 발견한 인류세 지층과 여섯 개의 미래 화석"
      }
    >
      <defs>
        <radialGradient id={`${uid}-aura`}>
          <stop stopColor="#5a8d76" stopOpacity=".16" />
          <stop offset="1" stopColor="#081016" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={`${uid}-top`}
          x1="200"
          y1="160"
          x2="620"
          y2="390"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#566f60" />
          <stop offset=".45" stopColor="#36554d" />
          <stop offset="1" stopColor="#203d3a" />
        </linearGradient>
        <linearGradient id={`${uid}-shade`}>
          <stop stopColor="#051015" stopOpacity=".1" />
          <stop offset="1" stopColor="#061117" stopOpacity=".48" />
        </linearGradient>
        <linearGradient
          id={`${uid}-edge`}
          x1="150"
          y1="270"
          x2="850"
          y2="400"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#d9c594" stopOpacity=".2" />
          <stop offset=".5" stopColor="#e3d1a3" />
          <stop offset="1" stopColor="#91b6a6" stopOpacity=".3" />
        </linearGradient>
        <pattern
          id={`${uid}-grain`}
          width="47"
          height="41"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="3" cy="5" r=".7" fill="#c4cfb7" opacity=".18" />
          <circle cx="28" cy="19" r=".8" fill="#c4cfb7" opacity=".15" />
          <path
            d="M11 28l4-1m24 7h3"
            stroke="#b4c4b0"
            strokeWidth=".8"
            opacity=".16"
          />
        </pattern>
        <filter
          id={`${uid}-glow`}
          x="-150%"
          y="-150%"
          width="400%"
          height="400%"
        >
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter
          id={`${uid}-shadow`}
          x="-40%"
          y="-100%"
          width="180%"
          height="300%"
        >
          <feGaussianBlur stdDeviation="17" />
        </filter>
        <clipPath id={`${uid}-topclip`}>
          <path d="M150 259l51-31 72-11 53-39 66 5 99-42 61 35 64 9 60 39 89 7 85 19-360 135z" />
        </clipPath>
      </defs>
      <style>{`
        .strata-scene .specimen-hotspot { cursor: pointer; outline: none; }
        .strata-scene .specimen-hotspot .hotspot-ring { transition: r .2s, stroke-opacity .2s; }
        .strata-scene .specimen-hotspot:hover .hotspot-ring,
        .strata-scene .specimen-hotspot:focus-visible .hotspot-ring { r: 19; stroke-opacity: 1; }
        .strata-scene .specimen-hotspot:hover .hotspot-label,
        .strata-scene .specimen-hotspot:focus-visible .hotspot-label { fill: #fff5da; }
        .strata-scene .specimen-hotspot:focus-visible .hotspot-target { stroke: #e8d4a1; stroke-width: 2; }
        .strata-scene .strata-dust { animation: strata-drift 11s ease-in-out infinite alternate; }
        @keyframes strata-drift { from { transform: translateY(0); opacity: .3; } to { transform: translateY(-8px); opacity: .65; } }
        @media (prefers-reduced-motion: reduce) { .strata-scene .strata-dust { animation: none; } }
      `}</style>
      <ellipse cx="500" cy="345" rx="475" ry="340" fill={`url(#${uid}-aura)`} />
      <ellipse
        cx="505"
        cy="633"
        rx="275"
        ry="20"
        fill="#000"
        opacity=".4"
        filter={`url(#${uid}-shadow)`}
      />
      <g fill="none" stroke="#69867b" strokeWidth=".7" opacity=".18">
        <ellipse
          cx="500"
          cy="390"
          rx="430"
          ry="194"
          transform="rotate(-8 500 390)"
          strokeDasharray="2 9"
        />
        <path d="M105 249l388-142 415 143M94 491l396 166 422-164" />
        <path d="M493 95v20m0 537v20M88 247l15 6m798-5 17-6" />
      </g>
      <g>
        {layers.slice(0, -1).map((v, i) => (
          <g key={i}>
            <polygon
              points={`${boundary("left", v)} ${boundary("left", layers[i + 1], true)}`}
              fill={palettes[i]}
            />
            <polygon
              points={`${boundary("right", v)} ${boundary("right", layers[i + 1], true)}`}
              fill={palettes[i]}
            />
          </g>
        ))}
        <path d="M150 259l340 126v222L150 481z" fill={`url(#${uid}-shade)`} />
        <path d="M490 385l360-135v222L490 607z" fill="#06151a" opacity=".16" />
        {Array.from({ length: 46 }, (_, i) => (
          <g
            key={i}
            stroke={i % 4 === 0 ? "#b6bea0" : "#879e8d"}
            fill="none"
            strokeWidth={i % 7 === 0 ? "1.3" : ".65"}
            opacity={i % 4 === 0 ? ".29" : ".15"}
          >
            <polyline points={boundary("left", 5 + i * 4.7)} />
            <polyline points={boundary("right", 5 + i * 4.7)} />
          </g>
        ))}
        <path
          d="M150 259l340 126 360-135v222L490 607 150 481z"
          fill={`url(#${uid}-grain)`}
        />
        <g stroke="#102321" strokeWidth="1.4" opacity=".6" fill="none">
          <path d="M223 326l15 38-8 13 15 51-4 19 8 62m132-90-9 27 8 18-9 31 8 25m198-131-10 35 6 24-12 19 7 45-10 27m160-203-9 28 6 11-9 28 4 12-10 25" />
        </g>
        <path
          d="M150 259l51-31 72-11 53-39 66 5 99-42 61 35 64 9 60 39 89 7 85 19-360 135z"
          fill={`url(#${uid}-top)`}
          stroke="#6e8a71"
          strokeOpacity=".45"
          strokeWidth="1"
        />
        <g
          clipPath={`url(#${uid}-topclip)`}
          fill="none"
          stroke="#84927a"
          strokeWidth=".8"
          opacity=".28"
        >
          {Array.from({ length: 13 }, (_, i) => (
            <path
              key={i}
              d={`M${170 + i * 7} ${253 + i * 8} Q330 ${160 + i * 12} 470 ${170 + i * 11} T${800 + i * 12} ${245 + i * 7}`}
            />
          ))}
          <path
            d="M271 207c56 8 57 29 105 32s83-21 124-11 47 35 98 43 64-7 111 4 19 25 61 31"
            stroke="#b4b59a"
            strokeWidth="14"
            opacity=".12"
          />
          <path
            d="M271 207c56 8 57 29 105 32s83-21 124-11 47 35 98 43 64-7 111 4 19 25 61 31"
            stroke="#b8c8ae"
            strokeWidth="2"
            opacity=".5"
          />
          <path
            d="M220 299l300-104M299 331l304-104M382 357l302-104"
            strokeOpacity=".3"
            strokeDasharray="3 5"
          />
        </g>
        <path
          d="M150 259l340 126 360-135"
          stroke="#a6b598"
          strokeOpacity=".5"
          fill="none"
        />
        <polyline
          points={`${boundary("left", 28)} ${boundary("right", 28)}`}
          fill="none"
          stroke={`url(#${uid}-edge)`}
          strokeWidth="2.5"
        />
        <polyline
          points={`${boundary("left", 28)} ${boundary("right", 28)}`}
          fill="none"
          stroke="#d4c495"
          strokeOpacity=".27"
          strokeWidth="8"
          filter={`url(#${uid}-glow)`}
        />
        <path d="M490 386v220" stroke="#b4c9a5" strokeOpacity=".16" />
      </g>
      <g fill="#152c28" stroke="#809078" strokeWidth=".6">
        <path d="M392 230v-36l18-7 33 14v34l-18 7z" />
        <path d="M392 194l33 15 18-8m-18 8v33" fill="none" />
        <path d="M406 200v19m29-12v16" opacity=".5" />
        <path d="M447 222v-28l17-6 28 11v28l-17 7z" />
        <path d="M447 194l28 11 17-6m-17 6v29" fill="none" />
        <path d="M466 193v-37l7-2 6 3v37m-13-38 6 2 7-1m-7 1v36" />
        <path d="M368 240v-13l16-6 14 6v14l-16 6z" />
        <path d="M368 227l14 6 16-6m-16 6v14" />
      </g>
      <g
        fill="none"
        stroke="#8f9b81"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity=".65"
      >
        <path d="M258 260l-2-29-9-10m9 17 10-14m-11 7 3-15m-1 33-11-8m22 33-1-19 7-10m-7 18-8-7M649 266l1-32 11-10m-11 17-12-10m12 4-2-16m1 32 11-7M710 294l1-25 8-12m-8 17-8-7M315 242l1-20-7-7m7 12 7-10" />
      </g>
      <g stroke="#b4c3a5" strokeOpacity=".55" fill="none" strokeWidth="1.2">
        <path d="M555 225q9-8 17 0 7-8 15-3m-45-10q5-6 11 0 6-6 11-3m28 11q5-6 11-1 5-6 10-3" />
      </g>
      <g fill="#d3c29e" opacity=".6">
        <path d="M551 510l20-9 9 5-18 12-12-3z" />
        <circle cx="549" cy="512" r="4" />
        <circle cx="578" cy="504" r="4" />
        <path d="M381 425l9-5 8 12-5 10-11-7z" />
        <path d="M628 431l5-8 6 4-3 9z" />
      </g>
      <g fill="none" stroke="#84bbb0" strokeOpacity=".55">
        <circle cx="300" cy="337" r="5" />
        <ellipse
          cx="300"
          cy="337"
          rx="10"
          ry="4"
          transform="rotate(-30 300 337)"
        />
        <path d="M738 322l9-4 8 6-9 4zM738 322v7l8 6 9-4v-7m-9 4v7" />
      </g>
      <g className="strata-dust" fill="#d2dabd">
        {Array.from({ length: 24 }, (_, i) => (
          <circle
            key={i}
            cx={110 + ((i * 137) % 790)}
            cy={90 + ((i * 83) % 500)}
            r={i % 5 === 0 ? 1.3 : 0.65}
            opacity={Number((0.15 + (i % 4) * 0.09).toFixed(3))}
          />
        ))}
      </g>
      {!interactive && !compact && (
        <g
          fill="#9fae9d"
          fontFamily="monospace"
          fontSize="11"
          letterSpacing="2"
        >
          <path
            d="M287 323H115l-16-15"
            fill="none"
            stroke="#aab89b"
            strokeOpacity=".38"
          />
          <text x="92" y="287" fontSize="10" fill="#c8c3a3">
            THE HUMAN TRACE
          </text>
          <text x="92" y="303" fontSize="9" opacity=".55">
            A THIN, UNFAMILIAR LAYER
          </text>
          <path
            d="M725 409h133l25 24"
            fill="none"
            stroke="#aab89b"
            strokeOpacity=".3"
          />
          <text x="889" y="449" textAnchor="end" fontSize="9" opacity=".5">
            ARCHIVE · 001
          </text>
          <path
            d="M94 539v62h31m-31-47h7m-7 16h7m-7 16h7"
            fill="none"
            stroke="#9cae92"
            strokeOpacity=".4"
          />
          <text
            x="112"
            y="574"
            fontSize="9"
            opacity=".5"
            transform="rotate(-90 112 574)"
          >
            DEEP TIME
          </text>
        </g>
      )}
      {interactive &&
        specimens.map((item) => {
          const selected = activeId === item.id;
          const found = collected.includes(item.id);
          const color = selected ? "#f0d9a4" : found ? "#b5d7ac" : "#95c5b6";
          // The complete callout is a hit target, including the space between
          // its label and specimen. Each callout occupies a separate map region.
          const hitLeft = Math.min(
            item.x - 26,
            item.lx - (item.align === "end" ? 112 : 12),
          );
          const hitRight = Math.max(
            item.x + 26,
            item.lx + (item.align === "end" ? 12 : 112),
          );
          const hitTop = Math.min(item.y - 26, item.ly - 37);
          const hitBottom = Math.max(item.y + 26, item.ly + 24);
          return (
            <g
              key={item.id}
              role="button"
              tabIndex={0}
              aria-label={`${item.name}${found ? ", 복원 완료" : ", 표본 조사"}`}
              aria-pressed={selected}
              className="specimen-hotspot"
              onClick={() => onSelect?.(item.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect?.(item.id);
                }
              }}
            >
              <rect
                x={hitLeft}
                y={hitTop}
                width={hitRight - hitLeft}
                height={hitBottom - hitTop}
                fill="transparent"
                pointerEvents="all"
              />
              <path
                d={`M${item.x} ${item.y}L${item.lx + (item.align === "end" ? 16 : -16)} ${item.ly - 7}H${item.lx}`}
                fill="none"
                stroke={color}
                strokeOpacity={selected ? ".85" : ".4"}
                strokeWidth="1"
              />
              <circle
                cx={item.x}
                cy={item.y}
                r={selected ? 24 : 17}
                fill={color}
                fillOpacity={selected ? ".1" : ".04"}
                className="hotspot-target"
              />
              <circle
                cx={item.x}
                cy={item.y}
                r={selected ? 18 : 12}
                fill="#122521"
                fillOpacity=".9"
                stroke={color}
                strokeOpacity=".6"
                className="hotspot-ring"
              />
              {found ? (
                <path
                  d={`M${item.x - 4} ${item.y}l3 3 6-6`}
                  fill="none"
                  stroke={color}
                  strokeWidth="1.8"
                />
              ) : (
                <>
                  <path
                    d={`M${item.x - 4} ${item.y}h8m-4-4v8`}
                    stroke={color}
                    strokeWidth="1.4"
                  />
                  <circle
                    cx={item.x}
                    cy={item.y}
                    r="3"
                    fill={color}
                    opacity=".2"
                  />
                </>
              )}
              <text
                x={item.lx}
                y={item.ly - 16}
                textAnchor={item.align as "start" | "end"}
                fill={color}
                fontSize="16"
                fontWeight="500"
                className="hotspot-label"
              >
                {item.name}
              </text>
              <text
                x={item.lx}
                y={item.ly + 10}
                textAnchor={item.align as "start" | "end"}
                fill={color}
                fillOpacity=".65"
                fontSize="11"
                letterSpacing="1"
              >
                {found ? "복원 완료" : "증언 복원"}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
