import { useId, type ComponentType } from "react"
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Columns2,
  Component,
  Diamond,
  Eye,
  EyeOff,
  Frame,
  Image as ImageIcon,
  LockKeyhole,
  LockKeyholeOpen,
  Rows2,
  Type,
} from "lucide-react"
import {
  Badge, Ground, Pointer, Selection, art, blue, ink, lavender, lime, mint, orange, paper, pink, smooth, violet,
  type Labels, type SceneProps, type Time,
} from "./action-primitives"
import { utilityScenes } from "./utility-examples"
import { typographyScenes } from "./typography-examples"
import { mediaScenes } from "./media-examples"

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

const scenes: Record<string, ComponentType<SceneProps>> = {
  split: SplitFrame,
  button: ButtonExample,
  round: RadiusExample,
  swatches: SwatchesExample,
  ...utilityScenes,
  ...typographyScenes,
  ...mediaScenes,
}

function Scene(props: SceneProps) {
  const { action, p, labels } = props
  if (action === "unlock" || action === "detach" || action === "autolayout" || action === "hidden") {
    return <FrameExample action={action} p={p} labels={labels} />
  }
  const Demo = scenes[action]
  return Demo ? <Demo {...props} /> : null
}

export default function ActionArtwork(props: Omit<SceneProps, "id">) {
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
