# section/pricing

Plans as a real `<table>`: plans are columns, attributes are rows, prices
set at display size. The wrapper is a labelled, focusable scroll region,
so a phone scrolls the table instead of the page.

Use for two to four comparable plans. Not for one plan (card + button),
quote-calls, or div-based "tables" a screen reader cannot navigate row by
row. In a page, demote the heading one level (h2).

A11y: `scope` on every header cell; the scroll region is keyboard-focusable
and labelled; all text ≥4.5:1; nothing interactive below 44px.
