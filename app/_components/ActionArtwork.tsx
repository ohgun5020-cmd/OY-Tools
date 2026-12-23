import { useId, type ReactNode } from "react"
import type catalog from "./feature-catalog.json"
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowRight,
  Check,
  Columns2,
  Component,
  Diamond,
  Eye,
  EyeOff,
  FileImage,
  Frame,
  Image as ImageIcon,
  LockKeyhole,
  LockKeyholeOpen,
  MessageSquare,
  Pin,
  Rows2,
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

type Labels = typeof catalog.ko.artwork
type FrameAction = "unlock" | "detach" | "autolayout" | "hidden"
type FrameContent = { t: number; labels: Labels }

// Keep one selection around the parent. The pointer runs the command once,
// even when the layers are nested or more than one item changes.
function FrameExample({ action, p, labels }: Time & { action: FrameAction; labels: Labels }) {
  const demo = labels[action]
  const t = smooth(p, 0.34, 0.62)
  const done = t > 0.88
  const color = action === "hidden" ? "#ffe0c5" : action === "detach" ? "#e5dcff" : lavender
  const Parent = action === "autolayout" && t < 0.5 ? Columns2 : Frame
  const inset = action === "hidden" ? 16 * t : 0
  return (
    <>
      <Ground color={color} />
      <Parent x={19} y={12} size={17} />
      <text x={41} y={26} fontSize={14}>{labels.frame}</text>
      <rect x={128} y={7} width={114} height={26} rx={13} fill={done ? lime : ink} />
      {done && <Check x={136} y={12} size={16} strokeWidth={3} />}
      <text
        x={done ? 193 : 185}
        y={25}
        fontSize={13}
        fontFamily="Pretendard, Arial, sans-serif"
        textAnchor="middle"
        fill={done ? ink : paper}
      >
        {done ? demo.result : demo.command}
      </text>
      <g transform="translate(19 40)">
        <rect y={inset} width={222} height={92 - 2 * inset} fill={paper} />
        {action === "unlock" && <UnlockLayers t={t} labels={labels} />}
        {action === "detach" && <DetachCard t={t} labels={labels} />}
        {action === "autolayout" && <NestedLayout t={t} labels={labels} />}
        {action === "hidden" && <HiddenLayers t={t} labels={labels} />}
        <Selection x={0} y={inset} w={222} h={92 - 2 * inset} />
      </g>
      <g opacity={1 - smooth(p, 0.38, 0.54)}>
        <Pointer x={217} y={26} p={p} />
      </g>
    </>
  )
}

function UnlockLayers({ t, labels }: FrameContent) {
  const Lock = t < 0.42 ? LockKeyhole : LockKeyholeOpen
  return (
    <>
      {[Type, ImageIcon, Frame].map((Icon, i) => (
        <g key={i} transform={"translate(5 " + (4 + i * 29) + ")"}>
          <rect width={212} height={26} rx={5} fill="#fff0e8" />
          <rect width={212} height={26} rx={5} fill="#e1f7c9" opacity={t} />
          <Icon x={10} y={5} size={16} />
          <text x={35} y={18} fontSize={15}>{[labels.headline, labels.image, labels.button][i]}</text>
          <g transform={"translate(191 13) scale(" + (1 + 0.26 * Math.sin(t * Math.PI)) + ")"}>
            <Lock x={-9} y={-9} size={18} color={t < 0.42 ? "#af421b" : "#266606"} strokeWidth={2.4} />
          </g>
        </g>
      ))}
    </>
  )
}

function DetachCard({ t, labels }: FrameContent) {
  const Card = t < 0.3 ? Component : Frame
  const Child = t < 0.58 ? Diamond : Frame
  const outline = t < 0.58 ? violet : blue
  return (
    <g>
      <Card x={11} y={7} size={19} color={t < 0.3 ? violet : blue} />
      <text x={36} y={22} fontSize={15}>{labels.card}</text>
      {[pink, ink].map((color, i) => (
        <g key={color} transform={"translate(" + (12 + i * 104) + " 33)"}>
          <rect width={94} height={48} rx={7} fill={color} />
          <rect width={94} height={48} rx={7} stroke={outline} strokeWidth={1.8} fill="none" />
          <rect x={7} y={12} width={24} height={24} rx={5} fill={paper} />
          <Child x={10} y={15} size={18} color={outline} strokeWidth={2.4} />
          <text x={62} y={29} textAnchor="middle" fontSize={15} fill={i ? lime : ink}>{i ? labels.buy : labels.live}</text>
        </g>
      ))}
    </g>
  )
}

function NestedLayout({ t, labels }: FrameContent) {
  const Row = t < 0.5 ? Rows2 : Frame
  return (
    <g>
      {[pink, mint].map((color, i) => (
        <g key={color} transform={"translate(" + (10 + 118 * i) + " 9)"}>
          <rect width={84} height={74} fill={color} rx={6} />
          <Row x={7} y={7} size={16} />
          <text x={29} y={20} fontSize={15}>{i ? labels.live : "Loop"}</text>
          <rect x={8} y={45} width={68} height={21} fill={ink} rx={11} />
          <path d="M32 55.5h20m-5-5 5 5-5 5" fill="none" stroke={paper} strokeWidth={1.7} />
          <g opacity={1 - t} stroke={violet} strokeWidth={1.6} fill="none">
            <rect width={84} height={74} strokeDasharray="4 3" rx={6} />
            <path d="M42 26v16m-4-12 4-4 4 4m-8 8 4 4 4-4" />
          </g>
        </g>
      ))}
      <path d="M100 46h22m-5-5 5 5-5 5m-12 0-5-5 5-5" fill="none" stroke={violet} strokeWidth={1.8} opacity={1 - t} />
    </g>
  )
}

function HiddenLayers({ t, labels }: FrameContent) {
  const fade = smooth(t, 0, 0.55)
  const move = smooth(t, 0.38, 1)
  return (
    <>
      {[labels.poster, labels.draft + " 01", labels.draft + " 02", labels.image].map((name, i) => {
        const hidden = i === 1 || i === 2
        const Visibility = hidden ? EyeOff : Eye
        const y = 13 + 22 * i + (hidden ? 0 : i === 0 ? 19 : -19) * move
        return (
          <g key={name} transform={"translate(0 " + y + ")"} opacity={hidden ? 1 - fade : 1}>
            {hidden && <rect x={5} y={-10} width={212} height={20} fill="#ffe1d6" rx={4} />}
            <rect x={15} y={-8} width={16} height={16} rx={4} fill={[pink, "#c6bfbb", "#c6bfbb", mint][i]} />
            <text x={41} y={5} fontSize={14} fill={hidden ? "#7b5242" : ink}>{name}</text>
            <Visibility x={187} y={-9} size={18} color={hidden ? "#b73616" : ink} />
          </g>
        )
      })}
    </>
  )
}

function SplitFrame({ p, labels }: Time & { labels: Labels }) {
  const split = smooth(p, 0.32, 0.69)
  const spacing = smooth(p, 0.54, 0.72)
  const cuts = smooth(p, 0.04, 0.25) - smooth(p, 0.4, 0.64)
  const sections = [pink, ink, lavender].map((color, i) => (
    <g key={color}>
      <rect width={58} height={34} fill={color} />
      {i === 0 ? (
        <text x={7} y={23} fontSize={19} letterSpacing={-1}>Loop</text>
      ) : (
        <image href={art + (i === 1 ? "loop" : "spring") + ".webp"} x={13} y={1} width={32} height={32} />
      )}
    </g>
  ))
  return (
    <>
      <Ground color={mint} />
      <g opacity={1 - smooth(p, 0.28, 0.42)}>
        <rect x={149} y={58} width={78} height={30} rx={8} fill={ink} />
        <AlertTriangle x={156} y={64} size={18} color="#ffd265" />
        <text x={180} y={79} fontSize={16} fill={paper}>PSD</text>
      </g>
      <g transform={"translate(" + (51 * (1 - split)) + " 0)"}>
        <text x={49} y={20} textAnchor="middle" fontSize={15}>{labels.originalHeight}</text>
        {sections.map((section, i) => (
          <g key={i} transform={"translate(20 " + (29 + 34 * i) + ")"}>{section}</g>
        ))}
        <g opacity={1 - split}><Selection x={20} y={29} w={58} h={102} /></g>
        <path d="M10 63h78M10 97h78" stroke="#fc452d" strokeWidth={2} strokeDasharray="5 3" opacity={cuts} />
      </g>
      <ArrowRight x={84} y={63} size={24} opacity={spacing} />
      {sections.map((section, i) => {
        const x = 71 + 43 * split
        const y = 29 + 34 * i + (10 * i - 19) * spacing
        return (
          <g key={i} transform={"translate(" + x + " " + y + ")"} opacity={smooth(p, 0.47, 0.57)}>
            {section}
            <Selection x={0} y={0} w={58} h={34} />
            <text x={69} y={22} fontSize={15} opacity={smooth(p, 0.57, 0.72)}>{labels.partHeight}</text>
          </g>
        )
      })}
      <g opacity={1 - smooth(p, 0.36, 0.48)}>
        <Pointer x={126} y={63} p={p} />
      </g>
    </>
  )
}

function LayerList({ action, p }: Time & { action: string }) {
  const pin = action === "pin"
  const move = smooth(p, 0.34, 0.67)
  const icons = pin ? [SlidersHorizontal, Type, Wand2] : [Frame, Type, ImageIcon]
  const labels = ["Align", "Type", "Sharpen"]
  return (
    <>
      <Ground color={pin ? mint : pink} />
      <rect x="33" y="14" width="194" height="116" rx="12" fill={paper} />
      {icons.map((Icon, i) => {
        const y = 20 + i * 35 + (pin ? move * (i === 2 ? -70 : 35) : 0)
        const hit = smooth(p, 0.33 + i * 0.09, 0.48 + i * 0.09)
        const selected = pin && i === 2
        return (
          <g key={i} transform={"translate(40 " + y + ")"}>
            <rect width="180" height="34" fill={selected ? ink : hit > 0.45 && !pin ? "#e2f5ce" : paper} rx="7" />
            <Icon x={10} y={9} width="16" height="16" color={selected ? lime : ink} />
            <text x={36} y={22} fontSize={15} fill={selected ? paper : ink}>
              {pin ? labels[i] : (hit > 0.5 ? "Loop 0" : "Frame 0") + (i + 1)}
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
            ) : (
              <Check x={148} y={9} width={16} height={16} opacity={hit} />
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
  return <SwatchesExample p={p} />
}

function ButtonExample({ p, labels }: Time & { labels: Labels }) {
  // Each sample uses the rendered bounds of its localized text plus the plugin’s padding.
  const buttons = [labels.smallButton, labels.largeButton]
  return (
    <>
      <Ground color={orange} />
      {buttons.map(({ label, width, height }, i) => {
        const size = i === 0 ? 14 : 18
        const t = smooth(p, 0.33 + i * 0.06, 0.6 + i * 0.06)
        const w = Math.round(112 + (width - 112) * t)
        const h = Math.round(26 + (height - 26) * t)
        return (
          <g key={label} transform={`translate(94 ${39 + 61 * i})`} textAnchor="middle">
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={lime} />
            <text y={size * 0.36} fontSize={size} letterSpacing="0">
              {label}
            </text>
            <Selection x={-w / 2} y={-h / 2} w={w} h={h} />
            <text x={121} y={-6} fontSize={14}>{size} px</text>
            <Badge x={85} y={1} w={72}>{w} × {h}</Badge>
          </g>
        )
      })}
      <Pointer x={149} y={52} p={p} />
    </>
  )
}

function RadiusExample({ p }: Time) {
  // All three shapes use the same scale. Auto also accounts for aspect ratio above 96 px.
  const shapes = [
    { x: 39, w: 120, h: 80, r: 20, color: blue },
    { x: 103, w: 120, h: 120, r: 30, color: ink },
    { x: 194, w: 240, h: 120, r: 26, color: violet },
  ]
  return (
    <>
      <Ground color="#f6eacf" />
      {shapes.map(({ x, w, h, r, color }, i) => {
        const radius = Math.round(r * smooth(p, 0.33 + i * 0.05, 0.57 + i * 0.05))
        return (
          <g key={x} transform={`translate(${x} 68)`} textAnchor="middle">
            <text y={-41} fontSize={13}>{w}×{h}</text>
            <rect transform="scale(.45)" x={-w / 2} y={-h / 2} width={w} height={h} rx={radius} fill={color} />
            <Badge x={-25} y={36} w={50}>R{radius}</Badge>
          </g>
        )
      })}
      <Pointer x={121} y={48} p={p} />
    </>
  )
}

function SwatchesExample({ p }: Time) {
  const common = "#6742D9"
  const merge = smooth(p, 0.33, 0.66)
  return (
    <>
      <Ground color={paper} />
      {["#5C38D1", common, "#724ADD"].map((hex, i) => {
        const x = 50 + i * 80
        return (
          <g key={hex} textAnchor="middle">
            <rect x={x - 36} y={14} width={72} height={34} rx={8} fill={hex} />
            <text x={x} y={37} fontSize={16} fill="white">×{[2, 8, 3][i]}</text>
            <text x={x} y={65} fontSize={14}>{hex}</text>
            <path
              d={`M${x} 72 V76 Q${x} 83 ${(x + 130) / 2} 83 T130 94`}
              stroke={common}
              strokeWidth={2}
              fill="none"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - merge}
            />
          </g>
        )
      })}
      <g opacity={smooth(p, 0.57, 0.71)} transform={`translate(0 ${8 * (1 - merge)})`}>
        <rect x={47} y={94} width={166} height={35} rx={9} fill={common} />
        <text x={84} y={117} fill={lime} fontSize={17} textAnchor="middle">3 → 1</text>
        <text x={159} y={117} fill="white" fontSize={18} textAnchor="middle">{common}</text>
      </g>
      <Pointer x={151} y={33} p={p} />
    </>
  )
}

function LayoutExample({ action, p, labels }: Time & { action: string; labels: Labels }) {
  const t = smooth(p, 0.34, 0.69)
  if (action === "split") return <SplitFrame p={p} labels={labels} />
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
  return action === "button" ? <ButtonExample p={p} labels={labels} /> : <RadiusExample p={p} />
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

const layerList = new Set(["rename", "pin"])
const structure = new Set(["guides", "comments", "skew", "swatches"])
const layout = new Set(["split", "pixel", "button", "round"])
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

type ArtworkProps = Time & { action: string; labels: Labels }

function Scene({ action, p, labels, id }: ArtworkProps & { id: string }) {
  if (action === "unlock" || action === "detach" || action === "autolayout" || action === "hidden") {
    return <FrameExample action={action} p={p} labels={labels} />
  }
  if (layerList.has(action)) return <LayerList action={action} p={p} />
  if (structure.has(action)) return <StructureExample action={action} p={p} />
  if (layout.has(action)) return <LayoutExample action={action} p={p} labels={labels} />
  if (typography.has(action)) return <TypeExample action={action} p={p} />
  return <MediaExample action={action} p={p} id={id} />
}

export default function ActionArtwork(props: ArtworkProps) {
  const id = "pg-" + useId().replace(/[^a-zA-Z0-9]/g, "")
  return (
    <svg
      viewBox="0 0 260 144"
      className="pg-artwork"
      aria-hidden="true"
      fill={ink}
      fontWeight="700"
      fontFamily="Arial, Pretendard, Yu Gothic, sans-serif"
      letterSpacing="-.3"
    >
      <Scene {...props} id={id} />
    </svg>
  )
}
