import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const makeItPages = [
  { path: "/makeit", file: "index.html" },
  { path: "/makeit/en", file: "en.html" },
  { path: "/makeit/es-419", file: "es-419.html" },
]
const makeItAssets = "/assets/makeit"
// Keep previously shared Figma and review links working, including their fragments.
const makeItPreview = "/assets/kBi_0cOUENScbGhorlSY0YDl"

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: __dirname,
  async redirects() {
    return [
      ...makeItPages.flatMap(({ path, file }) =>
        [makeItPreview, makeItAssets].map((folder) => ({
          source: folder + "/" + file,
          destination: path,
          permanent: true,
        })),
      ),
      { source: makeItPreview, destination: "/makeit", permanent: true },
      { source: makeItPreview + "/:file+", destination: makeItAssets + "/:file+", permanent: true },
      { source: "/makeit/ko", destination: "/makeit", permanent: true },
      { source: "/makeit/es", destination: "/makeit/es-419", permanent: true },
    ]
  },
  async rewrites() {
    return makeItPages.map(({ path, file }) => ({ source: path, destination: makeItAssets + "/" + file }))
  },
  async headers() {
    return [
      // Shared portfolio links stay reachable, including by crawlers that
      // need to read the noindex directive on previously indexed URLs.
      ...["/makeit", makeItAssets, makeItPreview].map((prefix) => ({
        source: prefix + "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noimageindex" }],
      })),
      {
        source: makeItAssets + "/:folder(media|assets|fonts)/:file*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, must-revalidate" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ]
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
