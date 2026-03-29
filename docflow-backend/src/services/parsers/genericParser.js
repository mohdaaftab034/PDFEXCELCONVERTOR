import { categorizeTransaction } from './bankParser.js';
import { parse as dateParse, isValid, format } from 'date-fns';

function parseAmount(str) {
  if (!str) return null;
  let cleanStr = str.replace(/[₹$,Rs.]/gi, '').replace(/,/g, '').trim();
  if (cleanStr === '') return null;
  const isNegative = cleanStr.includes('Dr') || cleanStr.includes('DR') || cleanStr.includes('(') || cleanStr.startsWith('-');
  let num = parseFloat(cleanStr.replace(/Dr|Cr|DR|CR|\(|\)/gi, ''));
  if (isNaN(num)) return null;
  return isNegative ? -num : num;
}

export async function parse(rawText, tableRows, options) {
  let headerIndex = -1;
  let columnMap = {};
  
  const keywords = ['date', 'narration', 'description', 'particulars', 'debit', 'withdrawal', 'credit', 'deposit', 'balance', 'amount', 'ref', 'chq'];

  // 1. Column detection phase
  let highestScore = 0;
  for (let i = 0; i < Math.min(tableRows.length, 50); i++) {
    const row = tableRows[i];
    let score = 0;
    const currentMap = {};
    
    for (let c = 0; c < row.length; c++) {
      const cellLower = (row[c] || '').toLowerCase();
      if (cellLower.includes('date')) { score++; currentMap.date = c; }
      else if (cellLower.includes('narration') || cellLower.includes('description') || cellLower.includes('particulars')) { score++; currentMap.description = c; }
      else if (cellLower.includes('ref') || cellLower.includes('chq')) { score++; currentMap.ref = c; }
      else if (cellLower.includes('debit') || cellLower.includes('withdrawal')) { score++; currentMap.debit = c; }
      else if (cellLower.includes('credit') || cellLower.includes('deposit')) { score++; currentMap.debit = (currentMap.debit === undefined) ? c : currentMap.debit; currentMap.credit = c; }
      else if (cellLower.includes('balance')) { score++; currentMap.balance = c; }
    }
    
    if (score >= 3 && score > highestScore) {
      highestScore = score;
      headerIndex = i;
      columnMap = currentMap;
    }
  }

  // Fallback map if heuristic fails
  if (headerIndex === -1) {
    columnMap = { date: 0, description: 1, ref: 2, debit: 3, credit: 4, balance: 5 };
  }

  const transactions = [];
  const warnings = [];

  const dateFormats = [
    'dd/MM/yyyy', 'dd-MM-yyyy', 'dd/MM/yy', 'dd-MM-yy',
    'dd MMM yyyy', 'dd-MMM-yyyy', 'dd MMM yy', 'yyyy-MM-dd'
  ];

  function tryParseDate(dateStr) {
    if (!dateStr) return null;
    const cleanDate = dateStr.trim();
    for (const fmt of dateFormats) {
      const parsed = dateParse(cleanDate, fmt, new Date());
      if (isValid(parsed)) return format(parsed, 'yyyy-MM-dd');
    }
    return null;
  }

  for (let i = headerIndex + 1; i < tableRows.length; i++) {
    const row = tableRows[i];
    if (!row || row.length === 0) continue;
    
    const rowStr = row.join(' ').toLowerCase();
    if (rowStr.includes('total') || rowStr.includes('subtotal') || rowStr.includes('opening balance') || rowStr.includes('brought forward')) {
      continue;
    }

    const dateCell = row[columnMap.date !== undefined ? columnMap.date : 0];
    const normalizedDate = tryParseDate(dateCell);

    if (normalizedDate) {
      const descCell = row[columnMap.description !== undefined ? columnMap.description : 1] || '';
      const refCell = row[columnMap.ref !== undefined ? columnMap.ref : 2] || '';
      const debitCell = row[columnMap.debit !== undefined ? columnMap.debit : 3];
      const creditCell = row[columnMap.credit !== undefined ? columnMap.credit : 4];
      const balCell = row[columnMap.balance !== undefined ? columnMap.balance : 5];

      const debit = parseAmount(debitCell);
      const credit = parseAmount(creditCell);
      const balance = parseAmount(balCell);

      transactions.push({
        date: normalizedDate,
        description: descCell.trim(),
        reference: refCell.trim(),
        debit: debit > 0 ? debit : null,
        credit: credit > 0 ? credit : null,
        balance: balance !== null ? Math.abs(balance) : null,
        category: categorizeTransaction(descCell),
      });
    } else {
      // Continuation row
      if (transactions.length > 0) {
        const descCell = row[columnMap.description !== undefined ? columnMap.description : 1] || row[0] || '';
        if (descCell.trim().length > 0) {
          transactions[transactions.length - 1].description += ' ' + descCell.trim();
        }
      }
    }
  }

  // Balance validation
  let failedCount = 0;
  for (let i = 1; i < transactions.length; i++) {
    const prev = transactions[i - 1];
    const curr = transactions[i];
    if (prev.balance !== null && curr.balance !== null) {
      const expectedBal = prev.balance - (curr.debit || 0) + (curr.credit || 0);
      if (Math.abs(expectedBal - curr.balance) > 0.1) {
        failedCount++;
      }
    }
  }

  if (transactions.length > 0 && failedCount / transactions.length > 0.1) {
    warnings.push('Balance checks failed for more than 10% of transactions. Please verify extracted amounts.');
  }

  return {
    transactions,
    bankName: 'Detected Bank',
    accountNumber: 'XXXX',
    accountHolder: 'Account Holder',
    statementPeriod: '',
    currency: 'INR',
    openingBalance: transactions.length > 0 ? (transactions[0].balance || 0) : 0,
    closingBalance: transactions.length > 0 ? (transactions[transactions.length - 1].balance || 0) : 0,
    warnings,
  };
}
