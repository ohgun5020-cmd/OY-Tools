import type { LocaleCode } from "@/lib/seo"

export const previewCopy = {
  ko: {
    title: "플러그인 화면", open: "크게 보기", close: "닫기",
    light: "라이트", dark: "다크", home: "PSD 변환", layers: "내보내기 옵션",
    edit: "기능별 보기", all: "전체 보기", hover: "호버 예시",
    editText: "자주 쓰는 도구를 즐겨찾기에 고정하고, 드래그해서 순서를 바꿔 보세요.",
    allText: "편집 도구 32개를 한눈에 보고 이름으로 검색하세요.",
    hoverText: "도구 위에 마우스를 올리면 짧은 설명과 함께 작업 과정이 보여요.",
  },
  en: {
    title: "Plugin preview", open: "Enlarge", close: "Close",
    light: "Light", dark: "Dark", home: "Export PSD", layers: "Export options",
    edit: "By category", all: "All tools", hover: "On hover",
    editText: "Pin your favorite tools and drag them into the order you like.",
    allText: "See all 32 editing tools at a glance, or search by name.",
    hoverText: "Hover over a tool to see a short explanation and a preview of what it does.",
  },
  es: {
    title: "Vista del plugin", open: "Ampliar", close: "Cerrar",
    light: "Claro", dark: "Oscuro", home: "Exportar PSD", layers: "Opciones de exportación",
    edit: "Categorías", all: "Todas", hover: "Vista previa",
    editText: "Fija tus herramientas favoritas y arrástralas para cambiar el orden.",
    allText: "Consulta las 32 herramientas de edición o busca una por su nombre.",
    hoverText: "Al pasar el cursor sobre una herramienta, verás una breve explicación y un ejemplo.",
  },
  ja: {
    title: "プラグインの画面", open: "拡大表示", close: "閉じる",
    light: "ライト", dark: "ダーク", home: "PSD に変換", layers: "書き出し設定",
    edit: "機能別", all: "すべて", hover: "ホバー例",
    editText: "よく使うツールをお気に入りに固定し、ドラッグで並べ替えられます。",
    allText: "32 種類の編集ツールを一覧で確認して、名前で検索できます。",
    hoverText: "ツールにカーソルを合わせると、短い説明と操作例が表示されます。",
  },
  "pt-br": {
    title: "Prévia do plugin", open: "Ampliar", close: "Fechar",
    light: "Claro", dark: "Escuro", home: "Exportar PSD", layers: "Opções de exportação",
    edit: "Categorias", all: "Ver tudo", hover: "Prévia",
    editText: "Fixe suas ferramentas favoritas e arraste para mudar a ordem.",
    allText: "Veja as 32 ferramentas de edição ou pesquise pelo nome.",
    hoverText: "Passe o cursor sobre uma ferramenta para ver uma explicação rápida e um exemplo.",
  },
  "zh-cn": {
    title: "插件预览", open: "放大查看", close: "关闭",
    light: "浅色", dark: "深色", home: "PSD 转换", layers: "导出选项",
    edit: "按类别查看", all: "查看全部", hover: "悬停预览",
    editText: "把常用工具固定到收藏夹，拖动即可调整顺序。",
    allText: "一屏查看 32 个编辑工具，也能按名称搜索。",
    hoverText: "将鼠标悬停在工具上，就能看到简短说明和操作演示。",
  },
} satisfies Record<LocaleCode, Record<string, string>>
