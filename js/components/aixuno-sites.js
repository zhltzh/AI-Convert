/**
 * 顶部跨站导航。
 * 与 pdf / compress / image / bg / scan / restore / watermark 各站保持一致的视觉：彩色区块徽章 + 当前站高亮。
 */

const SITES = [
  { id: "markdown", href: "https://md.aixuno.com/", mark: "MD", tone: "amber" },
  { id: "image", href: "https://image.aixuno.com/", mark: "IMG", tone: "fuchsia" },
  { id: "compress", href: "https://compress.aixuno.com/", mark: "ZIP", tone: "sky" },
  { id: "pdf", href: "https://pdf.aixuno.com/", mark: "PDF", tone: "rose" },
  { id: "cutout", href: "https://bg.aixuno.com/", mark: "BG", tone: "violet" },
  { id: "scan", href: "https://scan.aixuno.com/", mark: "DOC", tone: "blue" },
  { id: "idphoto", href: "https://idphoto.aixuno.com/", mark: "ID", tone: "emerald" },
  { id: "restore", href: "https://restore.aixuno.com/", mark: "FIX", tone: "indigo" },
  { id: "watermark", href: "https://watermark.aixuno.com/", mark: "WM", tone: "cyan" },
  { id: "devtools", href: "https://devtools.aixuno.com/", mark: "DT", tone: "teal" },
];

const LABELS = {
  en: ["Markdown", "Pixkit Images", "File Compress", "PDF Tools", "AI Cutout", "Document Scan","ID Photo Maker", "Photo Restore", "Watermark Remover", "Devtools"],
  zh: ["Markdown 转换", "Pixkit 图片批量处理", "文件压缩", "PDF 工具", "AI 抠图", "文档扫描","证件照制作", "老照片修复", "视频去水印", "效率工具箱"],
  es: ["Markdown", "Imágenes Pixkit", "Comprimir archivos", "Herramientas PDF", "Recorte con IA", "Escáner de documentos","Fotos de carné", "Restauración de fotos", "Quitar marcas de agua", "Devtools"],
  de: ["Markdown", "Pixkit Bilder", "Dateien komprimieren", "PDF-Werkzeuge", "KI-Freisteller", "Dokumentenscanner","Passfoto-Ersteller", "Foto-Restaurierung", "Video-Wasserzeichen", "Devtools"],
  ja: ["Markdown変換", "Pixkit画像", "ファイル圧縮", "PDFツール", "AI切り抜き", "ドキュメントスキャナー","証明写真", "写真修復", "動画の透かし除去", "効率ツールボックス"],
  fr: ["Markdown", "Images Pixkit", "Compression", "Outils PDF", "Détourage IA", "Scanner de documents","Photo d'identité", "Restauration de photos", "Suppression de filigranes", "Devtools"],
};

export function renderSitesNav(locale = "en") {
  const labels = LABELS[locale] || LABELS.en;
  const items = SITES.map((site, index) => {
    const current = site.id === "markdown";
    return `<a class="site-net__item${current ? " is-current" : ""}" href="${site.href}" data-tone="${site.tone}"${current ? ' aria-current="page"' : ""}><span class="site-net__mark site-net__mark--${site.tone}" aria-hidden="true">${site.mark}</span><span class="site-net__label">${labels[index]}</span></a>`;
  }).join("");
  return `<nav class="site-network" aria-label="Aixuno products"><div class="container site-network__inner"><span class="site-net__brand" aria-hidden="true">Aixuno</span>${items}</div></nav>`;
}
