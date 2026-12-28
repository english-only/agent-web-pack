# chart/echarts — Apache ECharts recipes

Three ready option objects for Apache ECharts 6.1.0 (`npm i echarts`), built for
the pack's rules: accessible, targeted-imported, no invented APIs. Every recipe
is a **pure JSON option object** — no functions — so it can be fetched and passed
straight to `setOption()`. Where you need a function (custom value formatting),
extend the object in JS after fetching; see "From JSON to a live chart".

## When to use which chart

| Recipe | Use it when | Do not use it when |
|---|---|---|
| `line.json` | One or more series over an ordered axis (months, days, versions) where the reader should see **trend**. | Points are unordered categories (bar), or parts of a whole (donut). |
| `bar.json` | Comparing **2–3 series across unordered categories** (channels, plans, teams). | Series over time with more than ~20 points (line), or one part-to-whole split (donut). |
| `donut.json` | **Part-to-whole with ≤ 5 slices** where exact comparison matters less than the split. | More than 5 slices (group into "Other" or use a bar), or comparing series over time. |

The three recipes describe one coherent dataset: 6,923 signups in 2026 (line =
monthly; donut = the same total split by plan; bar = the Q4 subset by channel,
Q4 totals 2,979). Change the data, not just one recipe — the numbers agree on
purpose so a mixed dashboard cannot contradict itself.

## Accessibility rules (these are requirements, not tips)

1. **`aria: { enabled: true }` on every option.** With `aria.label.enabled`
   (default `true`) ECharts writes an `aria-label` on the chart DOM describing
   the chart and its data, using `title.text` — so give every chart a real
   `title.text`. The aria *component* must be registered explicitly in the
   targeted import (below); setting the option without registering the
   component does nothing.
2. **Don't rely on colour alone.** For multi-series charts the recipes set
   `aria: { enabled: true, decal: { show: true } }` — decal applique patterns
   differentiate series with texture as well as colour. Keep it for anything
   with more than one series or more than two slices.
3. **Ship a data `<table>` fallback** (as `demo.html` does): a `<figure>` with
   `<figcaption>` naming the chart, the rendered `<div>`, and a real table of
   the same data. Screen-reader-only is not enough — sighted users with the
   chart failing to load (or users with `chart.setOption` failing) read the
   table too. The table is the source of truth for the numbers; regenerate
   both from the same data, never hand-edit one.
4. **Series colours meet ≥ 3:1 against the chart surface** (WCAG 1.4.11):
   `#2563EB` (4.7:1), `#0F766E` (4.5:1), `#B45309` (4.8:1), `#475569` (8.1:1)
   on white. These mirror the `theme/saas` tokens (accent, ink, border,
   surface) plus two extra series hues chosen for contrast — swap in your
   product's own tokens, re-check contrast, and never differentiate two
   neighbouring series by a token pair that only differs in lightness.
5. **Respect `prefers-reduced-motion`:** gate ECharts' entrance animation —
   `animation: false` when the media query matches (demo.html shows how).

## Targeted imports (mandatory — ECharts is ~60 MB unpacked)

Full import (`import * as echarts from 'echarts'`) bundles every chart type
into your bundle. Import only what the option uses:

```js
// line.json needs exactly this registration:
import { init, use } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import {
  TitleComponent,      // title.text (also drives the aria description)
  TooltipComponent,
  GridComponent,       // the cartesian axis system
  AriaComponent        // NOT included by default — required for aria
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

use([LineChart, TitleComponent, TooltipComponent, GridComponent, AriaComponent, CanvasRenderer]);
```

Per-recipe deltas:

| Recipe | `echarts/charts` | extra `echarts/components` |
|---|---|---|
| `line.json` | `LineChart` | — (grid, tooltip, aria, title as above) |
| `bar.json` | `BarChart` | `LegendComponent` |
| `donut.json` | `PieChart` | `LegendComponent` (no `GridComponent` — pies have no axes) |

Renderer: `CanvasRenderer` for default use; `SVGRenderer` instead when the
chart must survive as crisp vector graphics (print, zoomed dashboards) — pick
one, importing both ships both.

## From JSON to a live chart

```js
const res = await fetch('/assets/chart/echarts/recipes/line.json');
const option = await res.json();
// Function-based extension lives in JS, not in the JSON:
option.tooltip.valueFormatter = (v) => Number(v).toLocaleString('en-US');
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  option.animation = false;
}
const chart = init(document.getElementById('chart'), null, { renderer: 'canvas' });
chart.setOption(option);
```

Known v6.1.0 notes (verified against the official changelog): the default
theme changed in 6.0 (legend now defaults to bottom — these recipes set legend
positions explicitly), `tooltip.valueFormatter`'s second argument is now the
*raw* data index, and bars no longer overflow the grid rectangle.

## Verify

`node scripts/test-charts.mjs` — parses every recipe, checks the required
structure (`series` + `xAxis`/`yAxis` or `series[].type: 'pie'`,
`aria.enabled === true`) and runs `npx html-validate` on `demo.html`.

The demo must be served over http (ES modules do not load from `file://`) and
needs `npm i echarts@6.1.0` in the repo root, from where the importmap points.
It also carries a one-line `process.env` shim for zrender's node-oriented ESM
build; bundlers define that global at build time, so the shim is demo-only.
The product name and data are demo placeholders; the recipes are the asset.
