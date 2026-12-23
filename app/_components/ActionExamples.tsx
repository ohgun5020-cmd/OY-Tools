"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Pause, Play, RotateCcw, X } from "lucide-react"
import type { LandingCopy } from "./landing-copy"
import type catalog from "./feature-catalog.json"
import ActionArtwork from "./ActionArtwork"
import "./actions.css"

const duration = 3600

function Preview({
  id,
  artwork,
  active,
  playing,
  finish,
}: {
  id: string
  artwork: typeof catalog.ko.artwork
  active: boolean
  playing: boolean
  finish: () => void
}) {
  const elapsed = useRef(0)
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    if (!active || !playing) return
    let last = 0
    let handle = 0
    function frame(now: number) {
      // Never jump ahead if the page was hidden or a frame took too long.
      if (last && now - last >= 1000 / 31) {
        elapsed.current += Math.min(80, now - last)
        last = now
        setPhase(Math.min(1, elapsed.current / duration))
      } else if (!last) {
        last = now
      }
      if (elapsed.current >= duration) finish()
      else handle = requestAnimationFrame(frame)
    }
    handle = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(handle)
  }, [playing, active, finish])
  // When motion is off, show the result instead of an empty first frame.
  const showProgress = active && (playing || phase > 0)
  return (
    <span className="pg-mini">
      <ActionArtwork action={id} labels={artwork} p={showProgress ? phase : 0.93} />
      {showProgress && <span className="pg-mini-time" style={{ transform: "scaleX(" + phase + ")" }} />}
    </span>
  )
}

type Props = {
  title: string
  t: LandingCopy
  artwork: typeof catalog.ko.artwork
  blocks: typeof catalog.ko.tools
  close: () => void
}

export default function ActionExamples({ title, t, blocks, artwork, close }: Props) {
  const header = useRef<HTMLElement>(null)
  const visible = useRef<string[]>([])
  const [track, setTrack] = useState({ id: "", run: 0 })
  const [paused, setPaused] = useState(true)
  const reduced = useRef(false)
  const singleReplay = useRef("")
  const [inFront, setInFront] = useState(true)
  const done = useCallback(() => {
    if (singleReplay.current || reduced.current) {
      setTrack(({ id, run }) => ({ id, run: run + 1 }))
      singleReplay.current = ""
      setPaused(true)
      return
    }
    const ids = visible.current
    if (!ids.length) return
    setTrack(({ id, run }) => ({ id: ids[(ids.indexOf(id) + 1) % ids.length] || "", run: run + 1 }))
  }, [])

  useEffect(() => {
    const top = header.current!
    const root = top.closest("dialog")!
    const rows = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-action-id]"))
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    function motion() {
      reduced.current = preference.matches
      setPaused(reduced.current)
      singleReplay.current = ""
      if (reduced.current) setTrack(({ id, run }) => ({ id, run: run + 1 }))
    }
    function visibility() {
      setInFront(!document.hidden)
    }
    motion()
    visibility()
    preference.addEventListener("change", motion)
    document.addEventListener("visibilitychange", visibility)
    // Only advance through examples the reader can see, below the sticky header.
    let raf = 0
    function measure() {
      raf = 0
      const lowerEdge = root.getBoundingClientRect().bottom
      const upperEdge = top.getBoundingClientRect().bottom
      const ids = rows
        .filter((row) => {
          // Replay remounts the illustration, so measure the current element on every scroll.
          const { top, bottom, height } = row.querySelector(".pg-mini")!.getBoundingClientRect()
          return Math.min(lowerEdge, bottom) - Math.max(upperEdge, top) >= Math.min(height * 0.6, 100)
        })
        .map((row) => row.dataset.actionId!)
      if (singleReplay.current && !ids.includes(singleReplay.current)) {
        singleReplay.current = ""
        setPaused(true)
      }
      visible.current = ids
      setTrack((prev) =>
        ids.includes(prev.id) || prev.id === (ids[0] || "") ? prev : { id: ids[0] || "", run: prev.run + 1 },
      )
    }
    function onScroll() {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    const resize = new ResizeObserver(onScroll)
    resize.observe(root)
    resize.observe(top)
    root.addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => {
      if (raf) cancelAnimationFrame(raf)
      resize.disconnect()
      root.removeEventListener("scroll", onScroll)
      document.removeEventListener("visibilitychange", visibility)
      preference.removeEventListener("change", motion)
    }
  }, [])

  function jump(first: string) {
    const top = header.current!
    const root = top.closest("dialog")!
    const row = root.querySelector<HTMLElement>('[data-action-id="' + first + '"]')
    if (!row) return
    if (singleReplay.current || reduced.current) {
      singleReplay.current = ""
      setPaused(true)
    }
    root.scrollTop += row.getBoundingClientRect().top - top.getBoundingClientRect().bottom - 2
    setTrack((prev) => ({ id: first, run: prev.run + 1 }))
  }

  return (
    <>
      <header ref={header}>
        <h2>{title}</h2>
        <button
          type="button"
          aria-label={paused ? t.play : t.pause}
          title={paused ? t.play : t.pause}
          onClick={() => {
            singleReplay.current = paused && reduced.current ? track.id : ""
            setPaused(!paused)
          }}
        >
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>
        <button type="button" aria-label={t.close} onClick={close}>
          <X size={21} />
        </button>
        <nav aria-label={title}>
          {blocks.map(({ group, title: label, actions }) => (
            <button
              key={group}
              type="button"
              aria-current={actions.some(({ id }) => id === track.id) ? "location" : undefined}
              onClick={() => jump(actions[0].id)}
            >
              {label} <span>{actions.length}</span>
            </button>
          ))}
        </nav>
      </header>
      {blocks.map((block) => (
        <section key={block.group} aria-label={block.title}>
          {block.actions.map(({ id, title: name, description }) => {
            const active = track.id === id
            return (
              <button
                key={id}
                type="button"
                data-action-id={id}
                className="pg-action-example"
                data-active={active}
                data-playing={active && !paused && inFront}
                onClick={(event) => {
                  if (!visible.current.includes(id)) event.currentTarget.scrollIntoView({ block: "center" })
                  singleReplay.current = paused || reduced.current || singleReplay.current ? id : ""
                  setTrack((prev) => ({ id, run: prev.run + 1 }))
                  setPaused(false)
                }}
              >
                <Preview
                  id={id}
                  artwork={artwork}
                  key={active ? track.run : "still"}
                  active={active}
                  playing={active && !paused && inFront}
                  finish={done}
                />
                <span className="pg-action-copy">
                  <strong>{name}</strong>
                  <span>{description}</span>
                </span>
                <span className="pg-action-play" title={t.replay}>
                  {active && !paused ? <RotateCcw size={16} /> : <Play size={15} />}
                  <span className="sr-only">{t.replay}</span>
                </span>
              </button>
            )
          })}
        </section>
      ))}
    </>
  )
}
