import type { Metadata } from "next"

import { SeoLandingPage } from "@/app/_components/SeoLandingPage"
import { appNames, fileGuide } from "@/app/_components/handoff-copy"
import { FIGMA_PLUGIN_URL } from "@/lib/links"
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/seo"

const path = "/psd-converter"
const pageUrl = absoluteUrl(path)
const title = "PSD를 Figma로 가져오고 다시 PSD로 내보내기 | PIGER"
const description =
  "PIGER에서 PSD를 열고 원하는 레이어만 수정하세요. 작업을 마치면 프레임마다 PSD를 만들어 포토샵에서 이어서 편집할 수 있어요."

const keywords = [
  "PSD Converter Figma",
  "PSD converter",
  "PSD 변환",
  "psd 변환",
  "PSD to Figma",
  "PSD 피그마 변환",
  "Photoshop to Figma",
  "Figma PSD export",
  "Figma to PSD",
  "피그마 PSD",
  "Figma plugin PSD",
  "PSD import Figma",
  "PSD export plugin",
]

const faq = [
  {
    question: "포토샵에서 제목만 바꿀 수 있나요?",
    answer:
      "네. 만들기 탭에서 ‘편집 가능한 텍스트’를 켜고 PSD를 만드세요. 지원되는 텍스트는 포토샵에서 그림과 배경을 그대로 둔 채 수정할 수 있어요.",
  },
  {
    question: "포스터와 스토리를 한 번에 내보낼 수 있나요?",
    answer:
      "두 프레임을 함께 선택하고 ‘ZIP 만들기’를 누르세요. 프레임마다 PSD가 하나씩 생겨요. PSD + PNG를 고르면 미리보기 두 장도 함께 담겨요.",
  },
  {
    question: "PSD를 Figma로 다시 가져오면 어디까지 수정할 수 있나요?",
    answer:
      "‘레이어 구조 유지’를 고르면 지원되는 텍스트와 그룹을 따로 편집할 수 있어요. 이미 합쳐진 글자나 일부 효과는 이미지로 들어와요.",
  },
  {
    question: "PSD 외에 어떤 파일을 가져올 수 있나요?",
    answer:
      "AI, EPS, PDF, PPTX, SVG를 불러올 수 있어요. PDF는 페이지마다, PPTX는 슬라이드마다 이미지 한 장으로 들어와요.",
  },
  {
    question: "글꼴과 줄바꿈이 달라졌어요. 어떻게 확인하나요?",
    answer:
      "원본에 쓴 글꼴과 굵기가 설치돼 있는지 확인하세요. 내보낼 때 미리보기를 함께 저장하면 포토샵에서 열었을 때 원본과 비교하기 쉬워요.",
  },
]

const stepsTitle = "PSD를 Figma에서 수정하는 방법"
const howToSteps = [
  {
    title: "PSD 열기",
    body: "Figma에서 PIGER를 실행한 뒤 가져오기 탭에서 PSD를 선택하세요. 샘플 파일로 먼저 해봐도 좋아요.",
  },
  {
    title: "수정할 레이어 찾기",
    body: "‘레이어 구조 유지’를 선택해 가져오세요. 샘플의 Loop 텍스트를 선택하고 원하는 제목을 입력해 보세요.",
  },
  {
    title: "다시 PSD로 저장하기",
    body: "수정한 프레임을 선택하세요. 만들기 탭에서 텍스트와 이미지 설정을 확인한 뒤 ‘PSD 만들기’를 누르세요.",
  },
]

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  keywords,
  alternates: {
    canonical: path,
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title,
    description,
    url: path,
    locale: "ko_KR",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "PIGER PSD Converter for Figma",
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
          name: "PSD Converter for Figma",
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
      inLanguage: "ko-KR",
      keywords: keywords.join(", "),
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
      about: {
        "@id": `${SITE_URL}/#software`,
      },
    },
    {
      "@type": ["SoftwareApplication", "WebApplication"],
      "@id": `${SITE_URL}/#software`,
      name: SITE_NAME,
      alternateName: ["PIGER PSD Converter", "PSD Converter for Figma"],
      url: SITE_URL,
      applicationCategory: "DesignApplication",
      applicationSubCategory: "Figma plugin for PSD import, PSD export, and design cleanup",
      operatingSystem: "Web, Figma",
      softwareRequirements: "Figma",
      description,
      featureList: [
        "PSD 레이어 가져오기",
        "프레임별 PSD 내보내기",
        "지원되는 텍스트와 그룹 유지",
        "PNG 또는 JPG 미리보기와 ZIP 저장",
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

export default function PsdConverterPage() {
  const guide = fileGuide.ko
  return (
    <SeoLandingPage
      locale="ko"
      eyebrow="PSD Converter for Figma"
      title="PSD를 Figma로 가져와 제목만 바꿔보세요."
      description={description}
      primaryCta={{ label: "Figma에서 PIGER 열기", href: FIGMA_PLUGIN_URL, external: true }}
      secondaryCta={{ label: "요금제 보기", href: "/pricing" }}
      proofLabel="샘플로 직접 확인하세요"
      proofPoints={[
        "제목과 날짜를 따로 수정해 보세요.",
        "텍스트 레이어 6개에 Arial Bold를 썼어요.",
        "그림과 배경을 각각 켜고 끌 수 있어요.",
      ]}
      featureTitle="PSD로 내보낼 때 유지되는 항목"
      features={guide.supported.map(([title, body]) => ({ title, body }))}
      stepsTitle={stepsTitle}
      steps={howToSteps}
      comparisonTitle="샘플 파일 활용하기"
      comparisonIntro="포스터의 제목과 그림이 별도 레이어로 들어 있어요. 쓰는 앱에서 파일을 열고 원하는 부분부터 수정해 보세요."
      comparisonItems={appNames.map((title, index) => ({ title, body: guide.apps[index] }))}
      faq={faq}
      jsonLd={jsonLd}
      finalCtaTitle="내 디자인으로 시작해 보세요."
    />
  )
}
