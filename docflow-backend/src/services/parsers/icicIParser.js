import { categorizeTransaction } from './bankParser.js';

export async function parse(rawText, tableRows, options) {
  // Similar to HDFC but tailored. 
  // S No. | Transaction Date | Value Date | Description | Ref No./Cheque No. | Debit | Credit | Balance
  return {
    transactions: [],
    bankName: 'ICICI Bank',
    accountNumber: 'XXXX',
    accountHolder: '',
    statementPeriod: '',
    currency: 'INR',
    openingBalance: 0,
    closingBalance: 0,
    warnings: [],
  };
}
