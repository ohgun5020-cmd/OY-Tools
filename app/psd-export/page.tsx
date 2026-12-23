import type { Metadata } from "next"

import { SeoLandingPage } from "@/app/_components/SeoLandingPage"
import { appNames, fileGuide } from "@/app/_components/handoff-copy"
import { FIGMA_PLUGIN_URL } from "@/lib/links"
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/seo"

const path = "/psd-export"
const pageUrl = absoluteUrl(path)
const title = "Export Figma designs to layered Photoshop PSD files | PIGER"
const description =
  "Select a frame, group, or layer in Figma. PIGER exports a layered PSD so you can change the headline in Photoshop and keep the artwork in place."

const faq = [
  {
    question: "Can I change just the headline in Photoshop?",
    answer:
      "Yes. Turn on Editable text in the Create tab and export your PSD. Supported text stays editable in Photoshop, so you can change the headline without touching the artwork or background.",
  },
  {
    question: "Can I export a poster and a story together?",
    answer:
      "Select both frames and click Create ZIP. You’ll get a separate PSD for each frame. Choose PSD + PNG to include a preview of each design.",
  },
  {
    question: "What can I edit when I bring a PSD back into Figma?",
    answer:
      "Choose Keep layers to edit supported text and groups separately. Some effects and text already flattened in the original come in as images.",
  },
  {
    question: "Which other formats can I bring into Figma?",
    answer:
      "PIGER also imports AI, EPS, PDF, PPTX, and SVG files. Each PDF page or PPTX slide comes in as a single image.",
  },
  {
    question: "Why do the line breaks look different?",
    answer:
      "Check that the same font and weight are installed. Include a PNG or JPG preview with the PSD to compare the result with the original design.",
  },
]

const stepsTitle = "How to export from Figma to PSD"
const howToSteps = [
  {
    title: "Select your design",
    body: "Open PIGER in Figma and select a frame, group, or layer. Select multiple frames to get one PSD for each.",
  },
  {
    title: "Choose what stays editable",
    body: "Turn on Editable text for copy changes. Choose Smart Objects for compatible images you plan to resize.",
  },
  {
    title: "Save the PSD or ZIP",
    body: "Click Create PSD for a single file. For multiple designs or a bundle with previews, click Create ZIP.",
  },
]

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  keywords: [
    "psd export",
    "PSD export",
    "Figma PSD export",
    "Figma to PSD",
    "export Figma to PSD",
    "layered PSD export",
    "Photoshop export from Figma",
  ],
  alternates: {
    canonical: path,
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title,
    description,
    url: path,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "PIGER PSD export workflow for Figma",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/opengraph-image"],
  },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "PIGER",
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "PSD Export",
          item: pageUrl,
        },
      ],
    },
    {
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      inLanguage: "en",
      about: {
        "@id": `${SITE_URL}/#software`,
      },
    },
    {
      "@type": ["SoftwareApplication", "WebApplication"],
      "@id": `${SITE_URL}/#software`,
      name: SITE_NAME,
      url: SITE_URL,
      applicationCategory: "DesignApplication",
      operatingSystem: "Web, Figma",
      description,
      featureList: [
        "Layered Photoshop PSD export",
        "Editable text where supported",
        "Smart Objects for compatible images",
        "Batch export with PNG or JPG previews",
      ],
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        url: FIGMA_PLUGIN_URL,
      },
    },
    {
      "@type": "HowTo",
      name: stepsTitle,
      description,
      step: howToSteps.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.title,
        text: step.body,
      })),
    },
    {
      "@type": "FAQPage",
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
}

export default function PsdExportPage() {
  const guide = fileGuide.en
  return (
    <SeoLandingPage
      locale="en"
      eyebrow="Figma to Photoshop"
      title="Export Figma designs as layered PSD files."
      description={description}
      proofLabel="Try the sample PSD"
      proofPoints={[
        "Edit the headline and date separately.",
        "Explore six text layers set in Arial Bold.",
        "Toggle the sculpture and background independently.",
      ]}
      featureTitle="What stays editable in the PSD?"
      features={guide.supported.map(([title, body]) => ({ title, body }))}
      stepsTitle={stepsTitle}
      steps={howToSteps}
      comparisonTitle="Use the sample in your app"
      comparisonIntro="The title and sculpture sit on separate layers. Open the poster in your editor to change the copy or animate the artwork."
      comparisonItems={appNames.map((title, index) => ({ title, body: guide.apps[index] }))}
      faq={faq}
      jsonLd={jsonLd}
      finalCtaTitle="Try it with your own design."
    />
  )
}
