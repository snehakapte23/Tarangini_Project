// [seriousness, how the app handles it] for each issue code.
export const ALERT_INFO = {
  INVALID_RECORD: ['High', 'Left out of all calculations. The original row stays in the table.'],
  BAD_DATE: ['High', 'Left out of all calculations. The date was not guessed.'],
  ID_CONFLICT: ['High', 'Every version is left out until someone checks the source.'],
  SUSPECT_VALUE: ['High', 'Left out of totals and charts unless you choose the assumed correction.'],
  LOAN_ORDER: ['Medium', 'Shown as filed. Neither date was changed.'],
  MISSING_YEAR: ['Medium', 'Shown as a gap, never as zero. No value was estimated.'],
  REVISED_ACCOUNTS: ['Low', 'The version marked Revised, otherwise the latest, is used. The others are kept.'],
  ODD_FILING_DATE: ['Medium', 'Shown as filed. The date may be wrong and was not changed.'],
  LATE_ACCOUNTS: ['Low', 'Used as filed. Noted only.'],
  DUPLICATE: ['Low', 'Counted once. Both original records are kept.'],
  DATE_FORMAT: ['Low', 'Read as day/month/year. The file is unchanged.'],
};
