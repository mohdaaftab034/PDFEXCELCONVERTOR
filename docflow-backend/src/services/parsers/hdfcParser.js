import { categorizeTransaction } from './bankParser.js';
import { parse as dateParse, isValid, format } from 'date-fns';

function parseAmount(str) {
  if (!str) return null;
  const cleanStr = str.replace(/[₹$,Rs. ]/gi, '').replace(/,/g, '');
  const isNegative = cleanStr.includes('Dr') || cleanStr.includes('(') || cleanStr.startsWith('-');
  let num = parseFloat(cleanStr.replace(/Dr|Cr|\(|\)/gi, ''));
  if (isNaN(num)) return null;
  return isNegative ? -num : num;
}

export async function parse(rawText, tableRows, options) {
  const transactions = [];
  const warnings = [];
  let openingBalance = 0;
  let closingBalance = 0;

  // Simple heuristic for HDFC rows
  // Date | Narration | Chq./Ref.No. | Value Dt | Withdrawal | Deposit | Balance
  for (const row of tableRows) {
    if (row.length < 5) continue; // too short
    
    const dateStr = row[0] || '';
    if (dateStr.match(/^\d{2}\/\d{2}\/\d{2,4}$/)) {
      // Looks like a date
      // DD/MM/YY
      let debit = null;
      let credit = null;
      let balance = null;
      
      const narration = row[1] || '';
      const ref = row[2] || '';
      
      // Values are towards the end
      const len = row.length;
      if (len >= 6) {
        let wdlStr = row[len - 3] || '';
        let depStr = row[len - 2] || '';
        let balStr = row[len - 1] || '';
        
        // HDFC sometimes merges value date with withdrawal. We have to be flexible.
        debit = parseAmount(wdlStr);
        credit = parseAmount(depStr);
        balance = parseAmount(balStr);
      }

      transactions.push({
        date: dateStr, // could normalize
        description: narration.trim(),
        reference: ref.trim(),
        debit: debit > 0 ? debit : null,
        credit: credit > 0 ? credit : null,
        balance: balance,
        category: categorizeTransaction(narration),
      });
    } else {
      // Maybe continuation
      if (transactions.length > 0 && !dateStr.includes('Balance')) {
        transactions[transactions.length - 1].description += ' ' + row.join(' ').trim();
      }
    }
  }

  return {
    transactions,
    bankName: 'HDFC Bank',
    accountNumber: 'XXXX',
    accountHolder: '',
    statementPeriod: '',
    currency: 'INR',
    openingBalance,
    closingBalance,
    warnings,
  };
}
