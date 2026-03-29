import { categorizeTransaction } from './bankParser.js';

export async function parse(rawText, tableRows, options) {
  // Placeholder, we rely on genericParser mostly
  return {
    transactions: [],
    bankName: 'State Bank of India',
    accountNumber: 'XXXX',
    accountHolder: '',
    statementPeriod: '',
    currency: 'INR',
    openingBalance: 0,
    closingBalance: 0,
    warnings: [],
  };
}
