import type { ReactNode } from "react"
import type catalog from "./feature-catalog.json"

export const ink = "#141518"
export const blue = "#146dff"
export const violet = "#8045ea"
export const paper = "#fffef7"
export const lime = "#bbff40"
export const pink = "#ffb9d2"
export const lavender = "#c3b5ff"
export const mint = "#abefcf"
export const orange = "#ffac79"
export const art = "/assets/piger/"
export const smooth = (p: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export type Time = { p: number }
export type Point = { x: number; y: number }
export type Rect = Point & { w: number; h: number }

// Shared timeline for each small, independent example. One beat for the click,
// one for the change, and a hold long enough to read the result.
export function Pointer({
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

export function Selection({ x, y, w, h, color = blue }: Rect & { color?: string }) {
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

export function Badge({ x, y, w, children }: Point & { w: number; children: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={22} rx={11} fill={ink} />
      <text x={x + w / 2} y={y + 15} fontSize="12" textAnchor="middle" fill={paper}>
        {children}
      </text>
    </g>
  )
}

export function Ground({ color }: { color: string }) {
  return <rect width="260" height="144" fill={color} />
}

export type Labels = typeof catalog.ko.artwork

export type SceneProps = Time & { action: string; labels: Labels; id: string }

// The cursor leaves as soon as a single click takes effect, so the result stays legible.
export function Click({ x, y, p, at = 0.32 }: Point & Time & { at?: number }) {
  return (
    <g opacity={1 - smooth(p, at + 0.05, at + 0.19)}>
      <Pointer x={x} y={y} p={p} at={at} />
    </g>
  )
}

export function Poster({ x, y, side, tint = ink }: Point & { side: number; tint?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${side / 100})`}>
      <rect width="100" height="100" fill={tint} />
      <image href={art + "loop.webp"} x={28} y={26} width={70} height={70} />
      <text x={7} y={25} fontSize={24} letterSpacing="-1" fill={tint === ink ? paper : ink}>
        Loop
      </text>
      <path d="M8 83h23m-7-7 7 7-7 7" stroke={tint === ink ? lime : ink} strokeWidth={3} fill="none" />
    </g>
  )
}
