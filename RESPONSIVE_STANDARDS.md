# Responsive standards

Rules every page follows. Mobile first; Tailwind's default breakpoints (sm 640, md 768, lg 1024, xl 1280, 2xl 1536). The existing `xs`, `3xl` and `4xl` breakpoints stay, and none are added.

| Topic | Rule |
|---|---|
| Page width | Always use `<Container>`. Gutters are 16px on phones, 24px from sm and 32px from lg. From 1280px it keeps the site's own "80% of the screen" width. |
| Grids | Start with `grid-cols-1`, then add `sm:`, `lg:`, `xl:` columns. In custom columns write `minmax(0,1fr)`, not `1fr`, so long text can't widen the page. |
| Widths | No fixed widths on containers. Use `w-full`, `max-w-*`, flex or grid. |
| Heights | `dvh` units, never `h-screen`. |
| Long text | The body breaks long words. Give flex children `min-w-0`; use `truncate` for one-line text and `break-all` for links and emails. |
| Inputs | 16px text on phones, so iPhones don't zoom in. |
| Tap targets | At least 44x44px below md. Links inside sentences are exempt. Small icons may grow their tap area with `after:absolute after:-inset-*`. |
| Form buttons | `w-full sm:w-auto`. Forms are one column on phones. |
| Navigation | Site menu: row from xl, Sheet below. Dashboard: fixed sidebar from lg; bottom bar plus Sheet below. |
| Lists | Jobs and applicants are cards at every size. There are no data tables. |
| Dialogs and sheets | Fit 320px: `max-w-[calc(100%-2rem)] max-h-[90dvh] overflow-y-auto`; sheets scroll. |
| Filters | A column from lg, a Sheet below. |
| Tabs | One scrolling row on phones. |
| Images | `fill` with `sizes`, or width and height with `w-full`/`w-auto`. |
| Fixed bars | `pb-[env(safe-area-inset-bottom)]`, with `viewportFit: "cover"` in the root layout. |
| Client code | `"use client"` only where state or hooks need it. |

Dark mode is not offered by the site (nothing sets `.dark`), so it isn't tested.

Check with `npm run build`, `npm run responsive:serve`, then `npm run responsive:check`.
