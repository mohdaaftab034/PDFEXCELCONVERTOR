import { categorizeTransaction } from './bankParser.js';

export async function parse(rawText, tableRows, options) {
  return {
    transactions: [],
    bankName: 'Kotak Mahindra Bank',
    accountNumber: 'XXXX',
    accountHolder: '',
    statementPeriod: '',
    currency: 'INR',
    openingBalance: 0,
    closingBalance: 0,
    warnings: [],
  };
}
