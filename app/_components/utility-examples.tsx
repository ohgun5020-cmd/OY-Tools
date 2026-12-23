import {
  ArrowRight,
  Check,
  CornerDownRight,
  Image as ImageIcon,
  Pin,
  Pipette,
  Ruler,
  Search,
  Type,
  Zap,
} from "lucide-react"
import {
  Click,
  Ground,
  Pointer,
  Poster,
  Selection,
  blue,
  ink,
  lavender,
  lime,
  mint,
  paper,
  pink,
  smooth,
  violet,
  type SceneProps,
} from "./action-primitives"

function Rename({ p, labels }: SceneProps) {
  const { draft, demo } = labels
  const applied = smooth(p, 0.35, 0.6)
  return (
    <>
      <Ground color={mint} />
      <rect x="14" y="10" width="232" height="124" rx="10" fill={paper} />
      <Search x="25" y="20" size={16} />
      <text x="49" y="33" fontSize="14">
        {draft}
      </text>
      <ArrowRight x="119" y="19" size={18} />
      <text x="148" y="33" fontSize="14">
        {demo.final}
      </text>
      <rect x="207" y="16" width="30" height="24" rx="7" fill={applied > 0.5 ? lime : ink} />
      <Check x="214" y="20" size={16} strokeWidth={3} color={applied > 0.5 ? ink : paper} />
      {[ImageIcon, Type, ImageIcon].map((Icon, i) => {
        const checked = i < 2
        const t = checked ? smooth(p, 0.34 + i * 0.09, 0.54 + i * 0.09) : 0
        return (
          <g key={i} transform={`translate(21 ${46 + 28 * i})`}>
            <rect width="218" height="26" rx="5" fill={checked ? "#e8f0ff" : "#eeeee9"} />
            <rect width={218 * t} height="26" rx="5" fill="#dcf6bc" />
            <rect
              x="7"
              y="6"
              width="14"
              height="14"
              rx="3"
              fill={checked ? blue : paper}
              stroke={checked ? blue : "#ababaa"}
            />
            {checked && <Check x="8" y="7" size="12" color={paper} strokeWidth={3} />}
            <Icon x="32" y="5" size={16} />
            <text x={57} y={18} fontSize={14} fill={checked ? ink : "#656662"}>
              {t > 0.5 ? demo.final : draft}-0{i + 1}
            </text>
            {checked && <Check x="191" y="5" size={16} color="#287602" opacity={t} strokeWidth={3} />}
          </g>
        )
      })}
      <Click x={221} y={28} p={p} />
    </>
  )
}

function Guides({ p }: SceneProps) {
  const t = smooth(p, 0.33, 0.65)
  return (
    <>
      <Ground color="#ffe3cf" />
      <Poster x={36} y={20} side={104} tint={pink} />
      <Selection x={36} y={20} w={104} h={104} />
      <g stroke="#d42632" strokeWidth="1.6" opacity={1 - t}>
        {[49, 127].map((x) => (
          <path key={x} d={`M${x} 7 V${137 - 130 * t}`} />
        ))}
        {[36, 108].map((y) => (
          <path key={y} d={`M13 ${y} H${161 - 148 * t}`} />
        ))}
      </g>
      <g transform="translate(173 37)">
        <rect width={68} height={70} rx={12} fill={paper} />
        <Ruler x={21} y={8} size={25} />
        <rect x={6} y={38} width={56} height={26} rx={13} fill={t > 0.8 ? lime : ink} />
        <text x="34" y="56" fontSize={15} textAnchor="middle" fill={t > 0.8 ? ink : paper}>
          {t > 0.8 ? "4 → 0" : "× 4"}
        </text>
      </g>
      <Click x={213} y={91} p={p} />
    </>
  )
}

function Pixels({ p, labels }: SceneProps) {
  const t = smooth(p, 0.33, 0.64)
  // One grid cell is one enlarged pixel. Property fields track the same geometry.
  const values = [2.4, 1.3, 3.7, 2.6].map((n) => n + (Math.round(n) - n) * t)
  const [x, y, w, h] = values.map((n) => n * 16)
  return (
    <>
      <Ground color="#e2ecff" />
      <g transform="translate(12 16)">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${i * 16} 0v112`} stroke="#9ab2e1" />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M0 ${i * 16}h128`} stroke="#9ab2e1" />
        ))}
        <rect x={x} y={y} width={w} height={h} rx="3" fill={violet} />
        <Selection x={x} y={y} w={w} h={h} />
        <text x="70" y="100" fontSize={14} textAnchor="middle">
          1 px
        </text>
        <path d="M32 89v11m16-11v11m-16-5.5h16" stroke={ink} strokeWidth={1.7} />
      </g>
      <g transform="translate(156 16)">
        <rect width="92" height="112" rx="10" fill={paper} />
        {values.map((n, i) => (
          <g key={i} transform={`translate(6 ${6 + 26 * i})`}>
            <rect width="80" height="22" rx="5" fill={t === 1 ? "#def9b4" : "#efeff7"} />
            <text x="8" y="16" fontSize="13" fill="#50576b">
              {"XYWH"[i]}
            </text>
            <text x="68" y="17" textAnchor="end" fontSize="16">
              {String(Math.round(n * 10) / 10).replace(".", labels.demo.decimal)}
            </text>
          </g>
        ))}
      </g>
      <Click x={99} y={70} p={p} />
    </>
  )
}

function Skew({ p }: SceneProps) {
  const t = smooth(p, 0.27, 0.66)
  const angle = Math.round(-18 + t * 18)
  const handle = 47 + t * 65
  return (
    <>
      <Ground color={lavender} />
      <path d="M85 5v93m90-93v93" stroke={violet} strokeWidth="1.5" strokeDasharray="4 4" />
      <g transform={`translate(130 53) skewX(${angle})`}>
        <Poster x={-41} y={-41} side={82} />
        <Selection x={-41} y={-41} w={82} h={82} />
      </g>
      <g transform="translate(14 105)">
        <rect width="232" height="30" rx="15" fill={paper} />
        <path d="M16 8h12l-4 14H12z" fill="none" stroke={ink} strokeWidth="1.8" />
        <path d="M40 15h144" stroke="#bab8c6" strokeWidth="4" strokeLinecap="round" />
        <path d={`M47 15H${handle}`} stroke={blue} strokeWidth="4" />
        <circle cx={handle} cy="15" r="7" fill={blue} />
        <text x="209" y="20" fontSize="15" textAnchor="middle">
          {angle}°
        </text>
      </g>
      <g opacity={1 - smooth(p, 0.69, 0.8)}>
        <Pointer x={61} y={120} dx={65} p={p} at={0.24} />
      </g>
    </>
  )
}

function QuickAccess({ p, labels: { demo } }: SceneProps) {
  const t = smooth(p, 0.34, 0.64)
  return (
    <>
      <Ground color={pink} />
      <rect x="21" y="10" width="218" height="124" rx="11" fill={paper} />
      <Zap x="34" y="18" size={16} fill={ink} />
      <text x="56" y="31" fontSize="14">
        {demo.quick}
      </text>
      <rect x="30" y="39" width="200" height="34" rx="7" fill="#efefec" />
      <path d="M32 85h196" stroke="#d6d6d5" />
      {[false, true].map((copy) => (
        <g
          key={String(copy)}
          transform={`translate(30 ${copy ? 39 + 18 * (1 - t) : 93})`}
          opacity={copy ? smooth(t, 0.44, 0.76) : 1}
        >
          <rect width="200" height="34" rx="7" fill={copy ? lime : "#e6ddff"} />
          <Pipette x={10} y={8} size={18} />
          <text x={36} y={22} fontSize="15">
            {demo.pinTool}
          </text>
          <Pin x={171} y={8} size={18} fill={p > 0.32 ? ink : "none"} />
        </g>
      ))}
      <Click x={210} y={109} p={p} />
    </>
  )
}

function Comments({ p, labels: { demo } }: SceneProps) {
  const copied = smooth(p, 0.21, 0.34)
  const pasted = smooth(p, 0.57, 0.73)
  const move = smooth(p, 0.27, 0.56)
  return (
    <>
      <Ground color="#e7defe" />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${17 + 139 * i} 12)`}>
          <Poster x={0} y={0} side={87} tint={i ? mint : pink} />
          <Selection x={0} y={0} w={87} h={87} color={i === Number(move > 0.5) ? blue : "#827598"} />
          <g opacity={i ? pasted : 1}>
            <path d="M54 55a16 16 0 1 1 16 16H54Z" fill={blue} stroke="white" strokeWidth="1.5" />
            <CornerDownRight x={59} y={47} size={13} color="white" strokeWidth={2.6} />
            <text x={72} y={60} fontSize={13} fill={paper}>
              1
            </text>
          </g>
          <rect x={-2} y={96} width={91} height={25} rx={13} fill={(i ? pasted : copied) > 0.6 ? lime : ink} />
          <text x={43.5} y={113} textAnchor="middle" fill={(i ? pasted : copied) > 0.6 ? ink : paper} fontSize={14}>
            {i ? demo.paste : demo.copy}
          </text>
        </g>
      ))}
      <ArrowRight x={117} y={44} size={24} opacity={0.3 + copied * 0.7} />
      <g opacity={1 - smooth(p, 0.63, 0.75)}>
        <Pointer x={65 + 139 * move} y={120 - 27 * Math.sin(move * Math.PI)} p={p} at={0.21} />
        <circle cx={204} cy={120} r={16 * pasted} stroke={ink} strokeWidth={1.5} fill="none" opacity={1 - pasted} />
      </g>
    </>
  )
}

export const utilityScenes = {
  rename: Rename,
  guides: Guides,
  pixel: Pixels,
  skew: Skew,
  pin: QuickAccess,
  comments: Comments,
}
