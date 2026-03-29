import pdfParse from 'pdf-parse';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

// We need to set workerSrc, but in a Node environment, standard setup works by passing standardFontDataUrl
// Or we just rely on standard node pdfjs-dist behaviour.

export async function extractTextFromBuffer(pdfBuffer) {
  try {
    const data = await pdfParse(pdfBuffer);
    return {
      text: data.text,
      pages: [], // pdf-parse doesn't split by page easily in basic usage, but text contains \n\n
      pageCount: data.numpages,
    };
  } catch (error) {
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
}

export async function extractTablesFromBuffer(pdfBuffer) {
  const tableData = [];
  const uint8Array = new Uint8Array(pdfBuffer);

  const loadingTask = pdfjsLib.getDocument({ data: uint8Array, useSystemFonts: true });
  const pdfDocument = await loadingTask.promise;

  for (let pageNum = 1; pageNum <= pdfDocument.numPages; pageNum++) {
    const page = await pdfDocument.getPage(pageNum);
    const textContent = await page.getTextContent();
    
    // items have transform: [scaleX, 0, 0, scaleY, x, y], str: text
    const items = textContent.items;
    
    if (!items || items.length === 0) continue;

    // Group items by Y position (rounded to nearest 3px)
    const rowMap = new Map();
    
    for (const item of items) {
      if (!item.str.trim() && item.str !== ' ') continue;
      
      const x = item.transform[4];
      const y = item.transform[5];
      const roundedY = Math.round(y / 3) * 3;
      
      if (!rowMap.has(roundedY)) {
        rowMap.set(roundedY, []);
      }
      rowMap.get(roundedY).push({ str: item.str, x });
    }

    // Sort rows by Y descending (PDF coordinates usually have 0,0 at bottom-left)
    const sortedY = Array.from(rowMap.keys()).sort((a, b) => b - a);

    for (const y of sortedY) {
      const rowItems = rowMap.get(y);
      // Sort items within row by X coordinate ascending
      rowItems.sort((a, b) => a.x - b.x);
      
      // Attempt to merge items that are very close (like letters of a word)
      const mergedRow = [];
      let currentCell = null;
      
      for (const item of rowItems) {
        if (!currentCell) {
          currentCell = { str: item.str, startX: item.x, endX: item.x + (item.str.length * 5) }; // rough estimate
        } else {
          // If close enough, merge
          if (item.x - currentCell.endX < 10) {
            currentCell.str += (item.str === ' ' && currentCell.str.endsWith(' ')) ? '' : item.str;
            currentCell.endX = item.x + (item.str.length * 5);
          } else {
            mergedRow.push(currentCell.str.trim());
            currentCell = { str: item.str, startX: item.x, endX: item.x + (item.str.length * 5) };
          }
        }
      }
      if (currentCell) {
        mergedRow.push(currentCell.str.trim());
      }
      
      if (mergedRow.some(cell => cell.length > 0)) {
        tableData.push(mergedRow);
      }
    }
  }

  return tableData;
}

export async function isScannedPDF(pdfBuffer) {
  try {
    const data = await pdfParse(pdfBuffer);
    const avgCharsPerPage = data.text.length / (data.numpages || 1);
    return avgCharsPerPage < 50;
  } catch (error) {
    return false;
  }
}

export async function getPageCount(pdfBuffer) {
  try {
    const data = await pdfParse(pdfBuffer);
    return data.numpages;
  } catch (error) {
    return 1;
  }
}
