export function formatAsIndianCurrency(number) {
  if (number === null || number === undefined) return '';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(number);
}

export function formatCells(sheet, lastRow) {
  // Styles applied in excelGenerator
}
