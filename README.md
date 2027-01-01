# Filings dashboard

## Run
Needs Node.js 20.19+ or 22.12+.

    npm install
    npm test                        # unit tests
    npm run report                  # results in the terminal
    npm run report -- --corrected   # with suggested unit corrections
    npm run dev                     # dashboard at http://localhost:5173

## Folders
    public/data/filings.json   source of truth (never edited)
    src/domain/                plain JavaScript logic
    src/components, hooks      React dashboard
    tests/                     one test file per module
    scripts/report.js          terminal report

## Flow
load -> validate -> normalise -> reconcile -> analyse -> calculate
(buildDashboard.js runs these in order)

## Assumptions
- Indian financial year (April to March).
- "Revised" accounts win, then the latest filing date.
- A value 10x away from both neighbours is suspect and excluded unless corrections are on.
- The first and last years cannot be judged by that rule.

## AI chats
My full AI conversations are in the [ai-chats](ai-chats/) folder.
