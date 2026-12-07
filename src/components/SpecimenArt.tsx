import { useId } from "react";

type SpecimenArtProps = { id: string; size?: number; className?: string };

/** Original vector field drawings; no external image requests. */
export default function SpecimenArt({
  id,
  size = 160,
  className = "",
}: SpecimenArtProps) {
  const uid = useId().replace(/:/g, "");
  const ink =
    id === "plutonium" || id === "silicon"
      ? "#8fcfc4"
      : id === "bird"
        ? "#bbd9ae"
        : "#d5bd94";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      fill="none"
      className={`specimen-art ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-halo`}>
          <stop stopColor={ink} stopOpacity=".13" />
          <stop offset="1" stopColor={ink} stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={`${uid}-material`}
          x1="35"
          y1="30"
          x2="140"
          y2="150"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor={ink} stopOpacity=".38" />
          <stop offset=".52" stopColor={ink} stopOpacity=".09" />
          <stop offset="1" stopColor={ink} stopOpacity=".24" />
        </linearGradient>
      </defs>
      <circle cx="90" cy="90" r="88" fill={`url(#${uid}-halo)`} />
      <circle
        cx="90"
        cy="90"
        r="65"
        stroke={ink}
        strokeOpacity=".12"
        strokeDasharray="2 7"
      />
      <path
        d="M22 52V38h14M144 38h14v14M158 128v14h-14M36 142H22v-14"
        stroke={ink}
        strokeOpacity=".25"
      />
      <path
        d="M86 16h8M90 12v8M86 164h8M90 160v8"
        stroke={ink}
        strokeOpacity=".4"
      />
      {id === "plutonium" && (
        <g stroke={ink}>
          <ellipse
            cx="90"
            cy="90"
            rx="52"
            ry="22"
            transform="rotate(-30 90 90)"
            strokeOpacity=".6"
          />
          <ellipse
            cx="90"
            cy="90"
            rx="52"
            ry="22"
            transform="rotate(30 90 90)"
            strokeOpacity=".6"
          />
          <ellipse
            cx="90"
            cy="90"
            rx="52"
            ry="22"
            transform="rotate(90 90 90)"
            strokeOpacity=".6"
          />
          <circle cx="90" cy="90" r="19" fill="#142b2b" strokeWidth="1.3" />
          <circle cx="90" cy="90" r="13" strokeOpacity=".3" />
          <text
            x="90"
            y="95"
            textAnchor="middle"
            fill={ink}
            stroke="none"
            fontSize="14"
            fontFamily="Georgia,serif"
          >
            Pu
          </text>
          <circle cx="45" cy="116" r="3" fill={ink} />
          <circle cx="89" cy="38" r="3" fill={ink} />
          <circle cx="134" cy="116" r="3" fill={ink} />
          <path d="M108 40h19m-19 5h11" strokeOpacity=".4" />
          <text
            x="90"
            y="158"
            textAnchor="middle"
            fill={ink}
            stroke="none"
            fontFamily="monospace"
            fontSize="9"
            letterSpacing="3"
          >
            239 · Pu
          </text>
        </g>
      )}
      {id === "plastic" && (
        <g stroke={ink} strokeLinejoin="round">
          <path
            d="M77 37l22-5 6 24 13 9 9 17-4 14 7 12-10 27-40 12-24-14-4-26 8-15-6-14 8-19 17-7z"
            fill={`url(#${uid}-material)`}
            strokeWidth="1.3"
          />
          <path d="M76 38l24-6 3 10-24 6z" fill={ink} fillOpacity=".2" />
          <path
            d="M66 64l34-9 17 12-47 16-15-5m1 19l28-12 39 13-33 10-34 4m6 19l25-16 37-7m-44 38l9-31-17-29 16-15m-4 38l24 15"
            strokeOpacity=".5"
          />
          <path
            d="M71 57l-9 14 7 7m39 29l-6 11 10 10M81 132l-7 6"
            strokeOpacity=".5"
          />
          <path
            d="M41 119l-7 5 3 8 8-4zm97-41 6-3 4 5-8 5z"
            fill={ink}
            fillOpacity=".2"
            strokeOpacity=".5"
          />
          <text
            x="90"
            y="163"
            textAnchor="middle"
            fill={ink}
            stroke="none"
            fontFamily="monospace"
            fontSize="8"
            letterSpacing="2"
          >
            POLYETHYLENE
          </text>
        </g>
      )}
      {id === "ash" && (
        <g stroke={ink}>
          <path
            d="M47 123l9-47 29-36 37 20 16 39-23 36-38 9z"
            fill={`url(#${uid}-material)`}
            strokeWidth="1.3"
          />
          <path
            d="M85 40l-4 43 41-23-14 42 30-3m-57-16 27 19-31 42m4-61-34 40 61-21 7 33"
            strokeOpacity=".55"
          />
          <path
            d="M61 79l12-8m27-13 9 6m10 54-10 10m-43-8 8 8"
            strokeOpacity=".6"
          />
          {[
            [65, 102, 3],
            [95, 72, 4],
            [114, 85, 2],
            [91, 118, 4],
            [69, 126, 2],
            [44, 65, 4],
            [136, 127, 3],
            [127, 40, 2],
            [38, 102, 2],
            [65, 32, 2],
          ].map(([x, y, r], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={r}
              strokeOpacity=".5"
              fill={ink}
              fillOpacity=".12"
            />
          ))}
          <text
            x="90"
            y="162"
            textAnchor="middle"
            fill={ink}
            stroke="none"
            fontFamily="monospace"
            fontSize="8"
            letterSpacing="2"
          >
            FLY ASH · SCP
          </text>
        </g>
      )}
      {id === "chicken" && (
        <g stroke={ink} strokeLinejoin="round">
          <path
            d="M51 111c-12-1-19 7-15 16 3 8 12 8 17 2 1 10 10 13 17 7 8-7 2-17 0-20l44-48c8 6 17 4 20-2 4-8 0-16-10-16 4-8-2-15-9-14-10 0-15 10-11 20z"
            fill={`url(#${uid}-material)`}
            strokeWidth="1.7"
          />
          <path
            d="M53 112c6 0 11 3 16 5m35-62c3 6 6 10 11 13M61 111l44-47M47 117c-5 0-7 4-6 7m73-78c-5 1-5 5-4 8m11 3c7-2 9 1 8 5"
            strokeOpacity=".5"
          />
          <path d="M75 92l8 6M85 82l7 6M95 72l7 6" strokeOpacity=".28" />
          <path d="M42 60h29m-29 5h20m52 63h26m-26 5h15" strokeOpacity=".25" />
          <text
            x="90"
            y="162"
            textAnchor="middle"
            fill={ink}
            stroke="none"
            fontFamily="monospace"
            fontSize="8"
            letterSpacing="2"
          >
            GALLUS GALLUS
          </text>
        </g>
      )}
      {id === "silicon" && (
        <g stroke={ink} strokeLinejoin="round">
          <path
            d="M90 40l53 31v62l-53 30-53-30V71z"
            fill={ink}
            fillOpacity=".03"
            strokeOpacity=".17"
            transform="translate(0 -12)"
          />
          <path d="M51 62l45-18 37 30-45 19z" fill={`url(#${uid}-material)`} />
          <path
            d="M51 62v48l37 31V93zm37 31 45-19v48l-45 19z"
            fill={ink}
            fillOpacity=".09"
          />
          <path d="M60 67l35-14 27 21-34 14z" strokeOpacity=".6" />
          <path d="M69 68l25-10 19 15-25 10z" fill={ink} fillOpacity=".2" />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} strokeOpacity=".8">
              <path
                d={`M${53 + i * 6} ${71 + i * 5}v13l-12 5v9M${96 + i * 6} ${95 - i * 2.5}v15l11 8v8`}
              />
              <path
                d={`M${61 + i * 6} ${57 - i * 2.5}l-9-8v-7`}
                strokeOpacity=".5"
              />
            </g>
          ))}
          <path d="M91 66l9 7-11 4-8-7z" fill={ink} fillOpacity=".2" />
          <text
            x="90"
            y="166"
            textAnchor="middle"
            fill={ink}
            stroke="none"
            fontFamily="monospace"
            fontSize="8"
            letterSpacing="2"
          >
            Si · TECHNOSPHERE
          </text>
        </g>
      )}
      {id === "bird" && (
        <g stroke={ink} strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M33 98c14 3 22-2 34-9 10-6 19-5 27-11l6-21c3-12 15-20 25-14 7 4 9 10 8 17l26 13-28-5c-7 14-8 22-20 31-16 13-33 10-48 7l-28 5 15-10z"
            fill={`url(#${uid}-material)`}
            strokeWidth="1.4"
          />
          <path
            d="M57 97c16-11 33-9 50-12-5 12-20 16-35 15m29-34 12 5 10-7m-22-5c4 4 7 7 15 5"
            strokeOpacity=".5"
          />
          <circle cx="123" cy="52" r="1.8" fill={ink} stroke="none" />
          <path
            d="M88 108l-5 24 7 15m15-43-3 25 10 16m-22 2-11 1m11-1 5-2m17 0-9 3m9-3 5 1"
            strokeWidth="1.4"
          />
          <path
            d="M43 151c25-5 49 2 74-1m-53 6h17m-43-7 8-2"
            strokeOpacity=".24"
          />
          <path d="M35 57q10-9 19 0m-9-12q10-9 19 0" strokeOpacity=".3" />
        </g>
      )}
      {!["plutonium", "plastic", "ash", "chicken", "silicon", "bird"].includes(
        id,
      ) && (
        <g stroke={ink}>
          <path
            d="M90 42l43 25v48l-43 25-43-25V67z"
            fill={`url(#${uid}-material)`}
          />
          <path d="M47 67l43 25 43-25M90 92v48" />
        </g>
      )}
    </svg>
  );
}
