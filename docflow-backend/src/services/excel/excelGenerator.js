import ExcelJS from 'exceljs';
import { formatAsIndianCurrency } from './excelFormatter.js';
import { format } from 'date-fns';

export async function generateBankStatementExcel(parseResult, options = {}) {
  const workbook = new ExcelJS.Workbook();
  
  workbook.creator = 'DocFlow';
  workbook.created = new Date();
  
  // === SHEET 1: TRANSACTIONS ===
  const sheet = workbook.addWorksheet('Transactions', {
    views: [{ state: 'frozen', ySplit: 4 }] 
  });
  
  sheet.mergeCells('A1:G1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = `${parseResult.bankName.toUpperCase()} - STATEMENT OF ACCOUNT`;
  titleCell.font = { size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1e3a5f' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };

  sheet.mergeCells('A2:C2');
  sheet.mergeCells('A3:C3');
  
  sheet.getCell('A2').value = `Account Holder: ${parseResult.accountHolder}`;
  sheet.getCell('D2').value = `Account No: ${parseResult.accountNumber}`;
  sheet.getCell('F2').value = `Period: ${parseResult.statementPeriod}`;

  sheet.getCell('A3').value = `Opening Balance: ${formatAsIndianCurrency(parseResult.openingBalance)}`;
  sheet.getCell('D3').value = `Currency: ${parseResult.currency}`;
  sheet.getCell('F3').value = `Closing Balance: ${formatAsIndianCurrency(parseResult.closingBalance)}`;

  for (let r = 2; r <= 3; r++) {
    for (let c = 1; c <= 7; c++) {
      const cell = sheet.getCell(r, c);
      cell.font = { size: 10 };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFf0f4f8' } };
      cell.border = { bottom: { style: 'thin', color: { argb: 'FFd1d5db' } } };
    }
  }

  const headerRow = sheet.getRow(4);
  headerRow.values = ['DATE', 'DESCRIPTION', 'REFERENCE', 'DEBIT (INR)', 'CREDIT (INR)', 'BALANCE', 'CATEGORY'];
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563eb' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  sheet.columns = [
    { key: 'date', width: 14 },
    { key: 'description', width: 45 },
    { key: 'reference', width: 22 },
    { key: 'debit', width: 16 },
    { key: 'credit', width: 16 },
    { key: 'balance', width: 16 },
    { key: 'category', width: 20 },
  ];

  let rowIndex = 5;
  for (const txn of parseResult.transactions) {
    const row = sheet.getRow(rowIndex);
    
    // Convert YYYY-MM-DD to DD-MMM-YYYY
    let displayDate = txn.date;
    try {
      if (txn.date) {
         displayDate = format(new Date(txn.date), 'dd-MMM-yyyy');
      }
    } catch(e) { }

    row.values = {
      date: displayDate,
      description: txn.description,
      reference: txn.reference,
      debit: txn.debit,
      credit: txn.credit,
      balance: txn.balance,
      category: txn.category,
    };

    const isEven = rowIndex % 2 === 0;
    const bgColor = isEven ? 'FFFFFFFF' : 'FFf8faff';

    row.eachCell((cell, colNumber) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgColor } };
      cell.alignment = { vertical: 'middle' };
      
      if (colNumber === 2) {
        cell.alignment.wrapText = true;
      }
      
      if (colNumber >= 4 && colNumber <= 6) {
        cell.alignment.horizontal = 'right';
        cell.numFmt = '#,##0.00';
      }

      if (colNumber === 4 && cell.value) cell.font = { color: { argb: 'FFdc2626' } };
      if (colNumber === 5 && cell.value) cell.font = { color: { argb: 'FF16a34a' } };
      if (colNumber === 6) cell.font = { bold: true };
    });

    rowIndex++;
  }

  // Totals Row
  const totalRow = sheet.getRow(rowIndex + 1);
  totalRow.getCell(3).value = 'TOTAL';
  totalRow.getCell(4).value = { formula: `SUM(D5:D${rowIndex - 1})` };
  totalRow.getCell(5).value = { formula: `SUM(E5:E${rowIndex - 1})` };
  
  totalRow.eachCell((cell) => {
    cell.font = { bold: true };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFfef3c7' } };
    cell.border = { top: { style: 'double', color: { argb: 'FF000000' } } };
    if (cell.col >= 4 && cell.col <= 5) {
      cell.numFmt = '#,##0.00';
      cell.alignment = { horizontal: 'right' };
    }
  });

  // Summary sheets can be added here
  
  return await workbook.xlsx.writeBuffer();
}
