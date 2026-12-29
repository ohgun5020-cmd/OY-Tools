"use client"

import { useState, type ReactNode } from "react"
import { Check, ChevronLeft, ChevronRight, Copy, Maximize2, Moon, Sun, X } from "lucide-react"
import type { LocaleCode } from "@/lib/seo"
import type { LandingCopy } from "./landing-copy"
import Modal from "./Modal"
import { previewCopy } from "./plugin-preview-copy"

const screens = ["home", "layers", "edit", "all", "hover"] as const
const tools = ["edit", "all", "hover"] as const
type Screen = typeof screens[number]
type ToolView = typeof tools[number]
type Theme = "light" | "dark"
type Preview = { locale: LocaleCode; beta: boolean }
type Shot = Preview & { screen: Screen; theme: Theme }
const heights = { home: 212, layers: 430, edit: 395, all: 560, hover: 560 }

// Each image is a complete 3x capture of the customer panel. Keep the
// example quota tied to the site's existing beta flag, never to the visitor.
function Capture({ locale, beta, screen, theme, eager }: Shot & { eager?: boolean }) {
  const labels = previewCopy[locale]
  const lang = locale === "pt-br" ? "en" : locale
  const name = screen === "home" && !beta ? "standard" : screen
  const src = `/assets/piger/panel/${lang}-${theme}-${name}`
  const image = (
    <img
      className="pg-capture"
      src={src + ".webp"}
      alt={`PIGER · ${labels[screen]} · ${labels[theme]}${labels.note ? " · " + labels.note : ""}`}
      width={270}
      height={heights[screen]}
      loading={eager ? "eager" : "lazy"}
      draggable={false}
    />
  )
  if (screen !== "hover") return image
  return (
    <picture className="pg-motion-example">
      <source media="(prefers-reduced-motion: no-preference)" srcSet={src + "-play.webp"} />
      {image}
    </picture>
  )
}

function Themes({ locale, theme, choose }: { locale: LocaleCode; theme: Theme; choose: (value: Theme) => void }) {
  const labels = previewCopy[locale]
  return (
    <div className="pg-themes">
      {(["light", "dark"] as const).map(value => (
        <button key={value} title={labels[value]} aria-label={labels[value]}
          aria-pressed={theme === value} onClick={() => choose(value)}>
          {value === "light" ? <Sun /> : <Moon />}
        </button>
      ))}
    </div>
  )
}

function Gallery({ locale, beta, screen: initial, theme: first, close }: Shot & { close: () => void }) {
  const [screen, select] = useState(initial)
  const [theme, choose] = useState(first)
  const labels = previewCopy[locale]
  const at = screens.indexOf(screen)
  const prev = screens[(at + screens.length - 1) % screens.length]
  const next = screens[(at + 1) % screens.length]
  return (
    <Modal title={labels.title} className="pg-gallery" dismiss={close}>
      <div className="pg-gallery-body" onKeyDown={e => {
        if (e.key === "ArrowLeft") select(prev)
        if (e.key === "ArrowRight") select(next)
      }}>
        <header>
          <Themes locale={locale} theme={theme} choose={choose} />
          <button aria-label={labels.close} onClick={close}><X /></button>
        </header>
        <div className="pg-gallery-shot">
          <Capture {...{ locale, beta, screen, theme }} eager />
        </div>
        <footer>
          <button aria-label={labels[prev]} onClick={() => select(prev)}><ChevronLeft /></button>
          <div aria-live="polite">
            <span>{at + 1} / {screens.length}</span>
            <strong>{labels[screen]}</strong>
            {labels.note && <small>{labels.note}</small>}
          </div>
          <button aria-label={labels[next]} onClick={() => select(next)}><ChevronRight /></button>
        </footer>
      </div>
    </Modal>
  )
}

export function ExportPreview({ locale, beta, convert, action }: Preview & { convert: () => void; action: string }) {
  const [open, setOpen] = useState<Screen | null>(null)
  const labels = previewCopy[locale]
  return (
    <>
      <div className="pg-mini-window">
        <Capture {...{ locale, beta }} screen="home" theme="dark" eager />
        <button className="pg-preview-home" onClick={() => setOpen("home")}
          aria-haspopup="dialog" aria-label={labels.title + " · " + labels.open} />
        <button className="pg-preview-edit" onClick={() => setOpen("edit")}
          aria-haspopup="dialog" aria-label={labels.edit} />
        <button className="pg-preview-options" onClick={() => setOpen("layers")}
          aria-haspopup="dialog" aria-label={labels.layers} />
        <button className="pg-preview-export" onClick={convert} aria-label={action} />
      </div>
      {open && <Gallery locale={locale} beta={beta} screen={open} theme="dark" close={() => setOpen(null)} />}
    </>
  )
}

export function ToolPreview({ locale, beta, t, children }: Preview & { t: LandingCopy; children: ReactNode }) {
  const labels = previewCopy[locale]
  const [screen, select] = useState<ToolView>("edit")
  const [theme, choose] = useState<Theme>("light")
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  async function copyColor() {
    try {
      await navigator.clipboard.writeText("#BBFF40")
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.prompt(t.copy, "#BBFF40")
    }
  }
  return (
    <div className="pg-feature-content">
      <div className="pg-tour-controls">
        <div className="pg-tool-views" role="group" aria-label={labels.title}>
          {tools.map(s => (
            <button key={s} aria-pressed={s === screen} onClick={() => select(s)}>{labels[s]}</button>
          ))}
        </div>
        <p aria-live="polite">{labels[`${screen}Text`]}</p>
      </div>
      <div className="pg-tour-stage">
        <img className="pg-tour-object" src="/assets/piger/coil.webp" loading="lazy" alt="" width={800} height={800} />
        <div className="pg-tour-bar">
          <Themes locale={locale} theme={theme} choose={choose} />
          <button className="pg-swatch" aria-label={t.copy} onClick={copyColor}>
            <i /><span aria-live="polite">{copied ? t.copied : "#BBFF40"}</span>
            {copied ? <Check /> : <Copy />}
          </button>
        </div>
        <button className="pg-tour-shot" onClick={() => setOpen(true)}
          aria-haspopup="dialog" aria-label={labels[screen] + " · " + labels.open}>
          <Capture {...{ locale, beta, screen, theme }} />
          <Maximize2 aria-hidden="true" />
        </button>
        {labels.note && <small>{labels.note}</small>}
      </div>
      {children}
      {open && <Gallery {...{ locale, beta, screen, theme }} close={() => setOpen(false)} />}
    </div>
  )
}
