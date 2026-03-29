import tesseract from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createCanvas } from '@napi-rs/canvas';
import logger from '../../utils/logger.js';

export async function ocrPdfBuffer(pdfBuffer) {
  const uint8Array = new Uint8Array(pdfBuffer);
  const loadingTask = pdfjsLib.getDocument({ data: uint8Array, useSystemFonts: true });
  const pdfDocument = await loadingTask.promise;
  
  let combinedText = '';

  const numPages = pdfDocument.numPages;
  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    try {
      const page = await pdfDocument.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2.0 }); // higher scale for better OCR
      
      const canvas = createCanvas(viewport.width, viewport.height);
      const ctx = canvas.getContext('2d');
      
      await page.render({
        canvasContext: ctx,
        viewport: viewport
      }).promise;
      
      const buffer = canvas.toBuffer('image/png');
      
      const { data: { text } } = await tesseract.recognize(
        buffer,
        'eng',
        {
          oem: 1, // LSTM
          psm: 6  // Uniform block of text
        }
      );
      
      combinedText += `\n--- PAGE ${pageNum} ---\n${text}`;
    } catch (err) {
      logger.error(`OCR failed on page ${pageNum}:`, err);
    }
  }

  return combinedText;
}
