import type { LocaleCode } from "@/lib/seo"

export const SAMPLE_PSD = "/assets/piger/Loop_01.psd"

const poster = {
  "zh-cn": {
    sample: "/assets/piger/loop-01-zh-cn.psd", nextTitle: "Flux",
    frame: "海报", festival: "音乐节", city: "首尔", location: "韩国首尔", dates: "9月12–14日", story: "快拍",
    layers: "图层", normal: "正常", opacity: "不透明度", names: ["Loop", "图片", "信息", "背景"],
  },
  default: {
    sample: SAMPLE_PSD, nextTitle: "Live",
    frame: "Poster", festival: "SOUND FESTIVAL", city: "SEOUL", location: "SEOUL, KR", dates: "09.12—14", story: "Story",
    layers: "Layers", normal: "Normal", opacity: "Opacity", names: ["Loop", "Sculpture", "Info", "Background"],
  },
  "pt-br": {
    sample: "/assets/piger/loop-01-pt-br.psd", nextTitle: "Flux",
    frame: "Cartaz", festival: "FESTIVAL DE MÚSICA", city: "SEUL", location: "SEUL, COREIA", dates: "12–14 SET", story: "Destaque",
    layers: "Camadas", normal: "Normal", opacity: "Opacidade", names: ["Loop", "Imagem", "Informações", "Fundo"],
  },
}

export function posterCopy(locale: LocaleCode) {
  return locale === "pt-br" || locale === "zh-cn" ? poster[locale] : poster.default
}

type FileGuide = {
  layers: string
  keep: string
  supported: [string, string][]
  apps: [string, string, string, string]
}

export const appNames = ["Photoshop", "After Effects", "Premiere Pro", "DaVinci Resolve"] as const

export const fileGuide = {
  ko: {
    layers: "텍스트 레이어 6개",
    keep: "무엇을 편집할 수 있나요?",
    supported: [
      [
        "텍스트",
        "‘편집 가능한 텍스트’를 켜세요. 지원되는 텍스트는 직접 수정할 수 있어요. 같은 글꼴이 없으면 줄바꿈이 달라질 수 있어요.",
      ],
      ["이미지", "지원되는 이미지는 스마트 오브젝트로 유지하거나 비트맵으로 저장할 수 있어요."],
      ["그룹과 효과", "지원되는 그룹과 혼합 모드를 유지해요. 복잡한 효과는 이미지로 합쳐질 수 있어요."],
      ["숨김 레이어", "내보낼 때 제외하거나 PSD에서도 숨겨진 상태로 유지하세요."],
    ],
    apps: [
      "Loop_01 그룹을 열고 문자 도구로 Loop를 바꿔보세요. 날짜는 Info 그룹의 Date 레이어에서 수정할 수 있어요.",
      "‘컴포지션 – 레이어 크기 유지’로 불러온 뒤 Loop_01 컴포지션에서 제목과 조형물에 다른 움직임을 주세요.",
      "‘개별 레이어’로 불러오면 선택한 레이어를 클립별로 편집할 수 있어요. 한 장으로 쓰려면 모든 레이어를 병합하세요.",
      "Fusion 페이지에서 PSD를 불러오고, 분리된 레이어의 위치와 크기를 조절해 합성하세요.",
    ],
  },
  en: {
    layers: "6 text layers",
    keep: "What stays editable?",
    supported: [
      [
        "Text",
        "Turn on Editable text to keep supported type live. Install the same fonts to avoid changes in line breaks.",
      ],
      ["Images", "Choose Smart Objects for compatible images or export them as bitmap layers."],
      ["Groups and effects", "Supported groups and blend modes carry over. Complex effects may be flattened."],
      ["Hidden layers", "Skip hidden layers or include them with visibility turned off."],
    ],
    apps: [
      "Expand Loop_01 and use the Type tool on Loop. To change the date, open Info and edit the Date layer.",
      "Import as Composition – Retain Layer Sizes. Open the Loop_01 composition to animate the title and sculpture separately.",
      "Import Individual Layers to edit each selected layer as a clip. Choose Merge All Layers for a single still.",
      "Import the PSD on the Fusion page. Position and scale individual layers to build your composite.",
    ],
  },
  ja: {
    layers: "テキストレイヤー6枚",
    keep: "編集できる範囲",
    supported: [
      [
        "テキスト",
        "「編集可能なテキスト」をオンにすると、対応する文字を編集できます。改行を保つには同じフォントを用意してください。",
      ],
      ["画像", "対応する画像はスマートオブジェクトとして保持するか、ビットマップで保存できます。"],
      ["グループと効果", "対応するグループと描画モードを保持します。複雑な効果は画像に統合されることがあります。"],
      ["非表示レイヤー", "非表示のまま残すか、書き出しから除外できます。"],
    ],
    apps: [
      "Loop_01 を開き、文字ツールで Loop を編集します。日付は Info グループの Date で変更できます。",
      "「コンポジション – レイヤーサイズを維持」で読み込み、Loop_01 でタイトルと立体を別々に動かします。",
      "個別のレイヤーとして読み込むと、選択したレイヤーごとにクリップを編集できます。静止画1枚で使う場合はすべて統合します。",
      "Fusion ページでPSDを読み込み、各レイヤーの位置と大きさを調整して合成します。",
    ],
  },
  es: {
    layers: "6 capas de texto",
    keep: "¿Qué se puede editar?",
    supported: [
      [
        "Texto",
        "Activa el texto editable para modificar el texto compatible. Usa las mismas fuentes para conservar los saltos de línea.",
      ],
      ["Imágenes", "Guarda las imágenes compatibles como objetos inteligentes o como mapas de bits."],
      [
        "Grupos y efectos",
        "Se conservan los grupos y modos de fusión compatibles. Los efectos complejos pueden acoplarse.",
      ],
      ["Capas ocultas", "Exclúyelas de la exportación o mantenlas ocultas en el PSD."],
    ],
    apps: [
      "Abre Loop_01 y cambia Loop con la herramienta Texto. Edita la fecha en la capa Date del grupo Info.",
      "Importa el PSD como composición conservando el tamaño de las capas. Anima el título y la figura por separado en Loop_01.",
      "Importa capas individuales para editar cada capa seleccionada como un clip. Combínalas todas para obtener una sola imagen.",
      "Importa el PSD en la página Fusion. Ajusta la posición y la escala de cada capa para crear la composición.",
    ],
  },
  "pt-br": {
    layers: "6 camadas de texto",
    keep: "O que fica editável?",
    supported: [
      [
        "Texto",
        "Ative o texto editável para alterar os textos compatíveis. Use as mesmas fontes para manter as quebras de linha.",
      ],
      ["Imagens", "Mantenha imagens compatíveis como objetos inteligentes ou exporte como bitmap."],
      [
        "Grupos e efeitos",
        "Os grupos e os modos de mesclagem compatíveis são preservados. Efeitos complexos podem ser achatados.",
      ],
      ["Camadas ocultas", "Exclua essas camadas da exportação ou mantenha-as ocultas no PSD."],
    ],
    apps: [
      "Abra Loop_01 e edite Loop com a ferramenta Texto. Para mudar a data, abra a camada Date no grupo Info.",
      "Importe como composição, mantendo o tamanho das camadas. Anime o título e a escultura separadamente em Loop_01.",
      "Importe camadas individuais para editar cada uma como um clipe. Mescle todas para usar uma imagem única.",
      "Importe o PSD na página Fusion. Ajuste a posição e a escala das camadas para montar a composição.",
    ],
  },
  "zh-cn": {
    layers: "6 个文字图层",
    keep: "哪些内容可以编辑？",
    supported: [
      ["文字", "开启“保留文本编辑功能”，即可直接修改支持的文字。若设备上缺少原字体，换行位置可能改变。"],
      ["图片", "支持的图片可以保留为智能对象，也可以保存为位图。"],
      ["组与效果", "保留支持的图层组和混合模式，复杂效果可能合并为图片。"],
      ["隐藏图层", "导出时可以排除隐藏图层，或让它们在 PSD 中保持隐藏。"],
    ],
    apps: [
      "展开 Loop_01 组，用文字工具修改 Loop。要更改日期，请打开“信息”组中的“日期”图层。",
      "选择“合成 — 保持图层大小”导入。在 Loop_01 合成中，分别为标题和图形添加动画。",
      "选择“各个图层”导入，可将选中的图层分别作为剪辑编辑。若只需一张图片，请合并所有图层。",
      "在 Fusion 页面导入 PSD，分别调整各图层的位置和大小，完成合成。",
    ],
  },
} satisfies Record<LocaleCode, FileGuide>
