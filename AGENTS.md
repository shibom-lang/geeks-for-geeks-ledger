# Repository Guidelines

## Project Structure

This is a small CommonJS Node/Express application. `server.js` starts the app; `config.js` contains shop, GST, coupon, and inventory settings. API handlers live in `routes/`, business logic and JSON persistence in `lib/`, and the browser UI in `public/` (`index.html`, `js/app.js`, `css/style.css`). `data/db.json` holds the local products, orders, customers, settlements, and audit log. `docs/` contains the architecture diagram. There is no project test directory.

## Setup and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`; the default port is 3000, configurable with `PORT`.
- `npm test` is currently a placeholder that exits with an error. There is no build or lint script.

## Coding Style

Follow the existing JavaScript style: two-space indentation, CommonJS `require`/`module.exports`, single-quoted strings, semicolons, and camelCase function and variable names. Keep route handlers in `routes/` and reusable domain logic in `lib/`. Use lowercase filenames such as `gst-reports.js` for new modules. Keep JSON formatted with two-space indentation. No formatter or linter is configured.

## Testing

No test framework or automated project tests are configured, and there is no coverage requirement. For behavior changes, describe the manual checks performed. Order and settlement requests write to `data/db.json`; preserve a backup or use disposable data when exercising write flows so sample records are not accidentally changed.

## Commits and Pull Requests

Git history is not present in this checkout, so established commit conventions could not be confirmed. Use a short imperative subject, for example `Fix checkout GST rounding`. Pull requests should explain the user-visible change, list verification performed, call out changes to persisted data or configuration, and include a screenshot for UI changes. Link a related issue when one exists.

## Security and Configuration

Do not commit real customer data or credentials. `config.js` currently contains an admin key and sample shop details; treat them as development values, and use environment-backed secrets before exposing the app beyond a trusted local environment. Changes to pricing, GST, coupons, inventory, or Khata should account for their callers in both routes and reports/invoices.

## Additional

Do not alays agree with me use council of gent just like random forest then decide which is best and argue  with yourself
-Don't bias my opinion if i am logiovcqlly correrct then think and tell me i am right oor wronmg
and dont amke code complex jut to fix one bug dont overite code anfd amke it slow
