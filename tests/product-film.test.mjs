import { languages } from "../app/_components/landing-copy.ts"
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const media = (name) => readFileSync(new URL("../public/assets/piger/demo/" + name, import.meta.url))
const duration = 40

// These are the site exports from FFmpeg. Check their headers without a system FFmpeg dependency.
for (const language of Object.keys(languages)) {
  test(language + " has two seekable demo videos on the same timeline and timed subtitles", () => {
    for (const portrait of [false, true]) {
      const name = language + (portrait ? "-vertical" : "")
      assert.equal(media(name + ".webp").toString("ascii", 8, 12), "WEBP")
      const file = media(name + ".mp4")
      const moov = file.indexOf("moov")
      const data = file.indexOf("mdat")
      assert.ok(moov > 0 && moov < data, name + " must start playback before the full file has downloaded")

      function header(type) {
        const i = file.indexOf(type, moov)
        assert.ok(i > moov && i < data, name + " missing " + type)
        return file.subarray(i + 4)
      }

      const movie = header("mvhd")
      assert.equal(movie[0], 0) // version 0 stores timescale and duration as 32-bit integers
      assert.equal(movie.readUInt32BE(16) / movie.readUInt32BE(12), duration)
      const video = header("avc1")
      assert.deepEqual([video.readUInt16BE(24), video.readUInt16BE(26)], portrait ? [720, 1280] : [1440, 810])
      assert.equal(header("avcC")[1], 77) // H.264 Main
      assert.ok(header("avcC")[3] <= (portrait ? 31 : 40))
      header("mp4a")
    }

    const [kind, ...cues] = media(language + ".vtt")
      .toString("utf8")
      .trim()
      .split(/\r?\n\r?\n/)
    assert.equal(kind, "WEBVTT")
    assert.ok(cues.length > 0)
    let previousEnd = 0
    for (const cue of cues) {
      const [timing, ...text] = cue.split(/\r?\n/)
      const [start, end] = timing.split(" --> ").map((v) => v.split(":").reduce((s, n) => s * 60 + Number(n), 0))
      assert.ok(start >= previousEnd && start < end && end <= duration, timing)
      assert.ok(text.join("").trim())
      previousEnd = end
    }
  })
}
