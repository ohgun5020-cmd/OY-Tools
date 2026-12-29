import type { LocaleCode } from "@/lib/seo"

export const guides = {
  ko: {
    title: "파일 가져오기",
    sample: "결과 예시",
    toggle: "레이어를 켜고 꺼보세요",
    color: "색상을 바꿔보세요",
    prev: "이전",
    next: "다음",
    start: "Figma에서 PIGER를 실행하세요.",
    choose: "‘파일 불러오기’에서 {ext} 파일을 선택하세요.",
    cta: "Figma에서 열기",
    layers: ["텍스트", "이미지", "배경"],
    formats: {
      PSD: [
        "레이어별로 이어서 편집",
        "텍스트와 이미지를 레이어별로 가져옵니다. 일부 효과는 이미지로 변환될 수 있어요.",
      ],
      AI: [
        "일러스트를 벡터로",
        "PDF 호환 옵션으로 저장한 AI 파일의 첫 페이지를 벡터로 변환합니다. 일부 효과는 이미지로 가져올 수 있어요.",
      ],
      EPS: [
        "로고와 그래픽 재사용",
        "벡터로 먼저 변환합니다. 파일 구조에 따라 내장된 미리보기 이미지로 불러올 수 있어요.",
      ],
      PDF: ["페이지마다 이미지 한 장씩", "각 페이지의 본문과 도형을 한 장의 이미지로 합쳐 Figma에 배치합니다."],
      PPTX: [
        "슬라이드별로 이미지 가져오기",
        "발표 순서대로 슬라이드를 가져옵니다. 문구를 바꾸려면 원본에서 수정한 뒤 다시 불러오세요.",
      ],
      SVG: [
        "경로와 색상 직접 편집",
        "SVG를 Figma 벡터로 불러옵니다. 아이콘의 점을 옮기고 채우기 색을 바꿀 수 있어요.",
      ],
    },
  },
  en: {
    title: "Import files",
    sample: "Example result",
    toggle: "Toggle the layers",
    color: "Try a different color",
    prev: "Previous",
    next: "Next",
    start: "Run PIGER in Figma.",
    choose: "Choose Import and select your {ext} file.",
    cta: "Open in Figma",
    layers: ["Text", "Image", "Background"],
    formats: {
      PSD: [
        "Keep layers editable",
        "Import text and images on separate layers. Some effects may be flattened into images.",
      ],
      AI: [
        "Bring in vector artwork",
        "Save with PDF compatibility. PIGER converts the first page to vectors where possible and may use an image for unsupported effects.",
      ],
      EPS: [
        "Reuse logos and graphics",
        "PIGER tries to convert the artwork to vectors first. Some files use the embedded preview image instead.",
      ],
      PDF: [
        "One image per page",
        "Place each page on the canvas as a single image. Text and shapes stay together.",
      ],
      PPTX: [
        "One image per slide",
        "Import slides in presentation order. To change the text, edit the original deck and import it again.",
      ],
      SVG: [
        "Edit paths and fills",
        "Import SVG artwork directly as Figma vectors. Move anchor points and change fill colors.",
      ],
    },
  },
  ja: {
    title: "ファイルの読み込み",
    sample: "仕上がり例",
    toggle: "レイヤーの表示を切り替える",
    color: "色を変えてみましょう",
    prev: "前へ",
    next: "次へ",
    start: "FigmaでPIGERを起動します。",
    choose: "ファイルの読み込みで{ext}ファイルを選択します。",
    cta: "Figmaで開く",
    layers: ["テキスト", "画像", "背景"],
    formats: {
      PSD: [
        "レイヤーごとに編集",
        "テキストと画像を別々のレイヤーとして読み込みます。一部の効果は画像に変換される場合があります。",
      ],
      AI: [
        "イラストをベクターに変換",
        "PDF互換で保存したAIの先頭ページをベクターに変換します。未対応の効果は画像になる場合があります。",
      ],
      EPS: [
        "ロゴやグラフィックを再利用",
        "まずベクター変換を試みます。ファイルによっては埋め込みのプレビュー画像を使用します。",
      ],
      PDF: ["1ページを1枚の画像に", "各ページを画像として配置します。テキストと図形は1枚の画像にまとまります。"],
      PPTX: [
        "スライドごとに画像で配置",
        "スライドを元の順番で読み込みます。文章を変更する場合は元の資料を編集して再度読み込んでください。",
      ],
      SVG: [
        "パスや塗りを直接編集",
        "SVGをFigmaのベクターとして直接読み込みます。アンカーポイントを動かしたり、塗りの色を変更できます。",
      ],
    },
  },
  es: {
    title: "Importar archivos",
    sample: "Ejemplo",
    toggle: "Muestra u oculta las capas",
    color: "Prueba otro color",
    prev: "Anterior",
    next: "Siguiente",
    start: "Abre PIGER en Figma.",
    choose: "En Importar, selecciona el archivo {ext}.",
    cta: "Abrir en Figma",
    layers: ["Texto", "Imagen", "Fondo"],
    formats: {
      PSD: [
        "Edita las capas por separado",
        "Importa texto e imágenes en capas distintas. Algunos efectos pueden convertirse en imágenes.",
      ],
      AI: [
        "Recupera los vectores",
        "Guarda el AI con compatibilidad PDF. PIGER convierte la primera página en vectores y puede usar una imagen si hay efectos incompatibles.",
      ],
      EPS: [
        "Reutiliza tus logotipos",
        "PIGER intenta convertir el gráfico en vectores. En algunos archivos usa la imagen de vista previa incrustada.",
      ],
      PDF: [
        "Una imagen por página",
        "Cada página se coloca como una imagen. El texto y las formas quedan unidos.",
      ],
      PPTX: [
        "Una imagen por diapositiva",
        "Importa las diapositivas en orden. Para cambiar el texto, edita la presentación original y vuelve a importarla.",
      ],
      SVG: [
        "Edita trazados y rellenos",
        "Importa el SVG como vectores de Figma. Mueve los puntos de anclaje y cambia el color de relleno.",
      ],
    },
  },
  "pt-br": {
    title: "Importar arquivos",
    sample: "Exemplo",
    toggle: "Mostre ou oculte as camadas",
    color: "Experimente outra cor",
    prev: "Anterior",
    next: "Próximo",
    start: "Abra o PIGER no Figma.",
    choose: "Em Importar, selecione o arquivo {ext}.",
    cta: "Abrir no Figma",
    layers: ["Texto", "Imagem", "Fundo"],
    formats: {
      PSD: [
        "Edite as camadas separadamente",
        "Importe textos e imagens em camadas distintas. Alguns efeitos podem virar imagens.",
      ],
      AI: [
        "Importe ilustrações vetoriais",
        "Salve o AI com compatibilidade com PDF. O PIGER converte a primeira página em vetores e pode usar uma imagem se houver efeitos incompatíveis.",
      ],
      EPS: [
        "Reutilize logos e ilustrações",
        "O PIGER tenta converter a arte em vetores. Dependendo do arquivo, a imagem de prévia incorporada pode ser usada.",
      ],
      PDF: ["Uma imagem por página", "Cada página é inserida como uma imagem. Textos e formas ficam juntos."],
      PPTX: [
        "Uma imagem por slide",
        "Os slides mantêm a ordem da apresentação. Para mudar o texto, edite o arquivo original e importe de novo.",
      ],
      SVG: [
        "Edite traçados e cores",
        "O SVG entra como vetores do Figma. Mova os pontos de ancoragem e altere a cor de preenchimento.",
      ],
    },
  },
  "zh-cn": {
    title: "导入文件",
    sample: "效果示例",
    toggle: "试试显示或隐藏图层",
    color: "试试更换颜色",
    prev: "上一个",
    next: "下一个",
    start: "在 Figma 中打开 PIGER。",
    choose: "在“导入文件”中选择 {ext} 文件。",
    cta: "在 Figma 中打开",
    layers: ["文字", "图片", "背景"],
    formats: {
      PSD: ["逐层编辑", "将文字和图片分别导入不同图层。部分效果可能会转为位图。"],
      AI: ["将插画导入为矢量图", "将以 PDF 兼容模式保存的 AI 文件的第一页转换为矢量图。部分效果可能会以位图形式导入。"],
      EPS: ["复用标志和图形", "优先转换为矢量图。根据文件结构，也可能使用内嵌的预览图。"],
      PDF: ["每页一张图", "每页的文字和图形会合并为一张图片，按页放入 Figma。"],
      PPTX: ["按顺序导入幻灯片", "每张幻灯片会按演示顺序导入为图片。如需修改文字，请先编辑原文件，再重新导入。"],
      SVG: ["直接编辑路径和颜色", "将 SVG 导入为 Figma 矢量图。你可以移动图标的锚点，也可以更改填充颜色。"],
    },
  },
} satisfies Record<LocaleCode, object>
export type Guide = typeof guides.ko
export type FormatName = keyof Guide["formats"]
