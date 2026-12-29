"use client"

import {
  ArrowRight,
  ChevronDown,
  Eye,
  EyeOff,
  Folder,
  LockKeyhole,
  Menu,
  Minus,
  MoveRight,
  PenLine,
  Plus,
  RotateCcw,
  Type,
} from "lucide-react"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import type { LocaleCode } from "@/lib/seo"
import { ExportPreview } from "./PluginPreview"
import type { LandingCopy } from "./landing-copy"

export function AppLogo({ ps = false }: { ps?: boolean }) {
  return (
    <img
      className="app-icon"
      src={ps ? "/assets/piger/adobe-photoshop.svg" : "/assets/piger/figma.svg"}
      width="256"
      height={ps ? 250 : 384}
      alt={ps ? "Photoshop" : "Figma"}
      draggable={false}
    />
  )
}

const layerNames = ["Loop", "Sculpture", "Info", "Background"]
const zoomSteps = [50, 65, 75, 86, 100, 115, 130]

export default function ConversionDemo({ t, locale, beta }: { t: LandingCopy; locale: LocaleCode; beta: boolean }) {
  const [ps, setPs] = useState(false)
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState("Loop")
  const headline = title.trim() || "Loop"
  const titleField = useRef<HTMLInputElement>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  const titleRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!editing) return
    titleField.current?.focus({ preventScroll: true })
    titleField.current?.select()
  }, [editing])
  const [zoom, setZoom] = useState(3)
  const [hidden, setHidden] = useState<number[]>([])
  const [active, setActive] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; ox: number; oy: number; moved: boolean } | null>(null)
  const action = ps ? t.original : t.toPsd
  const titleVisible = !hidden.includes(0)

  // Measure the unscaled text so zooming and dragging do not change the fit.
  useEffect(() => {
    const line = titleRef.current
    const word = line?.firstElementChild
    if (!line || !(word instanceof HTMLElement) || !editing) return
    const fit = () => {
      const ratio = Math.min(1, line.clientWidth / Math.max(1, word.offsetWidth))
      word.style.transform = "scale(" + ratio + ")"
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(word)
    observer.observe(line)
    return () => {
      observer.disconnect()
      word.style.removeProperty("transform")
    }
  }, [editing, headline, titleVisible])

  function editTitle() {
    setActive(0)
    setHidden((old) => old.filter((index) => index !== 0))
    setTitle("Live")
    setEditing(true)
  }

  function resetTitle() {
    setTitle("Loop")
    setEditing(false)
    setHidden((old) => old.filter((index) => index !== 0))
    requestAnimationFrame(() => editButton.current?.focus({ preventScroll: true }))
  }
  function toggle() {
    setOffset({ x: 0, y: 0 })
    setHidden([])
    setActive(1)
    setEditing(false)
    setTitle("Loop")
    setPs(!ps)
  }
  return (
    <section aria-label={t.instruction} className={ps ? "pg-demo is-ps" : "pg-demo"}>
      <div className="pg-file">
        <AppLogo ps={ps} />
        Loop_01.{ps ? "psd" : "fig"}
        {ps && <span>{t.example}</span>}
        {!ps && locale === "pt-br" && <span lang="pt-BR">UI em inglês</span>}
      </div>
      <div className="pg-zoom">
        <button disabled={!zoom} aria-label={t.zoomOut} onClick={() => setZoom(zoom - 1)}>
          <Minus />
        </button>
        <button
          onClick={() => {
            setOffset({ x: 0, y: 0 })
            setZoom(3)
          }}
          title="86%"
        >
          {zoomSteps[zoom]}%
        </button>
        <button disabled={zoom === zoomSteps.length - 1} aria-label={t.zoomIn} onClick={() => setZoom(zoom + 1)}>
          <Plus />
        </button>
      </div>
      <div
        className="pg-artboards"
        style={
          { "--zoom": zoomSteps[zoom] / 86, "--dx": offset.x + "px", "--dy": offset.y + "px" } as CSSProperties
        }
      >
        <button
          className="pg-poster"
          aria-label={action}
          title={t.instruction}
          onPointerDown={(e) => {
            if (e.button !== 0) return
            drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y, moved: false }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return
            const x = e.clientX - d.x,
              y = e.clientY - d.y
            if (Math.abs(x) + Math.abs(y) < 5 && !d.moved) return
            d.moved = true
            const max = e.currentTarget.clientWidth * 0.57
            const clamp = (v: number) => Math.min(max, Math.max(-max, v))
            setOffset({ x: clamp(d.ox + x), y: clamp(d.oy + y) })
          }}
          onPointerCancel={() => {
            drag.current = null
          }}
          onClick={(e) => {
            if (!e.detail || !drag.current?.moved) toggle()
            drag.current = null
          }}
        >
          <span className="pg-art-name">
            {ps ? "Loop_01.psd  @ " + zoomSteps[zoom] + "%  (RGB/8)" : "01  /  Poster"}
          </span>
          <span className="pg-paper" style={{ background: hidden.includes(3) ? "transparent" : undefined }}>
            {!hidden.includes(2) && (
              <span className="pg-poster-top">
                LOOP® <span>SOUND FESTIVAL</span>
              </span>
            )}
            {titleVisible && (
              <span ref={titleRef} className={editing ? "pg-loop pg-new-title" : "pg-loop"}>
                <span>{headline}</span><sup>®</sup>
              </span>
            )}
            {!hidden.includes(1) && (
              <img
                draggable={false}
                src="/assets/piger/loop.webp"
                alt=""
                className="pg-sculpture"
                width="1080"
                height="1080"
                fetchPriority="high"
              />
            )}
            {!hidden.includes(2) && (
              <span className="pg-poster-bottom">
                SEOUL, KR <span>09.12—14</span>
              </span>
            )}
          </span>
          <span className="pg-selected">
            <i />
            <i />
            <i />
            <i />
          </span>
        </button>
        <button className="pg-story" onClick={toggle} aria-label={action} inert={ps} aria-hidden={ps}>
          <span className="pg-art-name">02 / Story</span>
          <span className="pg-paper">
            <span className="pg-poster-top">
              LOOP® <span>02 / 03</span>
            </span>
            <span className="pg-loop">
              Loop<sup>®</sup>
            </span>
            <img
              className="pg-sculpture"
              draggable={false}
              src="/assets/piger/flux.webp"
              alt=""
              width="800"
              height="800"
            />
            <span className="pg-poster-bottom">
              SEOUL <span>09.12—14</span>
            </span>
          </span>
        </button>
        <span className="pg-pointer" aria-hidden="true">
          <svg viewBox="0 0 32 38">
            <path
              d="M2 2L29 24L15 24L7 35Z"
              fill="#1275ff"
              stroke="white"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          PIGER
        </span>
      </div>
      {!ps && <ExportPreview locale={locale} beta={beta} action={action} convert={toggle} />}
      <div className="pg-layers" aria-hidden={!ps} inert={!ps}>
        <div>
          Layers <Menu />
        </div>
        <div>
          Normal <ChevronDown />
          <span>Opacity　100%</span>
        </div>
        {layerNames.map((name, i) => (
          <button
            key={name}
            aria-pressed={!hidden.includes(i)}
            data-active={active === i}
            onClick={() => {
              setActive(i)
              setHidden((old) => (old.includes(i) ? old.filter((k) => k !== i) : [...old, i]))
            }}
          >
            {hidden.includes(i) ? <EyeOff /> : <Eye />}
            {
              [
                <Type key="type" />,
                <img src="/assets/piger/loop.webp" key="img" alt="" />,
                <Folder key="file" />,
                <i key="bg" />,
              ][i]
            }
            <span className="pg-layer-name">{i === 0 ? headline : name}</span>
            {i === 3 && <LockKeyhole />}
          </button>
        ))}
        {ps && (
          <div className="pg-edit-layer">
            {editing ? (
              <>
                <input
                  ref={titleField}
                  aria-label={t.titleInput}
                  value={title}
                  maxLength={8}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(event) => {
                    setHidden((old) => old.filter((i) => i !== 0))
                    setActive(0)
                    setTitle(event.currentTarget.value)
                  }}
                  onKeyDown={(event) => {
                    if (event.nativeEvent.isComposing) return
                    if (event.key === "Escape") resetTitle()
                    if (event.key === "Enter") event.currentTarget.blur()
                  }}
                  onBlur={() => { if (!title.trim()) setTitle("Loop") }}
                />
                <button type="button" aria-label={t.resetTitle} title={t.resetTitle} onClick={resetTitle}>
                  <RotateCcw />
                </button>
              </>
            ) : (
              <button type="button" ref={editButton} onClick={editTitle}>
                <PenLine />
                {t.editTitle}
              </button>
            )}
          </div>
        )}
      </div>
      <button className="pg-convert" onClick={toggle} aria-label={action}>
        <span>
          <AppLogo ps={ps} />
          <ArrowRight />
          <AppLogo ps={!ps} />
        </span>
        <strong aria-live="polite">
          {action}
          {ps ? <RotateCcw /> : <MoveRight />}
        </strong>
      </button>
    </section>
  )
}
