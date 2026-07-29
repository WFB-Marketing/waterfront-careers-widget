# Repository instructions

This repository powers the shared public careers widget for Waterfront Brands websites.

## Default scope

For routine job opening or closing requests, edit only `jobs.json`. Do not redesign the widget or change deployment files unless the user explicitly asks.

## Job data rules

- Preserve closed jobs for reference by setting `active` to `false`; do not delete them unless explicitly asked.
- Use only these brand values: `all`, `shoremaster`, `hydrohoist`, `tide-tamer`, `neptune`, `waterfront`.
- A job may be assigned to multiple brands.
- Keep `id` values unique, lowercase, readable, and hyphenated.
- Keep summaries website-friendly and factual. Do not invent pay, schedules, benefits, locations, or responsibilities.
- Preserve the supplied Indeed URL as the application destination.
- Use `YYYY-MM-DD` for `publishDate` and `expiresDate`, or use `null`.
- Never add applicant information, credentials, tokens, or other sensitive data.

## Required checks

After changing `jobs.json`, run:

```bash
npm run build
```

Fix all validation errors before completing the task. Confirm that `jobs-data.js` was regenerated.
