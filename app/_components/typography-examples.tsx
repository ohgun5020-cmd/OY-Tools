import {
  ArrowDownUp,
  ArrowRight,
  Check,
  Highlighter,
  Languages,
  MessageSquareText,
  PenLine,
  SpellCheck,
  Strikethrough,
  Trash2,
  Type,
  Underline,
} from "lucide-react"
import {
  Badge,
  Click,
  Ground,
  Pointer,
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

// Each command uses the same ticket label. Checking preserves the typo, fixing
// changes the text node, and clearing removes only the resulting annotation.
function Spelling({ action, labels: { demo }, p }: SceneProps) {
  const check = action === "proof"
  const clear = action === "clear"
  const t = smooth(p, 0.33, 0.62)
  const mark = clear ? 1 - t : t
  const corrected = clear || (!check && t > 0.5)
  const Icon = check ? SpellCheck : clear ? Trash2 : PenLine
  const word = corrected ? demo.correct : demo.typo
  const title = clear ? (t > 0.8 ? demo.cleared : demo.clear) : check ? demo.review : demo.corrected
  const color = check ? "#a72d18" : "#255f1f"
  return (
    <>
      <Ground color={check ? "#ffdfc2" : clear ? lavender : mint} />
      <rect x={17} y={12} width={226} height={120} rx={10} fill={paper} />
      <text x={30} y={40} fontSize={21} letterSpacing="-1.2">
        Loop
      </text>
      <g transform="translate(91 20)">
        <rect width="142" height="26" rx="13" fill={t > 0.8 ? lime : ink} />
        <Icon x={9} y={5} size={16} color={t > 0.8 ? ink : paper} />
        <text x="81" y="18" fontSize="13" fill={t > 0.8 ? ink : paper} textAnchor="middle">
          {!check && !clear && t < 0.8 ? demo.fix : title}
        </text>
      </g>
      <g transform={`translate(130 ${87 - 14 * mark})`}>
        <rect x={-93} y={-21} width={186} height={38} rx="6" fill={check ? "#ffdcd4" : "#e1fac8"} opacity={mark} />
        <text fontSize={25} textAnchor="middle" y={6} fill={check && mark > 0.7 ? color : ink}>
          {word}
        </text>
        <Selection x={-93} y={-21} w={186} h={38} />
      </g>
      <g transform={`translate(35 ${100 + 10 * (1 - mark)})`} opacity={mark}>
        <MessageSquareText x={0} y={2} size={18} color={color} />
        <text
          x={63}
          y={17}
          fontSize={14}
          textAnchor="middle"
          fill={check ? ink : "#777570"}
          textDecoration={check ? "none" : "line-through"}
        >
          {demo.typo}
        </text>
        <ArrowRight x={101} y={4} size={15} color={color} />
        <text x={155} y={17} fontSize={14} textAnchor="middle" fill={color}>
          {demo.correct}
        </text>
      </g>
      <Click x={211} y={36} p={p} />
    </>
  )
}

function Translate({ p, labels: { demo } }: SceneProps) {
  const t = smooth(p, 0.35, 0.63)
  return (
    <>
      <Ground color={mint} />
      <g transform="translate(47 9)">
        <rect width="166" height="28" rx="14" fill={ink} />
        <Languages x={10} y={5} size={18} color={paper} />
        <text x={52} y={19} fontSize={14} textAnchor="middle" fill={paper}>
          {demo.source}
        </text>
        <ArrowRight x={76} y={5} size={18} color={paper} />
        <rect x={101} y={3} width={61} height={22} rx={11} fill={t > 0 ? lime : paper} />
        <text x={131} y={19} fontSize={14} textAnchor="middle">
          {demo.target}
        </text>
      </g>
      <g transform="translate(18 47)">
        <rect width={224} height={84} fill={paper} />
        <image href={art + "spring.webp"} x={145} y={6} width={76} height={72} />
        <text x="11" y="30" fontSize="18" letterSpacing="-.65" opacity={Math.abs(1 - 2 * t)}>
          {t < 0.5 ? demo.sourceTitle : demo.show}
        </text>
        <rect x="11" y="43" width="115" height="30" rx="15" fill={ink} />
        <text x="68.5" y="63" fontSize="15" fill={lime} textAnchor="middle" opacity={Math.abs(1 - 2 * t)}>
          {t < 0.5 ? demo.sourceButton : demo.book}
        </text>
        <Selection x={0} y={0} w={224} h={84} />
      </g>
      <Click x={181} y={27} p={p} />
    </>
  )
}

function Leading({ p, labels: { demo } }: SceneProps) {
  // At 16 px all five sample scripts resolve to a 24 px line height.
  const t = smooth(p, 0.32, 0.64)
  const height = 17 + 7 * t
  return (
    <>
      <Ground color="#dbe8ff" />
      <rect x={16} y={12} width={228} height={120} rx="11" fill={paper} />
      <Type x={28} y={23} size={16} />
      <text x="48" y="37" fontSize={15}>
        16 px
      </text>
      <g transform="translate(108 19)">
        <rect width="124" height="26" rx="13" fill={t > 0.75 ? lime : ink} />
        <ArrowDownUp x={9} y={5} size={16} color={t > 0.75 ? ink : paper} />
        <text x={74} y={18} fontSize="14" fill={t > 0.75 ? ink : paper} textAnchor="middle">
          {t > 0.75 ? "17 → 24 px" : "17 px"}
        </text>
      </g>
      {[demo.show, demo.day, demo.place].map((line, i) => {
        const y = 91 + height * (i - 1)
        return (
          <g key={i}>
            <text x="30" y={y} fontSize="16">
              {line}
            </text>
            <path d={`M27 ${y + 3}h202`} stroke={blue} opacity=".46" strokeDasharray="3 2" />
            {i < 2 && (
              <path d={`M212 ${y + 3}h10m-5 0v${height}m-5 0h10`} fill="none" stroke={blue} strokeWidth={1.7} />
            )}
          </g>
        )
      })}
      <Click x={194} y={34} p={p} />
    </>
  )
}

function Highlight({ p, labels: { demo } }: SceneProps) {
  const width = demo.bounds.discount
  const left = 130 - width / 2
  const selected = smooth(p, 0.2, 0.48)
  const applied = smooth(p, 0.58, 0.69)
  const toTool = smooth(p, 0.48, 0.58)
  return (
    <>
      <Ground color={pink} />
      <rect x="18" y="13" width="224" height="118" rx="10" fill={paper} />
      <g textAnchor="middle">
        <text x={130} y={42} fontSize="21">
          {demo.offer}
        </text>
        <rect
          x={left}
          y={52}
          width={width * selected}
          height={30}
          rx={4 * applied}
          fill={applied > 0.3 ? lime : "#a8caff"}
        />
        <text x={130} y={74} fontSize="20" letterSpacing="-.7">
          {demo.discount}
        </text>
      </g>
      <g transform="translate(69 92)">
        <rect width={122} height={30} rx={15} fill={ink} />
        <rect x={5} y={4} width="34" height="22" rx="11" fill={lime} opacity={applied} />
        <Highlighter x={14} y={7} size={16} color={applied > 0.5 ? ink : lime} />
        <Underline x={53} y={7} size={16} color={paper} />
        <Strikethrough x={92} y={7} size={16} color={paper} />
      </g>
      <g opacity={1 - smooth(p, 0.63, 0.75)}>
        <Pointer x={left + width * selected - (left + width - 91) * toTool} y={67 + 40 * toTool} p={p} at={0.2} />
      </g>
    </>
  )
}

function Styles({ p, labels: { demo } }: SceneProps) {
  const t = smooth(p, 0.33, 0.59)
  const number = (value: number) => String(value).replace(".", demo.decimal)
  return (
    <>
      <Ground color={lavender} />
      <rect x="16" y="11" width="228" height="122" fill={paper} rx="11" />
      <Type x="87" y="18" size="17" />
      <ArrowDownUp x="148" y="18" size="17" />
      <rect x="207" y="19" width="15" height="15" fill={ink} rx="4" />
      {[0, 1, 2].map((i) => {
        const off = i === 1 && t < 0.5
        const color = off ? "#24243F" : "#222240"
        return (
          <g key={i} transform={`translate(24 ${41 + 29 * i})`}>
            <rect width="212" height="26" rx="5" fill={off ? "#ffdac5" : t > 0.7 ? "#e0f9cd" : "#eeeef5"} />
            <text x="23" y="19" fontSize={off ? 15.9 : 16} fill={color} textAnchor="middle">
              Aa
            </text>
            <text x="71" y="19" fontSize="16" textAnchor="middle">
              {number(off ? 15.9 : 16)}
            </text>
            <text x="133" y="19" fontSize="16" textAnchor="middle">
              {number(off ? 24.2 : 24)}
            </text>
            <rect x="182" y="5" width="17" height="16" rx={4} fill={color} />
            <Check x={43} y={6} size={14} color="#216402" opacity={t} strokeWidth={3} />
          </g>
        )
      })}
      <Click x={125} y={85} p={p} />
    </>
  )
}

function SelectText({ p, labels: { demo } }: SceneProps) {
  const t = smooth(p, 0.32, 0.55)
  return (
    <>
      <Ground color={orange} />
      <g transform="translate(17 18)">
        <rect width="226" height="108" fill={paper} />
        <text x={12} y={28} fontSize={20} letterSpacing="-.8">
          {demo.show}
        </text>
        <text x={12} y={54} fontSize={14}>
          {demo.day}
        </text>
        <rect x={10} y={69} width={112} height={30} fill={ink} rx={15} />
        <text x={66} y={89} textAnchor="middle" fill={paper} fontSize={14}>
          {demo.book}
        </text>
        <image href={art + "loop.webp"} x={138} y={25} width={85} height={85} />
        <g opacity={1 - t}>
          <Selection x={0} y={0} w={226} h={108} />
        </g>
        <g opacity={t}>
          <Selection x={9} y={9} w={demo.bounds.show} h={24} />
          <Selection x={9} y={40} w={demo.bounds.day} h={18} />
          <Selection x={66 - demo.bounds.book / 2} y={75} w={demo.bounds.book} h={18} />
        </g>
      </g>
      <Badge x={178} y={8} w={59}>
        {t > 0.5 ? "T × 3" : "T"}
      </Badge>
      <Click x={203} y={22} p={p} />
    </>
  )
}

export const typographyScenes = {
  proof: Spelling,
  fix: Spelling,
  clear: Spelling,
  translate: Translate,
  leading: Leading,
  highlight: Highlight,
  textstyle: Styles,
  selecttext: SelectText,
}
