"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ArrowUpRight, Play, X } from "lucide-react"
import type { LocaleCode } from "@/lib/seo"
import { FIGMA_PLUGIN_URL } from "@/lib/links"
import { languages, type LandingCopy } from "./landing-copy"
import Modal from "./Modal"

const copy = {
  ko: {
    watch: "40초 데모",
    title: "피거 사용법",
    voice: "영상 언어",
    note: "제품 사용 과정을 재현한 애니메이션입니다.",
    fallback: "영상 파일 열기",
  },
  en: {
    watch: "40s demo",
    title: "PIGER demo",
    voice: "Video language",
    note: "An animated walkthrough of the plugin.",
    fallback: "Open video file",
  },
  ja: {
    watch: "40秒で見る",
    title: "PIGERの使い方",
    voice: "動画の言語",
    note: "操作の流れをアニメーションで再現しています。",
    fallback: "動画ファイルを開く",
  },
  es: {
    watch: "Demo · 40 s",
    title: "Demo de PIGER",
    voice: "Idioma del vídeo",
    note: "Animación que muestra cómo usar el plugin.",
    fallback: "Abrir vídeo",
  },
  "pt-br": {
    watch: "Demo · 40 s",
    title: "Demo do PIGER",
    voice: "Idioma do vídeo",
    note: "Uma animação que mostra como usar o plugin.",
    fallback: "Abrir vídeo",
  },
} satisfies Record<LocaleCode, object>

const tracks = Object.keys(languages) as LocaleCode[]
const base = "/assets/piger/demo/"
const portraitQuery = "(max-aspect-ratio: 4/5)"
type Voice = "ko" | "en"
type Playback = {
  voice: Voice
  portrait: boolean
  autoplay: boolean
  seconds: number
  muted: boolean
  volume: number
  rate: number
}
type Props = { locale: LocaleCode; t: LandingCopy }

function openDemo(locale: LocaleCode, autoplay: boolean): Playback {
  return {
    voice: locale === "ko" ? "ko" : "en",
    portrait: window.matchMedia(portraitQuery).matches,
    autoplay,
    seconds: 0,
    muted: false,
    volume: 1,
    rate: 1,
  }
}

export default function ProductFilm({ locale, t }: Props) {
  const [playback, setPlayback] = useState<Playback | null>(null)
  const [failed, setFailed] = useState(false)
  const [showCover, setShowCover] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const coverButton = useRef<HTMLButtonElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const coverVisible = playback !== null && showCover && !failed
  const l = copy[locale]
  const stem = playback ? base + playback.voice + (playback.portrait ? "-vertical" : "") : ""
  // A direct link opens the poster. Sound starts only after a viewer presses play.
  useEffect(() => {
    function fromLink() {
      if (location.hash === "#demo") {
        setFailed(false)
        setShowCover(true)
        setPlayback(openDemo(locale, false))
      } else setPlayback(null)
    }
    fromLink()
    window.addEventListener("hashchange", fromLink)
    return () => window.removeEventListener("hashchange", fromLink)
  }, [locale])
  useEffect(() => {
    if (coverVisible) coverButton.current?.focus({ preventScroll: true })
  }, [coverVisible])
  function close() {
    video.current?.pause()
    setPlayback(null)
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
    if (location.hash === "#demo")
      window.history.replaceState(window.history.state, "", location.pathname + location.search)
  }
  // All cuts share the same timeline, including the separately composed mobile version.
  const change = useCallback(
    (voice: Voice, portrait: boolean) => {
      const el = video.current
      if (!playback || !el || (playback.voice === voice && playback.portrait === portrait)) return
      const { currentTime, paused, ended, muted, volume, playbackRate } = el
      el.pause()
      setFailed(false)
      setPlayback({
        voice,
        portrait,
        seconds: ended ? 0 : el.readyState ? currentTime : playback.seconds,
        autoplay: !paused && !ended,
        muted,
        volume,
        rate: playbackRate,
      })
    },
    [playback],
  )
  useEffect(() => {
    if (!playback) return
    const media = window.matchMedia(portraitQuery)
    const rotate = () => change(playback.voice, media.matches)
    media.addEventListener("change", rotate)
    return () => media.removeEventListener("change", rotate)
  }, [playback, change])
  return (
    <>
      <button
        ref={trigger}
        className="pg-watch"
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setFailed(false)
          setShowCover(false)
          setPlayback(openDemo(locale, true))
        }}
      >
        <Play aria-hidden="true" fill="currentColor" />
        {l.watch}
      </button>
      {playback && (
        <Modal className={playback.portrait ? "pg-film pg-film-tall" : "pg-film"} title={l.title} dismiss={close}>
          <header>
            <h2>{l.title}</h2>
            <div role="group" aria-label={l.voice}>
              {(["ko", "en"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  lang={v}
                  aria-label={languages[v]}
                  aria-pressed={v === playback.voice}
                  onClick={() => change(v, playback.portrait)}
                >
                  {v.toUpperCase()}
                </button>
              ))}
            </div>
            <button type="button" aria-label={t.close} onClick={close}>
              <X aria-hidden="true" />
            </button>
          </header>
          <div className="pg-film-screen">
            <video
              ref={video}
              key={stem}
              lang={playback.voice}
              aria-label={l.title}
              controls
              playsInline
              src={stem + ".mp4"}
              poster={stem + ".webp"}
              autoPlay={playback.autoplay}
              muted={playback.muted}
              preload="metadata"
              onPlay={() => setShowCover(false)}
              onError={() => setFailed(true)}
              onLoadedMetadata={(event) => {
                const el = event.currentTarget
                if (playback.seconds > 0) el.currentTime = playback.seconds
                if (el.volume !== playback.volume) el.volume = playback.volume
                if (el.playbackRate !== playback.rate) el.playbackRate = playback.rate
              }}
            >
              {tracks.map((language) => (
                <track
                  kind="subtitles"
                  key={language}
                  label={languages[language]}
                  srcLang={language}
                  src={base + language + ".vtt"}
                  default={locale === language && locale !== playback.voice}
                />
              ))}
            </video>
            {coverVisible && (
              <button
                ref={coverButton}
                type="button"
                className="pg-film-play"
                aria-label={l.watch}
                onClick={() => {
                  const el = video.current
                  if (!el) return
                  el.focus({ preventScroll: true })
                  el.play().catch(() => setShowCover(false))
                }}
              >
                <Play aria-hidden="true" fill="currentColor" />
              </button>
            )}
          </div>
          <footer>
            {failed ? (
              <a href={stem + ".mp4"} className="pg-film-download">
                {l.fallback}
              </a>
            ) : (
              <span>{l.note}</span>
            )}
            <a className="pg-start" href={FIGMA_PLUGIN_URL} target="_blank" rel="noreferrer">
              <img src="/assets/piger/figma.svg" className="app-icon" alt="" />
              {t.start}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </footer>
        </Modal>
      )}
    </>
  )
}
