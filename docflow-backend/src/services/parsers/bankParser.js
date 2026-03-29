import { extractTextFromBuffer, extractTablesFromBuffer, isScannedPDF, getPageCount } from '../pdf/pdfExtractor.js';
import { parse as genericParse } from './genericParser.js';
import { parse as hdfcParse } from './hdfcParser.js';
import { parse as iciciParse } from './icicIParser.js';
import { parse as sbiParse } from './sbiParser.js';
import { parse as axisParse } from './axisParser.js';
import { parse as kotakParse } from './kotakParser.js';
import logger from '../../utils/logger.js';

export function detectBankFormat(text) {
  const snippet = text.substring(0, 1000).toUpperCase();
  if (snippet.includes('HDFC BANK') || snippet.includes('HDFCBANK.COM')) return 'hdfc';
  if (snippet.includes('ICICI BANK') || snippet.includes('ICICIBANK.COM')) return 'icici';
  if (snippet.includes('STATE BANK OF INDIA') || snippet.includes(' SBI')) return 'sbi';
  if (snippet.includes('AXIS BANK') || snippet.includes('AXISBANK.COM')) return 'axis';
  if (snippet.includes('KOTAK MAHINDRA') || snippet.includes('KOTAK.COM')) return 'kotak';
  if (snippet.includes('PUNJAB NATIONAL BANK') || snippet.includes(' PNB')) return 'pnb';
  if (snippet.includes('BANK OF BARODA') || snippet.includes('BANKOFBARODA')) return 'bob';
  if (snippet.includes('YES BANK') || snippet.includes('YESBANK.IN')) return 'yes';
  if (snippet.includes('INDUSIND BANK')) return 'indusind';
  return 'unknown';
}

export function categorizeTransaction(description) {
  const desc = description.toUpperCase();
  
  const rules = {
    'Food & Dining': ['SWIGGY', 'ZOMATO', 'UBER EATS', 'RESTAURANT', 'CAFE', 'PIZZA', 'BURGER', 'HOTEL'],
    'Shopping': ['AMAZON', 'FLIPKART', 'MYNTRA', 'NYKAA', 'AJIO', 'MEESHO', 'SNAPDEAL'],
    'Transportation': ['UBER', 'OLA', 'RAPIDO', 'METRO', 'IRCTC', 'RAILWAYS', 'PETROL', 'FUEL', 'HP', 'INDIAN OIL'],
    'Utilities': ['ELECTRICITY', 'BESCOM', 'MSEB', 'TATA POWER', 'WATER', 'GAS', 'MAHANAGAR'],
    'Mobile/Internet': ['AIRTEL', 'JIO', 'BSNL', 'VI', 'VODAFONE', 'RECHARGE', 'BROADBAND'],
    'Entertainment': ['NETFLIX', 'HOTSTAR', 'PRIME VIDEO', 'SPOTIFY', 'BOOKMYSHOW', 'PVR', 'INOX'],
    'Health': ['PHARMACY', 'MEDICAL', 'HOSPITAL', 'APOLLO', 'FORTIS', 'CIPLA', 'MEDPLUS'],
    'Education': ['SCHOOL', 'COLLEGE', 'UNIVERSITY', 'COACHING', 'BYJU', 'UNACADEMY', 'COURSERA'],
    'Investment': ['MUTUAL FUND', 'ZERODHA', 'GROWW', 'UPSTOX', 'SIP', 'LIC', 'INSURANCE'],
    'ATM Withdrawal': ['ATM WDL', 'ATM CASH', 'CASH WITHDRAWAL'],
    'Transfer': ['NEFT', 'IMPS', 'RTGS', 'UPI', 'TRANSFER'],
    'Salary': ['SALARY', 'SAL ', 'PAYROLL', 'HRA', 'CTC'],
    'EMI/Loan': ['EMI', 'LOAN', 'EQUATED', 'BAJAJ', 'HDFC LOAN'],
  };

  for (const [category, keywords] of Object.entries(rules)) {
    if (keywords.some(kw => desc.includes(kw))) {
      return category;
    }
  }
  
  return 'Other';
}

export async function parseBankStatement(pdfBuffer, options = {}) {
  // If we already detected the bank or pass options, use it, else generic logic
  let extractedText, tableRows;
  
  if (options.extractedText && options.tableRows) {
    extractedText = options.extractedText;
    tableRows = options.tableRows;
  } else {
    // Basic fallback if not provided
    const textData = await extractTextFromBuffer(pdfBuffer);
    extractedText = textData.text;
    tableRows = await extractTablesFromBuffer(pdfBuffer);
  }

  let bankFormat = options.bankFormat || detectBankFormat(extractedText);
  let parseResult;

  try {
    switch (bankFormat) {
      case 'hdfc':
        parseResult = await hdfcParse(extractedText, tableRows, options);
        break;
      case 'icici':
        parseResult = await iciciParse(extractedText, tableRows, options);
        break;
      case 'sbi':
        parseResult = await sbiParse(extractedText, tableRows, options);
        break;
      case 'axis':
        parseResult = await axisParse(extractedText, tableRows, options);
        break;
      case 'kotak':
        parseResult = await kotakParse(extractedText, tableRows, options);
        break;
      default:
        parseResult = await genericParse(extractedText, tableRows, options);
        break;
    }
  } catch (error) {
    logger.warn(`Specific parser failed for ${bankFormat}, falling back to generic`, error);
    parseResult = await genericParse(extractedText, tableRows, options);
  }

  // Ensure bankName is set
  if (!parseResult.bankName || parseResult.bankName === 'Detected Bank') {
    parseResult.bankName = bankFormat.toUpperCase();
  }

  return parseResult;
}
