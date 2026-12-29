"use client"

import { useState } from "react"
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Eye, EyeOff, Import, X } from "lucide-react"
import { FIGMA_PLUGIN_URL } from "@/lib/links"
import type { Guide, FormatName } from "./format-copy"
import type { LandingCopy } from "./landing-copy"
import type catalog from "./feature-catalog.json"
import Modal from "./Modal"
import { AppLogo } from "./ConversionDemo"
import { posterCopy } from "./handoff-copy"
import type { LocaleCode } from "@/lib/seo"

type Poster = ReturnType<typeof posterCopy>

const formats: FormatName[] = ["PSD", "AI", "EPS", "PDF", "PPTX", "SVG"]
const examples = { PSD: "Loop", AI: "Orbit", EPS: "Spin", PDF: "Edition", PPTX: "Series", SVG: "Spark" }
const colors = ["#7047FF", "#FF633C", "#009D79", "#191A17"]
const posters = [
  { name: "Loop", bg: "#ffb9d2", asset: "loop" },
  { name: "Flux", bg: "#bbff40", asset: "flux" },
  { name: "Coil", bg: "#bdafff", asset: "coil" },
]

function LayerExample({ guide: g, art }: { guide: Guide; art: Poster }) {
  const [layers, setLayers] = useState([true, true, true])
  return (
    <>
      <div
        className="fi-poster"
        aria-hidden="true"
        style={{ backgroundColor: layers[2] ? "#ffb9d2" : "transparent" }}
      >
        {layers[0] && (
          <>
            <strong>
              Loop<sup>®</sup>
            </strong>
            <small>
              {art.location} <span>{art.dates}</span>
            </small>
          </>
        )}
        {layers[1] && <img src="/assets/piger/loop.webp" alt="" />}
      </div>
      <div className="fi-controls fi-layer-controls" role="group" aria-label={g.toggle}>
        {g.layers.map((label, i) => (
          <button
            key={label}
            aria-pressed={layers[i]}
            onClick={() => setLayers((prev) => prev.map((on, n) => (i === n ? !on : on)))}
          >
            {layers[i] ? <Eye /> : <EyeOff />}
            {label}
          </button>
        ))}
      </div>
    </>
  )
}

function VectorExample({ format, guide: g }: { format: "SVG" | "AI" | "EPS"; guide: Guide }) {
  const [index, setIndex] = useState(format === "AI" ? 1 : format === "EPS" ? 3 : 0)
  return (
    <>
      <div className="fi-vector" aria-hidden="true">
        <svg viewBox="0 0 240 240" fill={colors[index]}>
          {format === "SVG" ? (
            <>
              <path d="M120 0 C131 82 158 109 240 120 C158 131 131 158 120 240 C109 158 82 131 0 120 C82 109 109 82 120 0Z" />
              <path
                d="M120 0L131 82 M240 120L158 109 M0 120L82 131 M120 240L109 158"
                stroke="#1275ff"
                fill="none"
              />
              {[
                [131, 82],
                [158, 109],
                [82, 131],
                [109, 158],
              ].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="3.5" fill="#fff" stroke="#1275ff" strokeWidth="2" />
              ))}
            </>
          ) : format === "AI" ? (
            Array.from({ length: 14 }, (_, i) => (
              <ellipse
                key={i}
                cx="120"
                cy="66"
                rx="22"
                ry="63"
                transform={"rotate(" + (i * 360) / 14 + " 120 120)"}
                stroke="#f6f5ef"
                strokeWidth="1.5"
              />
            ))
          ) : (
            Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                d="M120 0C120 46 138 79 158.97 97.5A45 45 0 0 1 164.02 110.64C149.8 86.57 142.87 49.62 157.08 5.87A120 120 0 0 0 120 0Z"
                transform={"rotate(" + i * 30 + " 120 120)"}
              />
            ))
          )}
        </svg>
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="fi-controls fi-colors" role="group" aria-label={g.color}>
        {colors.map((color, i) => (
          <button
            key={color}
            aria-label={color}
            title={color}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            <span style={{ backgroundColor: color }}>{i === index && <Check />}</span>
          </button>
        ))}
      </div>
    </>
  )
}

function PageExample({ slides, guide: g, art }: { slides: boolean; guide: Guide; art: Poster }) {
  const [index, setIndex] = useState(0)
  const p = posters[index]
  return (
    <>
      <div
        key={p.name}
        className={"fi-page " + (slides ? "fi-slide" : "")}
        style={{ backgroundColor: p.bg }}
        aria-hidden="true"
      >
        <small>
          PIGER® <span>0{index + 1} / 03</span>
        </small>
        <strong>{p.name}</strong>
        <img src={"/assets/piger/" + p.asset + ".webp"} alt="" />
        <small>
          {art.location} <span>{art.dates}</span>
        </small>
      </div>
      <div className="fi-controls fi-pages">
        <button aria-label={g.prev} onClick={() => setIndex((index + 2) % 3)}>
          <ChevronLeft />
        </button>
        <span aria-live="polite">0{index + 1} / 03</span>
        <button aria-label={g.next} onClick={() => setIndex((index + 1) % 3)}>
          <ChevronRight />
        </button>
      </div>
    </>
  )
}

type Props = { locale: LocaleCode; t: LandingCopy; guide: Guide; catalog: typeof catalog.ko }
export default function FormatGuide({ locale, t, guide: g, catalog }: Props) {
  const art = posterCopy(locale)
  const [active, select] = useState<FormatName | null>(null)
  const close = () => select(null)
  return (
    <>
      <section className="pg-formats" id="formats" aria-label={g.title}>
        <div className="pg-container">
          <button className="fi-intro" onClick={() => select("PSD")} aria-haspopup="dialog">
            <strong>
              <Import />
              {t.importLead}
            </strong>
          </button>
          <div className="fi-options">
            {formats.map((k) => (
              <button key={k} aria-haspopup="dialog" onClick={() => select(k)}>
                {k}
              </button>
            ))}
          </div>
        </div>
      </section>
      {active && (
        <Modal title={g.title} className="fi-dialog" dismiss={close}>
          <header>
            <h2>
              <Import />
              {g.title}
            </h2>
            <div className="fi-types" role="group" aria-label={g.title}>
              {formats.map((k) => (
                <button
                  key={k}
                  aria-pressed={active === k}
                  autoFocus={active === k}
                  onClick={(event) => {
                    event.currentTarget.closest("dialog")?.scrollTo(0, 0)
                    select(k)
                  }}
                >
                  {k}
                </button>
              ))}
            </div>
            <button className="fi-close" onClick={close} aria-label={t.close}>
              <X />
            </button>
          </header>
          <div className="fi-layout" key={active}>
            <section className="fi-preview" aria-label={g.sample}>
              <div className="fi-file">
                <span>
                  <AppLogo />
                  {examples[active]}.{active.toLowerCase()}
                </span>
                {g.sample}
              </div>
              <div className="fi-stage">
                {active === "PSD" ? (
                  <LayerExample guide={g} art={art} />
                ) : active === "PDF" || active === "PPTX" ? (
                  <PageExample slides={active === "PPTX"} guide={g} art={art} />
                ) : (
                  <VectorExample format={active} guide={g} />
                )}
              </div>
            </section>
            <section className="fi-info">
              <h3 aria-live="polite">
                {active}
                <ArrowRight />
                Figma
              </h3>
              <h4>{g.formats[active][0]}</h4>
              <p>{g.formats[active][1]}</p>
              <ol>
                <li>{g.start}</li>
                <li>{g.choose.replace("{ext}", "." + active.toLowerCase())}</li>
              </ol>
              <a className="pg-start" href={FIGMA_PLUGIN_URL} target="_blank" rel="noreferrer" aria-label={g.cta}>
                <AppLogo />
                {g.cta}
                <ArrowUpRight />
              </a>
              <details>
                <summary>
                  {t.steps} · {t.cases}
                </summary>
                {catalog.steps.map((s) => (
                  <p key={s.title}>
                    <strong>{s.title}</strong> {s.description}
                  </p>
                ))}
                <ul>
                  {catalog.cases.map((s) => (
                    <li key={s.title}>{s.title}</li>
                  ))}
                </ul>
              </details>
            </section>
          </div>
        </Modal>
      )}
    </>
  )
}
