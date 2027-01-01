export const UNIT_TO_RUPEES = { rupees: 1, lakhs: 100_000, crores: 10_000_000 };

// Fields each form needs, besides id, form and filed.
export const REQUIRED_FIELDS = {
  Incorporation: ['directors', 'capital_inr'],
  Accounts: ['financial_year', 'unit', 'revenue', 'profit'],
  'Annual return': ['financial_year', 'shareholders'],
  'Share allotment': ['shares', 'raised_inr'],
  'Loan registered': ['lender', 'amount_inr'],
  'Loan repaid': ['lender', 'amount_inr'],
  'Director left': ['name'],
  'Director joined': ['name'],
};

export const NUMBER_FIELDS = ['capital_inr', 'revenue', 'profit', 'shareholders', 'shares', 'raised_inr', 'amount_inr'];

// A year this many times away from BOTH neighbours is suspicious.
export const SUSPECT_RATIO = 10;

export const makeIssue = (severity, code, message, ids = []) => ({ severity, code, message, ids });

// 2019 -> "2019-20"
export const fyLabel = (startYear) => `${startYear}-${String((startYear + 1) % 100).padStart(2, '0')}`;
export const fyStart = (label) => Number(label.slice(0, 4));
