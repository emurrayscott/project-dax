# DuckDuckGo Subscription Scorecards (example)

An example reporting dashboard on sample data. Nothing here is an actual DuckDuckGo result.

## Open it
Open `index.html` in a browser. It runs offline: Chart.js is included in `js/vendor/`.

## Files
| Path | What it holds |
|---|---|
| `index.html` | Page markup: the Performance, Scorecard, and Learning Agenda tabs, with their tables and copy |
| `css/dashboard.css` | All styles. Design tokens (colors, font) are in `:root` at the top |
| `js/data.js` | Sample data for the chart: daily series, per-platform series, weekly values |
| `js/dashboard.js` | Tabs, weekly drilldown, chart, metric and platform toggles, week-over-week dropdown |
| `js/vendor/chart.umd.js` | Chart.js 4.4.1 (MIT license) |
| `assets/` | DuckDuckGo and partner logos |

## Definitions
- **CPS** = spend / subscription starts. A subscription start is a Plus trial start or a Pro purchase.
- **Cost per paid subscriber** is the secondary view. It counts a Plus trial only once it converts after 7 days, so it lags a week.
- **Goal** is a $50 CPS. The stop-loss is an $80 CPS.

## Updating the numbers
The table values and copy are written into `index.html`. The chart reads `js/data.js`. To change the sample, edit both so they agree.
