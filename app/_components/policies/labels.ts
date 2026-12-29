import type { LocaleCode } from "@/lib/locales"

export const independence = {
  ko: "PIGER는 독립 제품으로, Figma, Adobe 또는 그 관계사와 제휴 관계가 없으며 이들의 보증이나 후원을 받지 않습니다.",
  en: "PIGER is an independent product and is not affiliated with, endorsed by, or sponsored by Figma, Adobe, or any related companies.",
  ja: "PIGERは独立した製品であり、Figma、Adobeおよびその関連会社との提携関係はなく、各社の推奨や後援も受けていません。",
  es: "PIGER es un producto independiente. No está afiliado a Figma, Adobe ni a sus empresas relacionadas, ni cuenta con su aval o patrocinio.",
  "pt-br": "O PIGER é um produto independente, sem vínculo, apoio ou patrocínio da Figma, da Adobe ou de empresas relacionadas.",
  "zh-cn": "PIGER 是独立产品，与 Figma、Adobe 及其关联公司无隶属关系，也未获其背书或赞助。",
} satisfies Record<LocaleCode, string>

// These two guides are still published in English and Korean respectively.
export const guideLabels = {
  ko: ["PSD 내보내기(영어)", "PSD 변환"],
  en: ["PSD Export", "PSD Conversion (Korean)"],
  ja: ["PSDの書き出し（英語）", "PSD変換（韓国語）"],
  es: ["Exportar PSD (inglés)", "Convertir PSD (coreano)"],
  "pt-br": ["Exportar PSD (inglês)", "Converter PSD (coreano)"],
  "zh-cn": ["导出 PSD（英文）", "转换 PSD（韩文）"],
} satisfies Record<LocaleCode, [string, string]>

export const policyLabels = {
  ko: { updated: "최종 수정일", contents: "목차", policies: "약관 및 정책", top: "맨 위로" },
  en: { updated: "Last updated", contents: "On this page", policies: "Terms and policies", top: "Back to top" },
  ja: { updated: "最終更新日", contents: "目次", policies: "規約とポリシー", top: "ページ上部へ" },
  es: { updated: "Última actualización", contents: "En esta página", policies: "Condiciones y políticas", top: "Volver arriba" },
  "pt-br": { updated: "Última atualização", contents: "Nesta página", policies: "Termos e políticas", top: "Voltar ao topo" },
  "zh-cn": { updated: "最后更新日期", contents: "目录", policies: "条款与政策", top: "返回顶部" },
} satisfies Record<LocaleCode, { updated: string; contents: string; policies: string; top: string }>
