import { useId, type ReactNode } from "react"
import {
  ArrowDownToLine,
  Check,
  Component,
  Eye,
  EyeOff,
  FileImage,
  Frame,
  Image as ImageIcon,
  LockKeyhole,
  LockKeyholeOpen,
  MessageSquare,
  Pin,
  Search,
  SlidersHorizontal,
  Type,
  Wand2,
} from "lucide-react"

const ink = "#141518"
const blue = "#146dff"
const violet = "#8045ea"
const paper = "#fffef7"
const lime = "#bbff40"
const pink = "#ffb9d2"
const lavender = "#c3b5ff"
const mint = "#abefcf"
const orange = "#ffac79"
const art = "/assets/piger/"
const smooth = (p: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

type Time = { p: number }
type Point = { x: number; y: number }
type Rect = Point & { w: number; h: number }

// Shared timeline for each small, independent example. One beat for the click,
// one for the change, and a hold long enough to read the result.
function Pointer({
  x,
  y,
  p,
  at = 0.32,
  dx = 0,
  dy = 0,
}: Point & Time & { at?: number; dx?: number; dy?: number }) {
  const approach = 1 - smooth(p, 0.03, at)
  const press = smooth(p, at - 0.04, at) - smooth(p, at, at + 0.07)
  const drag = smooth(p, at + 0.03, 0.72)
  const ring = smooth(p, at, at + 0.23)
  return (
    <g
      transform={"translate(" + (x + 46 * approach + dx * drag) + " " + (y + 40 * approach + dy * drag) + ")"}
      opacity={smooth(p, 0.02, 0.14) - smooth(p, 0.78, 0.92)}
    >
      <circle r={14 * ring} stroke={ink} strokeWidth="1.5" fill="none" opacity={1 - ring} />
      <path
        d="M0 0 L19 13 L10 14 L4 22 Z"
        stroke="white"
        fill={ink}
        strokeWidth="1.6"
        strokeLinejoin="round"
        transform={"scale(" + (1 - 0.2 * press) + ")"}
      />
    </g>
  )
}

function Selection({ x, y, w, h, color = blue }: Rect & { color?: string }) {
  return (
    <g stroke={color} strokeWidth="1.4">
      <rect x={x} y={y} width={w} height={h} fill="none" />
      {[
        [x, y],
        [x + w, y],
        [x, y + h],
        [x + w, y + h],
      ].map(([a, b], i) => (
        <rect key={i} x={a - 2.2} y={b - 2.2} width="4.4" height="4.4" fill="white" />
      ))}
    </g>
  )
}

function Badge({ x, y, w, children }: Point & { w: number; children: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={22} rx={11} fill={ink} />
      <text x={x + w / 2} y={y + 15} fontSize="12" textAnchor="middle" fill={paper}>
        {children}
      </text>
    </g>
  )
}

function Ground({ color }: { color: string }) {
  return <rect width="260" height="144" fill={color} />
}

function LayerList({ action, p }: Time & { action: string }) {
  const pin = action === "pin"
  const rename = action === "rename"
  const move = smooth(p, 0.34, 0.67)
  const icons = pin ? [SlidersHorizontal, Type, Wand2] : [Frame, Type, ImageIcon]
  const labels = pin ? ["Align", "Type", "Sharpen"] : ["Poster", "Headline", "Artwork"]
  return (
    <>
      <Ground color={rename ? pink : pin ? mint : lavender} />
      <rect x="33" y="14" width="194" height="116" rx="12" fill={paper} />
      {icons.map((Icon, i) => {
        const y = 20 + i * 35 + (pin ? move * (i === 2 ? -70 : 35) : 0)
        const hit = smooth(p, 0.33 + i * 0.09, 0.48 + i * 0.09)
        const selected = pin && i === 2
        const Padlock = hit > 0.55 ? LockKeyholeOpen : LockKeyhole
        return (
          <g key={i} transform={"translate(40 " + y + ")"}>
            <rect width="180" height="34" fill={selected ? ink : hit > 0.45 && !pin ? "#e2f5ce" : paper} rx="7" />
            <Icon x={10} y={9} width="16" height="16" color={selected ? lime : ink} />
            <text x={36} y={22} fontSize={15} fill={selected ? paper : ink}>
              {rename ? (hit > 0.5 ? "Loop 0" : "Frame 0") + (i + 1) : labels[i]}
            </text>
            {pin ? (
              <Pin
                x={150}
                y={9}
                width={16}
                height={16}
                color={selected ? lime : "#9da1a1"}
                fill={selected && p > 0.33 ? lime : "none"}
              />
            ) : rename ? (
              <Check x={148} y={9} width={16} height={16} opacity={hit} />
            ) : (
              <Padlock x={150} y={9} width={16} height={16} color={hit > 0.5 ? "#2d7300" : ink} />
            )}
          </g>
        )
      })}
      <Pointer x={199} y={pin ? 109 : 38} p={p} />
    </>
  )
}

function StructureExample({ action, p }: Time & { action: string }) {
  const t = smooth(p, 0.33, 0.68)
  if (action === "hidden")
    return (
      <>
        <Ground color="#ffe0c5" />
        <rect x={29} y={14 + 18 * t} width="202" height={116 - 36 * t} fill={paper} rx="10" />
        {["Poster", "Draft", "Artwork"].map((name, i) => {
          const removed = i === 1
          const Visibility = removed ? EyeOff : Eye
          return (
            <g
              key={name}
              opacity={removed ? 0.55 * (1 - smooth(p, 0.32, 0.48)) : 1}
              transform={`translate(${45 + (removed ? 22 * t : 0)} ${23 + 36 * i + (1 - i) * 18 * t})`}
            >
              <rect x={0} y={2} width={26} height={26} fill={[pink, lavender, mint][i]} rx={4} />
              <text x={38} y={21} fontSize={16}>
                {name}
              </text>
              <Visibility x={150} y={6} size={18} />
            </g>
          )
        })}
        <Pointer x={153} y={75} p={p} />
      </>
    )
  if (action === "autolayout")
    return (
      <>
        <Ground color={lavender} />
        <rect x={30} y={35} width={200} height={77} rx="9" fill={paper} />
        <g opacity={1 - t} fill="none" stroke={violet} strokeWidth={1.8}>
          <rect x={30} y={35} width={200} height={77} rx="9" strokeDasharray="4 3" />
          <path d="M90 74h20m-4-4 4 4-4 4M151 74h19m-4-4 4 4-4 4" />
        </g>
        {[pink, ink, lime].map((color, i) => {
          const x = 49 + i * 61,
            y = 54 - (i === 1 ? 28 * t : 0)
          return (
            <g key={color}>
              <rect x={x} y={y} width={39} height={39} rx={8} fill={color} />
              {i === 1 && <Selection x={x} y={y} w={39} h={39} />}
            </g>
          )
        })}
        <Pointer x={129} y={73} p={p} dy={-28} />
      </>
    )
  if (action === "guides")
    return (
      <>
        <Ground color={mint} />
        <rect x={51} y={18} width={158} height={108} rx={3} fill={ink} />
        <text x={64} y={70} fontSize="46" letterSpacing="-2.5" fill={paper}>
          Loop
        </text>
        <image href={art + "spring.webp"} x={121} y={54} width={76} height={76} />
        {["M64 0V144", "M0 71H260", "M195 0V144", "M0 32H260", "M0 110H260"].map((d, i) => (
          <path
            key={i}
            d={d}
            stroke="#ff385a"
            strokeWidth="1.6"
            opacity={1 - smooth(p, 0.31 + i * 0.05, 0.42 + i * 0.05)}
          />
        ))}
        <Pointer x={195} y={71} p={p} />
      </>
    )
  if (action === "comments")
    return (
      <>
        <Ground color="#dfebff" />
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${29 + 110 * i} 22)`}>
            <rect width={92} height={100} rx={5} fill={i ? mint : pink} />
            <text x={9} y={37} fontSize={32} letterSpacing="-1.8">
              Loop
            </text>
            <image href={art + "loop.webp"} x={17} y={33} width={63} height={63} />
          </g>
        ))}
        {[0, 1].map((i) => (
          <g
            key={i}
            transform={`translate(${96 + i * 110 * t} ${13 - i * 11 * Math.sin(Math.PI * t)})`}
            opacity={i ? smooth(p, 0.32, 0.41) : 1}
          >
            <MessageSquare fill={blue} color={blue} size={32} />
            <text x={16} y={19} fill="white" textAnchor="middle" fontSize={14}>
              1
            </text>
          </g>
        ))}
        <Pointer x={110} y={28} p={p} dx={110} />
      </>
    )
  if (action === "skew")
    return (
      <>
        <Ground color="#ffe9d3" />
        <path d="M63 0V144M197 0V144" stroke={blue} strokeWidth={1.5} strokeDasharray="4 4" />
        <g transform={`translate(130 72) skewX(${-24 * (1 - t)}) translate(-130 -72)`}>
          <rect x="63" y="34" width="134" height="76" fill={ink} />
          <text x="130" y="87" textAnchor="middle" fontSize="46" fill={lime} letterSpacing="-2">
            Live
          </text>
          <Selection x={63} y={34} w={134} h={76} />
        </g>
        <Pointer x={214} y={34} dx={-17} p={p} />
      </>
    )
  return (
    <>
      <Ground color={paper} />
      {["#8369f1", "#7860e9", "#8d6df7"].map((color, i) => (
        <g key={color}>
          <rect x={31 + 70 * i} y={29} width={58} height={58} rx="14" fill={color} />
          <rect
            x={31 + 70 * i}
            y={29}
            width={58}
            height={58}
            rx="14"
            fill="#8064ef"
            opacity={smooth(p, 0.32 + i * 0.06, 0.53 + i * 0.06)}
          />
        </g>
      ))}
      <Badge x={83} y={99} w={94}>
        {t > 0.8 ? "#8064EF" : "3  →  1"}
      </Badge>
      <Pointer x={147} y={108} p={p} />
    </>
  )
}

function LayoutExample({ action, p }: Time & { action: string }) {
  const t = smooth(p, 0.34, 0.69)
  if (action === "split")
    return (
      <>
        <Ground color={mint} />
        {[0, 1].map((i) => {
          const x = 90 + (i ? 55 : -55) * t
          const y = 12 + i * 60 + (i ? -1 : 1) * 30 * smooth(p, 0.56, 0.77)
          return (
            <g key={i} transform={"translate(" + x + " " + y + ")"}>
              <rect width={80} height={60} fill={i ? ink : pink} />
              {i ? (
                <image href={art + "loop.webp"} x={13} y={1} width={56} height={56} />
              ) : (
                <text x={40} y={40} fontSize={29} textAnchor="middle" letterSpacing="-1.5">
                  Loop
                </text>
              )}
              <g opacity={smooth(p, 0.62, 0.78)}>
                <Selection x={0} y={0} w={80} h={60} />
                <text fill="#1554b5" fontSize={12} x={0} y={-7}>
                  0{i + 1}
                </text>
              </g>
            </g>
          )
        })}
        <path d="M64 72H196" stroke={blue} strokeWidth={2} strokeDasharray="5 4" opacity={1 - t} />
        <Pointer x={161} y={72} p={p} dx={26} dy={22} />
      </>
    )
  if (action === "detach")
    return (
      <>
        <Ground color="#e5dcff" />
        <path
          d="M70 49V69H191V49"
          stroke={violet}
          strokeWidth={1.5}
          fill="none"
          opacity={1 - t}
          strokeDasharray="4 3"
        />
        {[0, 1].map((i) => {
          const x = 28 + i * 112
          const changed = i === 1 && t > 0.4
          return (
            <g key={i} transform={"translate(" + x + " 0)"}>
              {changed ? (
                <Frame x={34} y={28} width="20" height="20" color={blue} />
              ) : (
                <Component x={34} y={28} width="20" height="20" color={violet} />
              )}
              <rect y="66" width="90" height="40" rx={20 - i * t * 13} fill={changed ? lime : ink} />
              <text x="45" y="92" fontSize={17} textAnchor="middle" fill={changed ? ink : paper}>
                {changed ? "Live" : "Loop"}
              </text>
              <Selection x={0} y={66} w={90} h={40} color={changed ? blue : violet} />
            </g>
          )
        })}
        <Pointer x={185} y={38} p={p} />
      </>
    )
  if (action === "pixel")
    return (
      <>
        <Ground color="#e4eaff" />
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={"M" + (10 + i * 20) + " 0V144 M0 " + (12 + i * 20) + "H260"} stroke="#bdc9e9" />
        ))}
        <g transform={"translate(" + (-10 + 10 * t) + " " + (10 - 10 * t) + ")"}>
          <rect x="70" y="32" width="120" height="80" rx="6" fill={blue} />
          <Selection x={70} y={32} w={120} h={80} color={ink} />
          <text x={130} y="78" textAnchor="middle" fontSize="19" fill="white">
            {t === 1 ? "16 px" : "15.5 px"}
          </text>
        </g>
        <Pointer x={175} y={101} dx={10} dy={-10} p={p} />
      </>
    )
  if (action === "button") {
    const width = 74 + 117 * t
    return (
      <>
        <Ground color={orange} />
        <rect x={130 - width / 2} y={47} width={width} height={50} rx="25" fill={lime} />
        <text textAnchor="middle" x={130} y={79} fontSize={20} letterSpacing="-.8">
          {p < 0.18 ? "Go" : "Get tickets ↗"}
        </text>
        <Selection x={130 - width / 2} y={47} w={width} h={50} />
        <Pointer x={167} y={95} dx={58} p={p} />
      </>
    )
  }
  return (
    <>
      <Ground color="#f6eacf" />
      {[0, 13, 30].map((start, i) => (
        <rect
          key={i}
          x={26 + 72 * i}
          y={29}
          width={63}
          height={63}
          rx={start + (16 - start) * t}
          fill={[blue, ink, violet][i]}
        />
      ))}
      <Badge x={92} y={104} w={76}>
        {t > 0.9 ? "R  16" : "R  —"}
      </Badge>
      <Pointer x={151} y={116} p={p} />
    </>
  )
}

function TypeExample({ action, p }: Time & { action: string }) {
  const t = smooth(p, 0.34, 0.66)
  if (action === "selecttext")
    return (
      <>
        <Ground color={pink} />
        <text x={30} y={61} fontSize={47} letterSpacing="-2.4">
          Loop
        </text>
        <text x={31} y={94} fontSize={16}>
          SEOUL, KR
        </text>
        <text x={31} y={118} fontSize={16}>
          09.12—14
        </text>
        <image href={art + "loop.webp"} x={141} y={20} width={105} height={105} />
        {[
          [24, 21, 120, 46],
          [26, 77, 98, 21],
          [26, 101, 98, 21],
        ].map(([x, y, w, h], i) => (
          <g key={i} opacity={smooth(p, 0.32 + i * 0.08, 0.45 + i * 0.08)}>
            <Selection x={x} y={y} w={w} h={h} />
          </g>
        ))}
        <Pointer p={p} x={121} y={60} />
      </>
    )
  if (action === "textstyle")
    return (
      <>
        <Ground color={paper} />
        {["Poster", "Story", "Cover"].map((label, i) => {
          const k = smooth(p, 0.33 + i * 0.06, 0.48 + i * 0.06)
          return (
            <g key={label} transform={`translate(28 ${17 + 38 * i})`}>
              <text x={0} y={22} fontSize={24} letterSpacing="-.7">
                {label}
              </text>
              <Badge x={108} y={2} w={70}>
                {k > 0.6 ? "24 px" : ["23.9 px", "24 px", "24.1 px"][i]}
              </Badge>
              <Check x={186} y={5} size={18} opacity={k} color="#187343" />
            </g>
          )
        })}
        <Pointer x={163} y={32} p={p} />
      </>
    )
  if (action === "clear")
    return (
      <>
        <Ground color={lavender} />
        <rect x={29} y={24} width={202} height={96} rx={6} fill={paper} />
        <text x={50} y={65} fontSize={29} letterSpacing="-1.4">
          Festival
        </text>
        <path d="M50 82h154M50 96h98" stroke="#c6c6c0" strokeWidth={6} />
        {[0, 1].map((i) => (
          <g
            key={i}
            opacity={1 - smooth(p, 0.33 + i * 0.12, 0.49 + i * 0.12)}
            transform={"translate(" + (151 + 45 * i) + " " + (24 + i * 42 - 14 * t) + ")"}
          >
            <MessageSquare size={30} color={blue} fill={blue} />
            <text fill="white" x={15} y={19} fontSize={13} textAnchor="middle">
              {i + 1}
            </text>
          </g>
        ))}
        <Pointer p={p} x={172} y={44} />
      </>
    )
  if (action === "leading")
    return (
      <>
        <Ground color={pink} />
        {["Loop", "Sound", "Festival"].map((word, i) => (
          <text
            key={word}
            x="35"
            y={54 - 14 * t + i * (21 + 12 * t)}
            fontSize={34}
            fontWeight={800}
            letterSpacing="-1.8"
          >
            {word}
          </text>
        ))}
        <path
          d={"M190 31V" + (74 + 38 * t) + "m-7 -7l7 7l7 -7 M183 38l7 -7l7 7"}
          stroke={ink}
          strokeWidth={2}
          fill="none"
        />
        <Pointer p={p} x={190} y={76} dy={36} />
      </>
    )
  if (action === "highlight")
    return (
      <>
        <Ground color={paper} />
        <text x={28} y={54} fontSize={26} letterSpacing="-1.1">
          Seoul, KR
        </text>
        <rect x={26} y={69} height={35} width={155 * t} fill={lime} rx={3} />
        <text x={28} y={97} fontSize={32} letterSpacing="-1.3">
          09.12—14
        </text>
        <Pointer p={p} x={28} y={91} dx={151} />
      </>
    )
  if (action === "translate")
    return (
      <>
        <Ground color="#dbf0ff" />
        <text x="130" y="46" textAnchor="middle" fontSize="15" fill="#1656bd">
          ES　→　EN
        </text>
        <g transform={"translate(0 " + -12 * t + ")"} opacity={1 - smooth(p, 0.34, 0.49)}>
          <text x="130" y="100" fontSize={47} textAnchor="middle" letterSpacing="-2.6">
            Hola
          </text>
        </g>
        <g transform={"translate(0 " + (12 - 12 * t) + ")"} opacity={smooth(p, 0.49, 0.64)}>
          <text x="130" y="100" fontSize={47} textAnchor="middle" letterSpacing="-2.6">
            Hello
          </text>
        </g>
        <Selection x={57} y={57} w={146} h={54} />
        <Pointer p={p} x={161} y={42} />
      </>
    )
  const fix = action === "fix"
  const mark = fix ? 1 - t : t
  return (
    <>
      <Ground color={fix ? mint : "#ffe2bd"} />
      <rect x={20} y={22} width={220} height={100} rx={9} fill={paper} />
      <text x="39" y="55" fontSize="14" fill="#666960">
        LOOP®
      </text>
      <text x="38" y="90" fontSize="25" letterSpacing="-.9">
        {fix && t > 0.5 ? "Sound Festival" : "Sound Festval"}
      </text>
      <path
        d="M115 96q3 -5 6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0"
        fill="none"
        stroke="#e52938"
        opacity={mark}
        strokeWidth={2}
      />
      {fix ? (
        <g opacity={t}>
          <circle cx={208} cy={44} r={12} fill={lime} />
          <Check x={200} y={36} size={16} />
        </g>
      ) : (
        <g opacity={t}>
          <circle cx={209} cy={44} r={12} fill="#d52838" />
          <text x={209} y={49} fontSize={14} fill="white" textAnchor="middle">
            1
          </text>
        </g>
      )}
      <Pointer p={p} x={158} y={84} />
    </>
  )
}

function MediaExample({ action, p, id }: Time & { action: string; id: string }) {
  const t = smooth(p, 0.35, 0.7)
  if (action === "original") {
    const size = 56 + 53 * t
    const x = 89 - size / 2,
      y = 72 - size / 2
    return (
      <>
        <Ground color={lavender} />
        <rect x={x} y={y} width={size} height={size} fill={paper} />
        <image href={art + "flux.webp"} x={x} y={y} width={size} height={size} />
        <Selection x={x} y={y} w={size} h={size} />
        <Badge x={162} y={61} w={76}>
          {Math.round(50 + t * 50)}%
        </Badge>
        <Pointer p={p} x={116} y={100} dx={27} dy={27} />
      </>
    )
  }
  if (action === "sharpen" || action === "tone") {
    const sharpen = action === "sharpen"
    const edge = 29 + 202 * t
    const image = art + (sharpen ? "coil" : "flux") + ".webp"
    return (
      <>
        <Ground color={sharpen ? "#dff3ff" : "#ffe4ed"} />
        <defs>
          <clipPath id={id}>
            <rect x="29" y="12" width={202 * t} height="120" rx="6" />
          </clipPath>
          <filter id={id + "-soft"}>
            {sharpen ? (
              <feGaussianBlur stdDeviation="1.9" />
            ) : (
              <>
                <feColorMatrix type="saturate" values=".24" />
                <feComponentTransfer>
                  <feFuncR type="linear" slope=".68" />
                  <feFuncG type="linear" slope=".68" />
                  <feFuncB type="linear" slope=".68" />
                </feComponentTransfer>
              </>
            )}
          </filter>
        </defs>
        <rect x={29} y={12} width={202} height={120} rx="6" fill={sharpen ? lavender : "#be9f9c"} />
        <image href={image} x={70} y={12} width={120} height={120} filter={"url(#" + id + "-soft)"} />
        <g clipPath={"url(#" + id + ")"}>
          <rect x={29} y={12} width={202} height={120} rx="6" fill={sharpen ? lavender : "#ffbe92"} />
          <image href={image} x={70} y={12} width={120} height={120} />
        </g>
        <g opacity={1 - smooth(p, 0.76, 0.88)}>
          <path d={`M${edge} 11v122`} stroke={ink} strokeWidth={2} />
          <circle cx={edge} cy="72" r={7} fill={paper} stroke={ink} strokeWidth={2} />
        </g>
        <Pointer p={p} x={29} y={72} dx={202} />
      </>
    )
  }
  if (action === "merge")
    return (
      <>
        <Ground color="#e6e0ff" />
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${26 + i * 116 * t} 28)`} opacity={i ? t : 1}>
            <image href={art + "bloom.webp"} x={0} y={18} width={60} height={60} />
            <image href={art + "spring.webp"} x={45} y={3} width={51} height={65} />
            {i ? (
              <>
                <Selection x={-4} y={4} w={106} h={81} />
                <Badge x={24} y={-7} w={52}>
                  PNG
                </Badge>
              </>
            ) : (
              <>
                <Selection x={0} y={18} w={60} h={60} />
                <Selection x={45} y={3} w={51} h={65} />
              </>
            )}
          </g>
        ))}
        <Pointer p={p} x={70} y={95} dx={109} />
      </>
    )
  if (action === "reference")
    return (
      <>
        <Ground color={mint} />
        <rect x={21} y={18} width={218} height={31} rx="16" fill={paper} />
        <Search x={33} y={25} size={16} />
        <text x={58} y={39} fontSize={15}>
          3D loops
        </text>
        {["loop", "coil", "flux"].map((name, i) => {
          const k = i ? smooth(p, 0.34 + i * 0.08, 0.5 + i * 0.08) : 1
          return (
            <g key={name} opacity={k} transform={`translate(${22 + i * 75} ${60 + 11 * (1 - k)})`}>
              <rect width={65} height={65} rx={6} fill={[pink, lavender, lime][i]} />
              <image href={art + name + ".webp"} x={3} y={3} width={59} height={59} />
            </g>
          )
        })}
        <Pointer p={p} x={44} y={34} />
      </>
    )
  if (action === "save")
    return (
      <>
        <Ground color={lavender} />
        <rect x="23" y="17" width="89" height="110" fill={pink} />
        <text x={30} y={53} fontSize={33} letterSpacing="-2.2">
          Loop
        </text>
        <image href={art + "loop.webp"} x={31} y={50} width={72} height={72} />
        <ArrowDownToLine x={168} y={57} size={30} />
        <g transform={"translate(" + (29 + 114 * t) + " " + (49 - 27 * t) + ")"} opacity={t}>
          <rect width={80} height={100} rx={6} fill={paper} />
          <image href={art + "loop.webp"} x={7} y={7} width={66} height={66} />
          <FileImage x={32} y={76} size={16} />
        </g>
        <Pointer p={p} x={82} y={82} dx={78} dy={-15} />
      </>
    )
  if (action === "colors")
    return (
      <>
        <Ground color="#eeeaff" />
        <image href={art + "flux.webp"} x={10} y={13} width={129} height={121} />
        {["#352055", "#ec3862", "#fc7547", "#ffa92e"].map((color, i) => {
          const k = smooth(p, 0.32 + i * 0.07, 0.48 + i * 0.07)
          return (
            <rect
              key={i}
              x={145 + 40 * (i % 2)}
              y={33 + 42 * Math.floor(i / 2) + 12 * (1 - k)}
              width={35}
              height={35}
              rx="8"
              fill={color}
              opacity={k}
            />
          )
        })}
        <Pointer p={p} x={92} y={81} dx={50} dy={-15} />
      </>
    )
  if (action === "crop")
    return (
      <>
        <Ground color={pink} />
        <clipPath id={id}>
          <rect x={49} y={37} width={162} height={70} />
        </clipPath>
        <image href={art + "coil.webp"} x={22} y={-8} width={216} height={165} opacity={0.28 * (1 - t)} />
        <g clipPath={"url(#" + id + ")"}>
          <rect width="260" height="144" fill="#f8f1ff" />
          <image href={art + "coil.webp"} x={22} y={-8} width={216} height={165} />
        </g>
        <Selection x={31 + 18 * t} y={12 + 25 * t} w={198 - 36 * t} h={120 - 50 * t} />
        <Pointer p={p} x={226} y={126} dx={-16} dy={-25} />
      </>
    )
  if (action === "ocr")
    return (
      <>
        <Ground color={t > 0.65 ? paper : mint} />
        <rect x="32" y="24" width="196" height="96" rx="5" fill={orange} opacity={1 - t} />
        <text textAnchor="middle" x="130" y="90" fontSize="47" letterSpacing="-2.2">
          Seoul
        </text>
        <g opacity={t}>
          <Selection x={58} y={48} w={144} h={52} />
          <Type x={56} y={27} color={blue} size={16} />
          <rect width={2} height={44} x={191} y={52} fill={blue} />
        </g>
        <rect
          x={37 + 184 * smooth(p, 0.14, 0.56)}
          y={24}
          width={3}
          height={96}
          fill={blue}
          opacity={Math.sin(Math.PI * smooth(p, 0.1, 0.59))}
        />
        <Pointer p={p} x={179} y={88} />
      </>
    )
  const gif = action === "gif"
  const loop = Math.max(0, p - 0.31) * 2.6
  return (
    <>
      <Ground color={gif ? "#e5dcff" : "#cde8ff"} />
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width="16" height="16">
          <rect width="16" height="16" fill="#ffffff" />
          <path d="M0 0h8v8h-8z M8 8h8v8h-8z" fill="#e1e2e5" />
        </pattern>
      </defs>
      <rect x={48} y={15} width={164} height={97} rx={9} fill={gif ? "#feafc8" : "url(#" + id + ")"} />
      <g transform={"translate(" + (130 + Math.sin(loop * 6.28) * 27) + " 64) rotate(" + loop * 180 + ")"}>
        <image href={art + (gif ? "bloom" : "spring") + ".webp"} x={-39} y={-39} width="78" height="78" />
      </g>
      <rect x="50" y="121" width="160" height="4" rx="2" fill="#9f9eb0" />
      <rect x="50" y="121" width={160 * (loop % 1)} height="4" rx="2" fill={ink} />
      <circle cx={50 + 160 * (loop % 1)} cy="123" r="5" fill={ink} />
      <Badge x={160} y={19} w={66}>
        {p < 0.33 ? "MP4" : gif ? "GIF" : "APNG"}
      </Badge>
      <Pointer p={p} x={130} y={70} />
    </>
  )
}

const layerList = new Set(["unlock", "rename", "pin"])
const structure = new Set(["autolayout", "hidden", "guides", "comments", "skew", "swatches"])
const layout = new Set(["detach", "split", "pixel", "button", "round"])
const typography = new Set([
  "proof",
  "fix",
  "clear",
  "translate",
  "leading",
  "highlight",
  "selecttext",
  "textstyle",
])

export default function ActionArtwork({ action, p }: Time & { action: string }) {
  const id = "pg-" + useId().replace(/[^a-zA-Z0-9]/g, "")
  const Scene = layerList.has(action)
    ? LayerList
    : structure.has(action)
      ? StructureExample
      : layout.has(action)
        ? LayoutExample
        : typography.has(action)
          ? TypeExample
          : MediaExample
  return (
    <svg
      viewBox="0 0 260 144"
      className="pg-artwork"
      aria-hidden="true"
      fill={ink}
      fontWeight="700"
      fontFamily="Arial, sans-serif"
      letterSpacing="-.3"
    >
      <Scene action={action} p={p} id={id} />
    </svg>
  )
}
