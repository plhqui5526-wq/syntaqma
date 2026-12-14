export function readingPages(paragraphs: string[] = [], markupVersion?: 1): string[] {
  if (markupVersion === 1)
    return paragraphs.flatMap((page) => page.split(/\r?\n(?:\r?\n)+/u)).map((page) => page.trim()).filter(Boolean);
  const segmenter = new Intl.Segmenter('vi', { granularity: 'sentence' });
  const pages: string[] = [];
  for (const paragraph of paragraphs) {
    let page = '';
    for (const { segment } of segmenter.segment(paragraph)) {
      if (page && (page + segment).length > 420) {
        pages.push(page.trim());
        page = '';
      }
      page += segment;
    }
    if (page.trim()) pages.push(page.trim());
  }
  return pages;
}

export function readingDisclosure(page = '', markupVersion?: 1, revealed = 1) {
  const blocks = markupVersion === 1
    ? page.split(/^[^\S\r\n]*---[^\S\r\n]*$/mu).map((block) => block.trim()).filter(Boolean)
    : [page];
  const visible = Math.max(1, Math.min(blocks.length, Number.isSafeInteger(revealed) ? revealed : 1));
  return { blocks, visible, next: visible < blocks.length ? visible + 1 : null };
}

// Preserve case and punctuation: some source questions test exactly those.
export function normalizeAnswer(value: string): string {
  return value
    .normalize('NFC')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
