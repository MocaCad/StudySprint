import type { PDFDocumentProxy } from 'pdfjs-dist';

/** pdf.js is loaded only when a paper is opened or added, so the rest of the app stays light. */
let pdfjsPromise: Promise<typeof import('pdfjs-dist')> | null = null;

export function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(([pdfjs, worker]) => {
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      return pdfjs;
    });
  }
  return pdfjsPromise;
}

export async function openPdf(data: Blob): Promise<PDFDocumentProxy> {
  const pdfjs = await loadPdfjs();
  return pdfjs.getDocument({ data: new Uint8Array(await data.arrayBuffer()) }).promise;
}

export interface PaperScan {
  pageCount: number;
  pageMarks: number[];
  statedTotal: number | null;
  code: string | null;
  session: string | null;
}

/**
 * Reads the text of a Cambridge-style paper and adds up the [n] mark brackets on each page.
 * "[Total: n]" lines are not counted, because they repeat the parts above them.
 */
export async function scanPaper(file: Blob): Promise<PaperScan> {
  const doc = await openPdf(file);
  const pageMarks: number[] = [];
  let allText = '';
  for (let n = 1; n <= doc.numPages; n += 1) {
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    const text = content.items.map((item) => ('str' in item ? item.str : '')).join(' ');
    allText += `${text}\n`;
    const marks = [...text.matchAll(/\[\s*(\d{1,2})\s*\]/g)].reduce((sum, match) => sum + Number(match[1]), 0);
    pageMarks.push(marks);
  }
  const total = allText.match(/total mark for this paper is\s*(\d+)/i);
  const code = allText.match(/\b(\d{4}\/\d{2})\b/);
  const session = allText.match(/\b(February\/March|May\/June|October\/November)\s+(\d{4})/);
  await doc.destroy();
  return {
    pageCount: pageMarks.length,
    pageMarks,
    statedTotal: total ? Number(total[1]) : null,
    code: code ? code[1] : null,
    session: session ? `${session[1]} ${session[2]}` : null,
  };
}
