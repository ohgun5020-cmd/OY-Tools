import { Download, Plus } from "lucide-react"
import type { LocaleCode } from "@/lib/seo"
import { appNames, fileGuide, posterCopy } from "./handoff-copy"
import { copy } from "./landing-copy"
import "./sample.css"

export default function PsdSample({ locale }: { locale: LocaleCode }) {
  const t = copy[locale]
  const art = posterCopy(locale)
  const guide = fileGuide[locale]
  return (
    <section className="pg-sample" id="sample" aria-labelledby="sample-title">
      <div className="pg-container">
        <div className="pg-sample-main">
          <div className="pg-sample-copy">
            <p className="pg-index">01　/　{t.sample}</p>
            <h2 id="sample-title">{t.sampleHeading}</h2>
            <p>{t.sampleIntro}</p>
            <a href={art.sample} download="Loop_01.psd">
              <Download aria-hidden="true" /> {t.download}
              <span>{locale === "pt-br" ? "2,7 MB" : "2.7 MB"}</span>
            </a>
            <small>1080 × 1350 px　·　{guide.layers}　·　Arial Bold{locale === "zh-cn" && " / 微软雅黑"}</small>
          </div>
          <div className="pg-stack-art" aria-hidden="true">
            <div className="pg-plates">
              <div className="pg-plate plate-paper">
                <span>
                  LOOP® <b>{art.festival}</b>
                </span>
                <span>
                  {art.location} <b>{art.dates}</b>
                </span>
              </div>
              <div className="pg-plate plate-type">
                Loop<sup>®</sup>
              </div>
              <div className="pg-plate plate-art">
                <img src="/assets/piger/loop.webp" loading="lazy" alt="" width="1080" height="1080" />
              </div>
            </div>
          </div>
        </div>
        <div className="pg-sample-guides">
          <details>
            <summary>
              {guide.keep}
              <Plus aria-hidden="true" />
            </summary>
            <dl>
              {guide.supported.map(([label, body]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{body}</dd>
                </div>
              ))}
            </dl>
          </details>
          <details>
            <summary>
              {t.workflow}
              <Plus aria-hidden="true" />
            </summary>
            <dl>
              {appNames.map((name, i) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{guide.apps[i]}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      </div>
    </section>
  )
}
