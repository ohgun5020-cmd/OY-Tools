"use client"

import { useState } from "react"
import { Globe, Check, ChevronDown, X, ArrowUpRight } from "lucide-react"
import { languages } from "../landing-copy"
import type { LocaleCode } from "@/lib/seo"
import Modal from "../Modal"

export default function LanguagePicker({
  locale,
  label,
  close,
}: {
  locale: LocaleCode
  label: string
  close: string
}) {
  const [open, setOpen] = useState(false)
  // Keep the current auth callback, error state and dashboard section when switching languages.
  function change(code: string) {
    if (code === locale) {
      setOpen(false)
      return
    }
    const target = new URL(window.location.href)
    target.searchParams.set("lang", code)
    window.location.assign(target)
  }
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={label + " · " + languages[locale]}
        className="ac-locale"
        onClick={() => setOpen(true)}
      >
        <Globe />
        {locale.toUpperCase()}
        <ChevronDown />
      </button>
      {open && (
        <Modal title={label} className="ac-language-menu" dismiss={() => setOpen(false)}>
          <header>
            <h2>{label}</h2>
            <button onClick={() => setOpen(false)} aria-label={close}>
              <X />
            </button>
          </header>
          {Object.entries(languages).map(([key, name]) => (
            <button
              key={key}
              lang={key}
              aria-current={key === locale ? "true" : undefined}
              onClick={() => change(key)}
            >
              <small>{key.toUpperCase()}</small>
              {name}
              {key === locale ? <Check /> : <ArrowUpRight />}
            </button>
          ))}
        </Modal>
      )}
    </>
  )
}
