"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { ArrowUpRight, ChevronDown, Globe, Play, X } from "lucide-react"
import type { LocaleCode } from "@/lib/seo"
import { FIGMA_PLUGIN_URL } from "@/lib/links"
import { languages, type LandingCopy } from "./landing-copy"
import Modal from "./Modal"

const copy = {
  ko: {
    watch: "40초 데모",
    title: "피거 사용법",
    voice: "영상 언어",
    play: "영상 재생",
    retry: "탭하여 다시 재생",
    loading: "영상 불러오는 중",
    note: "사용 과정을 재현한 영상입니다.",
    fallback: "MP4 열기",
  },
  en: {
    watch: "40s demo",
    title: "PIGER demo",
    voice: "Video language",
    play: "Play video",
    retry: "Tap to retry",
    loading: "Loading video",
    note: "Animated walkthrough.",
    fallback: "Open MP4",
  },
  ja: {
    watch: "40秒で見る",
    title: "PIGERの使い方",
    voice: "動画の言語",
    play: "動画を再生",
    retry: "タップして再試行",
    loading: "動画を読み込み中",
    note: "操作の再現アニメーションです。",
    fallback: "MP4を開く",
  },
  es: {
    watch: "Demo · 40 s",
    title: "Demo de PIGER",
    voice: "Idioma del vídeo",
    play: "Reproducir vídeo",
    retry: "Toca para reintentar",
    loading: "Cargando vídeo",
    note: "Demostración animada.",
    fallback: "Abrir MP4",
  },
  "pt-br": {
    watch: "Demo · 40 s",
    title: "Demo do PIGER",
    voice: "Idioma do vídeo",
    play: "Reproduzir vídeo",
    retry: "Toque para tentar de novo",
    loading: "Carregando vídeo",
    note: "Demonstração animada.",
    fallback: "Abrir MP4",
  },
  "zh-cn": {
    watch: "40 秒演示",
    title: "如何使用 PIGER",
    voice: "视频语言",
    play: "播放视频",
    retry: "点击重试",
    loading: "正在加载视频",
    note: "视频模拟了实际操作流程。",
    fallback: "打开 MP4",
  },
} satisfies Record<LocaleCode, object>

const tracks = Object.keys(languages) as LocaleCode[]
const base = "/assets/piger/demo/"
const portraitQuery = "(max-aspect-ratio: 4/5)"
type Film = { voice: LocaleCode; portrait: boolean }
type Phase = "poster" | "loading" | "playing" | "paused" | "retry"
type Props = { locale: LocaleCode; t: LandingCopy }

function initialFilm(locale: LocaleCode): Film {
  return { voice: locale, portrait: window.matchMedia(portraitQuery).matches }
}

export default function ProductFilm({ locale, t }: Props) {
  const [film, setFilm] = useState<Film | null>(null)
  const [phase, setPhase] = useState<Phase>("poster")
  const trigger = useRef<HTMLAnchorElement>(null)
  const cover = useRef<HTMLButtonElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const resume = useRef({ time: 0, speed: 1 })
  const request = useRef(0)
  const l = copy[locale]
  const stem = film ? base + film.voice + (film.portrait ? "-vertical" : "") : ""
  const src = stem + (film?.voice === "pt-br" || film?.voice === "zh-cn" ? ".mp4?v=4" : ".mp4?v=3")
  const isOpen = film !== null

  // Only an actual 'playing' event dismisses the recovery UI. Old requests
  // can still reject after a source switch or after the dialog has closed.
  const play = useCallback((el: HTMLVideoElement) => {
    const id = ++request.current
    const refused = () => {
      if (id === request.current && video.current === el) setPhase("retry")
    }
    setPhase("loading")
    try {
      el.play()?.catch(refused)
    } catch {
      refused()
    }
  }, [])

  function launch() {
    // Mount and show the dialog, then call play() within this same tap.
    // A later autoplay attempt on an audible video can be blocked on iOS.
    resume.current = { time: 0, speed: 1 }
    flushSync(() => {
      setFilm(initialFilm(locale))
      setPhase("loading")
    })
    if (video.current) {
      play(video.current)
      video.current.focus({ preventScroll: true })
    }
  }

  function close() {
    ++request.current
    video.current?.pause()
    setFilm(null)
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
    if (location.hash === "#demo")
      window.history.replaceState(window.history.state, "", location.pathname + location.search)
  }

  useEffect(() => {
    // A shared link is deliberately silent until the viewer taps Play.
    function fromLink() {
      ++request.current
      resume.current = { time: 0, speed: 1 }
      setPhase("poster")
      setFilm(location.hash === "#demo" ? initialFilm(locale) : null)
    }
    // A click can reach the server-rendered link before React has attached.
    // Honor its hash on mount without cancelling a tap that already started play().
    if (location.hash === "#demo") fromLink()
    window.addEventListener("hashchange", fromLink)
    return () => window.removeEventListener("hashchange", fromLink)
  }, [locale])
  useEffect(() => {
    if (isOpen && (phase === "poster" || phase === "retry")) cover.current?.focus({ preventScroll: true })
  }, [isOpen, phase])
  useEffect(() => {
    if (!isOpen || phase !== "loading") return
    const timer = window.setTimeout(() => setPhase("retry"), 6500)
    return () => window.clearTimeout(timer)
  }, [isOpen, phase, src])

  // Keep one media element so the native player keeps its permissions and
  // audio settings. All orientations and languages have the same timeline.
  const change = useCallback(
    (voice: LocaleCode, portrait: boolean) => {
      const el = video.current
      if (!el || !film || (voice === film.voice && portrait === film.portrait)) return
      const keepPlaying = !el.paused && !el.ended
      if (el.readyState > 0) {
        resume.current = { time: el.ended ? 0 : el.currentTime, speed: el.playbackRate }
      }
      ++request.current
      flushSync(() => {
        setFilm({ voice, portrait })
        setPhase(keepPlaying ? "loading" : resume.current.time ? "paused" : "poster")
      })
      el.load()
      if (keepPlaying) play(el)
    },
    [film, play],
  )

  useEffect(() => {
    if (!film) return
    const media = window.matchMedia(portraitQuery)
    const rotate = () => change(film.voice, media.matches)
    media.addEventListener("change", rotate)
    return () => media.removeEventListener("change", rotate)
  }, [film, change])

  function playFromCover() {
    const el = video.current
    if (!el) return
    el.focus({ preventScroll: true })
    if (el.error || (phase === "retry" && el.readyState < 2 && el.networkState !== el.NETWORK_LOADING)) {
      if (el.currentTime) resume.current.time = el.currentTime
      el.load()
    }
    play(el)
  }

  return (
    <>
      <a
        ref={trigger}
        className="pg-watch"
        href="#demo"
        role="button"
        aria-haspopup="dialog"
        onClick={(event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          launch()
        }}
        onKeyDown={(event) => {
          if (event.key !== " ") return
          event.preventDefault()
          if (!event.repeat) launch()
        }}
      >
        <Play aria-hidden="true" fill="currentColor" />
        {l.watch}
      </a>
      {film && (
        <Modal className={film.portrait ? "pg-film pg-film-tall" : "pg-film"} title={l.title} dismiss={close}>
          <header>
            <h2>{l.title}</h2>
            <label className="pg-film-lang">
              <Globe aria-hidden="true" />
              <span aria-hidden="true" lang={film.voice}>
                {languages[film.voice]}
              </span>
              <b aria-hidden="true">{film.voice.split("-")[0].toUpperCase()}</b>
              <ChevronDown aria-hidden="true" />
              <select
                aria-label={l.voice}
                value={film.voice}
                onChange={(e) => change(e.target.value as LocaleCode, film.portrait)}
              >
                {tracks.map((code) => (
                  <option key={code} value={code} lang={code}>
                    {languages[code]}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" aria-label={t.close} onClick={close}>
              <X aria-hidden="true" />
            </button>
          </header>
          <div className="pg-film-screen">
            <video
              ref={video}
              lang={film.voice}
              aria-label={l.title}
              controls={phase !== "poster" && phase !== "retry"}
              tabIndex={phase === "poster" || phase === "retry" ? -1 : 0}
              playsInline
              poster={stem + ".webp?v=2"}
              preload="metadata"
              src={src}
              onPlaying={() => setPhase("playing")}
              onWaiting={(e) => {
                if (!e.currentTarget.paused) setPhase("loading")
              }}
              onPause={(e) => {
                const el = e.currentTarget
                if (el.paused && el.readyState && !el.error) setPhase(el.currentTime ? "paused" : "poster")
              }}
              onError={(e) => {
                if (e.currentTarget.error) setPhase("retry")
              }}
              onLoadedMetadata={(e) => {
                const el = e.currentTarget
                const { time, speed } = resume.current
                if (time > 0) el.currentTime = time
                if (el.playbackRate !== speed) el.playbackRate = speed
              }}
            >
              {/* Keep the viewer's subtitle choice independent of the spoken language. */}
              {tracks.map((language) => (
                <track
                  key={language}
                  kind="subtitles"
                  label={languages[language]}
                  srcLang={language}
                  src={base + language + ".vtt?v=2"}
                />
              ))}
            </video>
            {(phase === "poster" || phase === "retry") && (
              <button
                ref={cover}
                type="button"
                className="pg-film-play"
                aria-label={phase === "retry" ? l.retry : l.play}
                onClick={playFromCover}
              >
                <Play aria-hidden="true" fill="currentColor" />
              </button>
            )}
            {phase === "loading" && <span role="status" aria-label={l.loading} className="pg-film-loading" />}
          </div>
          <footer>
            <div className="pg-film-meta">
              <span role="status">{phase === "retry" ? l.retry : l.note}</span>
              <a href={src} className="pg-film-download" target="_blank" rel="noopener noreferrer">
                {l.fallback}
                <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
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
