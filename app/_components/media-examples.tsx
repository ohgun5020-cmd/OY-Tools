import {
  ArrowDownToLine,
  ArrowRight,
  Check,
  FileArchive,
  Film,
  Image as ImageIcon,
  Layers,
  Play,
  ScanText,
  Search,
  Sun,
  Type,
  ZoomIn,
} from "lucide-react"
import {
  Badge,
  Click,
  Ground,
  Pointer,
  Poster,
  Selection,
  art,
  blue,
  ink,
  lavender,
  lime,
  mint,
  orange,
  paper,
  pink,
  smooth,
  type SceneProps,
} from "./action-primitives"

function Originals({ p }: SceneProps) {
  const t = smooth(p, 0.28, 0.54)
  const saved = smooth(p, 0.66, 0.8)
  const move = smooth(p, 0.33, 0.65)
  return (
    <>
      <Ground color="#ffe3ca" />
      <rect x="16" y="18" width={80} height={108} fill={paper} />
      {["loop", "spring", "loop"].map((name, i) => (
        <g key={i} transform={`translate(23 ${24 + i * 33})`}>
          <rect width={66} height={30} rx={4} fill={i === 1 ? lavender : ink} />
          <image href={art + name + ".webp"} x="16" width="34" height="30" />
        </g>
      ))}
      <Selection x={16} y={18} w={80} h={108} />
      <ArrowRight x={100} y={60} size={22} />
      <g transform="translate(127 13)">
        <rect width={120} height={118} rx={9} fill={paper} />
        <ImageIcon x="18" y="9" size={17} />
        <text x="45" y="23" fontSize={16}>
          3 → 2
        </text>
        {["loop", "spring"].map((name, i) => (
          <g key={i} transform={`translate(7 ${30 + 26 * i})`} opacity={smooth(p, 0.26 + i * 0.1, 0.45 + i * 0.1)}>
            <rect width={106} height={24} rx={4} fill="#eef0ec" />
            <image href={art + name + ".webp"} x={1} y={1} width={23} height={22} />
            <text x={28} y={16} fontSize={12}>
              {name}.webp
            </text>
          </g>
        ))}
        <g transform="translate(8 85)">
          <rect width={104} height={26} rx={13} fill={saved > 0.6 ? lime : ink} />
          <FileArchive x={13} y={5} size={16} color={saved > 0.6 ? ink : paper} />
          <text x="40" y="18" fontSize="14" fill={saved > 0.6 ? ink : paper}>
            ZIP
          </text>
          {saved > 0.6 ? (
            <Check x={76} y={5} size={16} />
          ) : (
            <ArrowDownToLine x={76} y={5} size={16} color={paper} />
          )}
        </g>
      </g>
      <g opacity={1 - smooth(p, 0.7, 0.83)}>
        <Pointer x={74 + 123 * move} y={69 + 44 * move} p={p} at={0.26} />
        <circle cx="197" cy="113" r={17 * saved} fill="none" stroke={ink} opacity={t * (1 - saved)} />
      </g>
    </>
  )
}

const palette = [
  [pink, ink, "#5936D5"],
  ["#F97B88", "#C44783", "#4B2C8F"],
  ["#D9446D", "#FFC25D", "#F4CAEB"],
  ["#803D93", "#48879D", "#4B31B0"],
  ["#BEFF48", "#43DA92", "#F65424"],
  [ink, "#A2204B", "#675F74"],
  ["#FCDEE9", "#E4D7FF", "#FACDE2"],
]

function Palette({ p, id }: SceneProps) {
  const t = smooth(p, 0.3, 0.53)
  return (
    <>
      <Ground color="#efeafb" />
      <Poster x={16} y={13} side={92} tint={pink} />
      <Selection x={16} y={13} w={92} h={92} />
      <ArrowRight x={117} y={61} size={21} />
      {palette.map((row, i) => (
        <g key={i} opacity={smooth(p, 0.31 + i * 0.045, 0.48 + i * 0.045)}>
          {row.map((color, j) => {
            const gradient = id + "-shade-" + j
            const last = i === palette.length - 1
            return (
              <g key={j}>
                {last && (
                  <linearGradient id={gradient} x2="1" y2="1">
                    <stop stopColor={color} />
                    <stop offset="1" stopColor={palette[1][j]} />
                  </linearGradient>
                )}
                <rect
                  x={159 + j * 25}
                  y={9 + i * 18}
                  width={22}
                  height={15}
                  rx={3}
                  fill={last ? "url(#" + gradient + ")" : color}
                />
              </g>
            )
          })}
        </g>
      ))}
      <g opacity={t}>
        <Selection x={154} y={6} w={82} h={132} />
        <rect x={16} y={112} width={92} height={24} fill={ink} rx={12} />
        <circle cx={30} cy={124} r={7} fill={pink} />
        <text x={43} y={129} fill={paper} fontSize={13}>
          {pink.toUpperCase()}
        </text>
      </g>
      <Click x={84} y={57} p={p} at={0.28} />
    </>
  )
}

// A transparent 96 × 64 layer with a 72 × 48 opaque area. Only the bounds move.
function Crop({ p, id }: SceneProps) {
  const t = smooth(p, 0.33, 0.69)
  const w = 96 - 24 * t
  const h = 64 - 16 * t
  return (
    <>
      <Ground color={mint} />
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width="12" height="12">
          <rect width="12" height="12" fill={paper} />
          <path d="M0 0h6v6H0ZM6 6h6v6H6Z" fill="#d2d4cf" />
        </pattern>
      </defs>
      <g transform="translate(130 58)">
        <rect x={-0.75 * w} y={-0.75 * h} width={w * 1.5} height={h * 1.5} fill={"url(#" + id + ")"} />
        <rect
          x={-72}
          y={-48}
          width={144}
          height={96}
          stroke={blue}
          opacity={t * 0.6}
          fill="none"
          strokeDasharray="4 4"
        />
        <rect x={-54} y={-36} width={108} height={72} fill={ink} />
        <image href={art + "spring.webp"} x={-43} y={-36} width={86} height={72} />
        <Selection x={-0.75 * w} y={-0.75 * h} w={w * 1.5} h={h * 1.5} />
      </g>
      <Badge x={52} y={113} w={156}>
        {t < 0.8 ? "96 × 64 px" : "96 × 64 → 72 × 48 px"}
      </Badge>
      <Click x={190} y={77} p={p} />
    </>
  )
}

function ExtractText({ p, labels: { demo } }: SceneProps) {
  const scan = smooth(p, 0.07, 0.34)
  const t = smooth(p, 0.4, 0.62)
  return (
    <>
      <Ground color={orange} />
      <g transform="translate(14 15)">
        <rect width={97} height={114} fill={ink} />
        <image href={art + "spring.webp"} x={29} y={5} width={62} height={64} />
        <text x={8} y={84} fill={lime} fontSize={22}>
          Loop
        </text>
        <text x={8} y={103} fill={paper} fontSize={15}>
          {demo.correct}
        </text>
        <Selection x={0} y={0} w={97} h={114} />
        <path d={`M-5 ${113 * scan}h107`} stroke={lime} strokeWidth={3} opacity={Math.sin(Math.PI * scan)} />
      </g>
      <ArrowRight x={117} y={61} size={22} />
      <g transform="translate(145 24)">
        <rect width={103} height={96} rx={8} fill={paper} />
        <ScanText x={38} y={34} size={27} opacity={1 - smooth(p, 0.38, 0.46)} />
        <g opacity={smooth(t, 0.25, 1)}>
          <Type x={9} y={7} size={17} color={blue} />
          <text x={32} y={21} fontSize={14} fill={blue}>
            × 1
          </text>
          <text x="11" y="53" fontSize="17">
            Loop
          </text>
          <text x="11" y="76" fontSize="16">
            {demo.correct}
          </text>
          <Selection x={7} y={31} w={89} h={55} />
          <path d="M55 38v19" stroke={ink} strokeWidth={1.7} opacity={Math.sin(10 * Math.PI * p) > 0.3 ? 0 : 1} />
        </g>
      </g>
      <Click p={p} x={196} y={71} at={0.41} />
    </>
  )
}

function OriginalSize({ p }: SceneProps) {
  const t = smooth(p, 0.32, 0.68)
  const w = 80 + t * 80
  const h = (w * 5) / 8
  return (
    <>
      <Ground color={lavender} />
      <g transform={`translate(130 58) scale(${w / 160})`}>
        <rect x={-80} y={-50} width={160} height={100} fill={ink} />
        <image href={art + "loop.webp"} x={-10} y={-50} width={92} height={100} />
        <text x={-72} y={-11} fontSize="29" fill={paper} letterSpacing="-1.4">
          Loop
        </text>
        <path d="M-69 21h38m-9-9 9 9-9 9" stroke={lime} strokeWidth={4} fill="none" />
      </g>
      <Selection x={130 - w / 2} y={58 - h / 2} w={w} h={h} />
      <Badge x={44} y={114} w={172}>
        {t === 1 ? "320 × 200 → 640 × 400 px" : Math.round(w * 4) + " × " + Math.round(h * 4) + " px"}
      </Badge>
      <Click p={p} x={163} y={77} />
    </>
  )
}

// Keep the same subject on both sides of the moving comparison line.
function Retouch({ p, id, action, labels: { demo } }: SceneProps) {
  const sharpen = action === "sharpen"
  const t = smooth(p, 0.33, 0.73)
  const cut = 146 - 82 * t
  const Icon = sharpen ? ZoomIn : Sun
  const image = (
    <g>
      <rect width="146" height="112" fill={sharpen ? "#261842" : "#454de4"} />
      <image href={art + (sharpen ? "spring.webp" : "bloom.webp")} x={8} y={-9} width={130} height={130} />
    </g>
  )
  return (
    <>
      <Ground color={sharpen ? "#e7defe" : "#ffe2c7"} />
      <defs>
        <clipPath id={id + "-photo"}>
          <rect width="146" height="112" rx="8" />
        </clipPath>
        <clipPath id={id + "-before"}>
          <rect width={cut} height="112" />
        </clipPath>
        <filter id={id} colorInterpolationFilters="sRGB">
          {sharpen ? (
            <feGaussianBlur stdDeviation="1.3" />
          ) : (
            <feColorMatrix type="matrix" values=".43 .08 .08 0 0 .08 .46 .08 0 0 .08 .08 .46 0 0 0 0 0 1 0" />
          )}
        </filter>
      </defs>
      <g transform="translate(10 16)" clipPath={"url(#" + id + "-photo)"}>
        {image}
        <g clipPath={"url(#" + id + "-before)"}>
          <g filter={"url(#" + id + ")"}>{image}</g>
        </g>
        <g opacity={t}>
          <path d={`M${cut} 0v112`} stroke={paper} strokeWidth={2} />
          <circle cx={cut} cy="56" r="9" fill={paper} />
          <path d={`M${cut - 1.8} 52v8m3.6-8v8`} stroke={ink} strokeWidth={1.5} />
        </g>
      </g>
      <g transform="translate(162 28)">
        <rect width="90" height="88" fill={paper} rx={10} />
        <Icon x={33} y={10} size={24} />
        <text x="45" y={sharpen ? 51 : 56} textAnchor="middle" fontSize={13}>
          {sharpen ? demo.detail : demo.brightness}
        </text>
        {sharpen ? (
          <>
            <rect x={9} y={58} width={72} height={23} rx={12} fill={t > 0 ? lime : ink} />
            <text x={45} y={74} textAnchor="middle" fill={t > 0 ? ink : paper} fontSize={13}>
              {demo.strength}
            </text>
          </>
        ) : (
          <>
            <path d="M17 71h56" stroke="#dedce8" strokeWidth="5" strokeLinecap="round" />
            <path d={`M17 71h${12 + 27 * t}`} stroke={blue} strokeWidth="5" strokeLinecap="round" />
            <circle cx={29 + 27 * t} cy={71} r={6} fill={blue} />
          </>
        )}
      </g>
      <Click p={p} x={208} y={sharpen ? 98 : 79} />
    </>
  )
}

function Merge({ p }: SceneProps) {
  const t = smooth(p, 0.33, 0.67)
  const image = (
    <>
      <rect width={90} height={86} fill={pink} />
      <image href={art + "spring.webp"} x="28" y="31" width="55" height="52" />
      <text x="6" y="25" fontSize="23" letterSpacing="-1.2">
        Loop
      </text>
    </>
  )
  return (
    <>
      <Ground color={mint} />
      <g transform="translate(16 42)">
        <Layers x="18" y="-28" size={20} />
        <text x="47" y="-12" fontSize="17">
          × 3
        </text>
        {image}
        <Selection x={0} y={0} w={90} h={86} />
        <Selection x={28} y={31} w={55} h={52} />
        <Selection x={5} y={5} w={52} h={25} />
      </g>
      <ArrowRight x="116" y="69" size={28} />
      <g transform="translate(154 42)">
        <rect
          width={90}
          height={86}
          rx={4}
          fill="none"
          stroke={ink}
          strokeDasharray="4 4"
          opacity={0.42 * (1 - t)}
        />
        <Badge x={8} y={-32} w={74}>
          PNG
        </Badge>
      </g>
      <g opacity={smooth(t, 0.38, 0.68)} transform={`translate(${108 + 46 * t} 42)`}>
        {image}
        <Selection x={0} y={0} w={90} h={86} />
      </g>
      <Click p={p} x={82} y={74} />
    </>
  )
}

function References({ p, labels: { demo } }: SceneProps) {
  const t = smooth(p, 0.38, 0.6)
  return (
    <>
      <Ground color={lavender} />
      <g transform="translate(12 17)">
        <rect width="86" height="110" fill={ink} />
        <image href={art + "loop.webp"} x="3" y="2" width="80" height="106" />
        <Selection x={0} y={0} w={86} h={110} />
      </g>
      <g transform="translate(109 10)">
        <rect width="140" height="124" rx="10" fill={paper} />
        <rect x="7" y="8" width="126" height="27" rx="13.5" fill={t > 0 ? lime : "#ebe7ff"} />
        <Search x={14} y={14} size={15} />
        <text x={36} y={26} fontSize={13}>
          blue chrome
        </text>
        <g opacity={1 - t}>
          {["liquid metal", "abstract loop"].map((q, i) => (
            <g key={q} transform={`translate(21 ${47 + 20 * i})`}>
              <circle cx={0} cy={0} r={5} stroke="#858590" fill="none" />
              <text x="12" y={4} fontSize="13" fill="#5e5d68">
                {q}
              </text>
            </g>
          ))}
          <Badge x={13} y={91} w={114}>
            {demo.search}
          </Badge>
        </g>
        {["Dribbble", "Behance", "Pinterest"].map((site, i) => (
          <g
            key={site}
            transform={`translate(18 ${52 + 26 * i})`}
            opacity={smooth(p, 0.61 + i * 0.04, 0.7 + i * 0.04)}
          >
            <circle r="5" fill={["#db3375", blue, "#db142b"][i]} />
            <text x="13" y="5" fontSize="15">
              {site}
            </text>
            <path d="M96 4l9-9m-8 0h8v8" fill="none" stroke={ink} strokeWidth="1.8" />
          </g>
        ))}
      </g>
      <Click p={p} x={199} y={113} at={0.36} />
    </>
  )
}

// Keep the movie running through conversion. APNG downloads use a .png suffix.
function AnimatedPng({ t, angle }: { t: number; angle: number }) {
  return (
    <>
      {[0, 1, 2].map((i) => {
        const offset = (i - 1) * (1 - t)
        const turn = i * 0.65 + angle * t
        return (
          <g key={i} transform={`translate(${68 + 22 * offset} ${43 - 8 * offset})`}>
            <rect x={-39} y={-29} width={78} height={58} rx={7} fill={ink} stroke={paper} strokeWidth={1.5} />
            {Array.from({ length: 7 }, (_, j) => (
              <rect
                key={j}
                x={-29 + 9 * j}
                y={-12 + 9 * Math.sin(turn + j * 0.9)}
                width="6"
                height="24"
                rx={3}
                fill={[lime, lavender, pink][j % 3]}
              />
            ))}
          </g>
        )
      })}
    </>
  )
}

function Video({ action, p }: SceneProps) {
  const gif = action === "gif"
  const format = gif ? "GIF" : "APNG"
  const t = smooth(p, 0.32, 0.62)
  const downloaded = t > 0.97
  const angle = p * Math.PI * 6
  const name = downloaded ? (gif ? "loop.gif" : "loop-apng.png") : "loop.mp4"
  return (
    <>
      <Ground color={gif ? pink : "#dcd4ff"} />
      <g transform="translate(14 14)">
        <rect width="136" height="86" rx="8" fill={ink} />
        {gif ? (
          <g transform="translate(68 43)">
            <ellipse rx="47" ry="21" transform="rotate(-18)" stroke={orange} strokeWidth="3" fill="none" />
            <ellipse rx="47" ry="21" transform="rotate(18)" stroke={pink} strokeWidth="3" fill="none" />
            <circle r="20" fill={orange} />
            <Play x={-9} y={-11} size={22} strokeWidth={1.4} color={paper} fill={paper} opacity={1 - t} />
            <path
              d="M-13 0q5-12 13 0t13 0q-5-12-13 0t-13 0"
              stroke={paper}
              strokeWidth={3}
              fill="none"
              opacity={t}
            />
            {[1, -1].map((dir) => (
              <g key={dir} transform={`rotate(${dir * 18})`}>
                <circle
                  cx={dir * 47 * Math.cos(angle)}
                  cy={dir * 21 * Math.sin(angle)}
                  r="7.5"
                  fill={dir === 1 ? lime : paper}
                />
              </g>
            ))}
          </g>
        ) : (
          <AnimatedPng t={t} angle={angle} />
        )}
      </g>
      <g transform="translate(159 14)">
        <rect width="87" height="86" rx="9" fill={paper} />
        <Film x="33" y="6" size={20} />
        <text x="43" y="43" textAnchor="middle" fontSize="15">
          MP4
        </text>
        <rect x="7" y="51" width="73" height="28" rx="15" fill={downloaded ? lime : ink} />
        <text x="43" y="71" textAnchor="middle" fontSize="16" fill={downloaded ? ink : paper}>
          {format}
        </text>
      </g>
      <g transform="translate(14 107)">
        <rect width="232" height="27" rx="13" fill={ink} />
        {downloaded ? (
          <ArrowDownToLine x={10} y={5} size={17} color={lime} />
        ) : (
          <Film x={10} y={5} size={17} color={paper} />
        )}
        <text x="34" y="19" fontSize="14" fill={downloaded ? lime : paper}>
          {name}
        </text>
        <text x="218" y="18" textAnchor="end" fontSize="13" fill={paper}>
          1280 × 720
        </text>
      </g>
      <Click p={p} x={218} y={81} />
    </>
  )
}

export const mediaScenes = {
  save: Originals,
  colors: Palette,
  crop: Crop,
  ocr: ExtractText,
  original: OriginalSize,
  sharpen: Retouch,
  tone: Retouch,
  merge: Merge,
  reference: References,
  gif: Video,
  apng: Video,
}
