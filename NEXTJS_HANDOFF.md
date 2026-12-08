# ResNova Academic Press: UI prototype to Next.js handoff

Read this first. This repo is the **approved front-end prototype** (plain HTML, CSS, JS; no build step, no backend).
Your job is to rebuild these pages in the owner's Next.js application so that they look and behave the same.

## 1. The product
A publisher of textbooks, edited volumes and book chapters (also a journal, conferences, IPR services).
Users are authors, editors and researchers, mainly in India. Books and chapters **must be indexable by Google Scholar**.

## 2. Run the prototype
Serve the folder over HTTP (pages are fetched, so `file://` fails), e.g. `python -m http.server 8000`, open `http://localhost:8000`.
Treat the running prototype as the visual reference. Compare at 1280px and 390px, light and dark.

## 3. Routes

| Prototype hash | Markup | CSS (`css/`) | Script (`js/`) | Suggested Next.js route |
|---|---|---|---|---|
| `#home` | `index.html` (`#pg-home`) | home | home | `/` |
| `#about` | `index.html` (`#pg-about`) | about-us | | `/about` |
| `#contact` | `index.html` (`#pg-contact`) | contact-us | contact | `/contact` |
| `#books` | `userPages/books-list.html` | books-list | router | `/books` |
| `#book-details/:id` | `userPages/book-details.html` | book-details | book-details | `/books/[slug]` |
| `#chapters` | `userPages/book-chapters-list.html` | book-chapters-list | book-chapters | `/book-chapters` |
| `#chapter-details/:id` | `userPages/book-chapter-details.html` | book-chapter-details | book-chapters | `/book-chapters/[slug]` |
| `#chapter/:id` | `userPages/chapter-detail-page.html` | chapter-detail-page | chapter-detail | `/chapters/[slug]` |
| `#author/:id` | `userPages/author-detail-page.html` | author-detail-page | author-detail | `/authors/[slug]` |
| `#editor/:id` | `userPages/editor-detail-page.html` | author-detail-page | author-detail | `/editors/[slug]` |
| `#book-guidelines` | `userPages/textbook-author-guidelines.html` | textbook-author-guidelines | | `/guidelines/textbook` |
| `#chapter-guidelines` | `userPages/book-chapter-author-guidelines.html` | book-chapter-author-guidelines | | `/guidelines/book-chapter` |

- Header and footer live in `index.html`. `components/` and `pages/` are older copies: if they differ from `index.html`, `index.html` wins.
- Submission forms are modals opened by `[data-form="..."]`. Each file in `forms/` holds a JSON spec (`#fm-spec`) rendered by `js/forms.js`
  (multi-step, validation, review): `book-chapter-manuscript`, `text-book-manuscript`, `recruitment-form`.
- Search window: `js/search-modal.js`, `css/search-modal.css`.
- Shared behaviour (theme toggle, skip link, sticky submit bar, phone filter drawer): `js/ui.js`.

## 4. Styling rules

**Sources of truth:** `css/global.css` (palette and tokens), `color.css` (button tokens), `css/enhancements.css` (loaded late; overrides).
`search-modal.css` loads after it. `font.css` is **not linked**; ignore it. Page files also redefine some `:root` tokens.

**Fonts:** Montserrat (headings, 500/600/700) and Open Sans (body, 400/600/700). Use `next/font`. Do not change them.

**Light palette:** background `#FFFFFF`, surface `#F5F6F7`, border `#D6D0C4`, navy `#0A2540`, muted `#5B6B7F`,
coral `#EF8557` (hover `#E5733F`), link `#226192`, cyan `#A7EBF2`, teal `#54ACBF`, primary button `#1E5292`.

**Dark palette** (only under `:root[data-theme="dark"]`): page `#0D1521`, card `#131E2E`, header/footer/feature panel `#1B2A3F`,
border `#2A3B54`, text `#E6EDF5`, muted `#9FB0C5`, link `#7CC4D4`, button `#3B74C4`, info highlight `#416164` with white text.
Never change a light value while working on dark.

**Desktop scale (`min-width:1025px`)** (enhancements.css section 16):
- `--ui: .8` multiplies spacing and component sizes, written as `calc(Npx * var(--ui,1))`. Phones and tablets use 1.
- Content width is **990px**; footer **1155px**; header full width. See `--wrap-scale`.
- Desktop text sizes (px): small 11, body 12.5, lead 13.75, h4 14.4, h3 16, h2 19, h1 25.6, display 34.
- Book and chapter lists show 5 columns.

In Next.js, port the **computed result** into clean tokens (CSS variables or Tailwind theme). Do not copy the
`calc(... var(--ui))` wrappers or the layered override sections; resolve them. Do not use CSS `zoom`.

**Breakpoints in use:** 380, 480, 640 (tables become cards, filter drawer), 860 (mobile nav, sticky CTA), 1025, 1100.

## 5. Google Scholar and SEO (required)
Source: https://scholar.google.com/intl/en/scholar/inclusion.html (re-check before building).
- Server-render every book and chapter at its **own real URL**. No hash routing.
- Add `citation_title`, one `citation_author` per author, `citation_publication_date`, plus ISBN, first/last page,
  and `citation_pdf_url` (absolute URL, PDF in the same subdirectory as the HTML page).
- PDFs: searchable text, 5MB or less, no Type 3 fonts.
- Provide plain-link browse pages, `sitemap.xml`, `robots.txt`. Abstracts readable without login or clicks.
- Exactly one `h1` per page, holding the page or work title.

## 6. Do not copy these prototype gaps

| Gap | What to build |
|---|---|
| Contact and submission forms only simulate success | Real endpoints, error and loading states, file upload limits |
| Many `href="#"` links (Preview, Login, subject categories, conferences, PDF, store links) | Real routes, or hide until ready |
| Footer social links are `#` (hidden by CSS) | Render only configured URLs |
| Search applies only the keyword, for textbooks | Apply type, dates, author, subject |
| Account button does nothing | Authentication |
| Header brand is an `h1`, so most pages have two | Make the brand a non-heading |
| (Not a gap: client requirement) No online ordering. Users hover or tap a price to order by WhatsApp or phone | Keep this behaviour; no cart or checkout. Make the price reachable by keyboard too |
| Floating chat/call buttons can cover content on phones | Smaller, or hide while scrolling |
| Long line lengths in wide intro paragraphs | Cap near 75 characters |
| Data is hard-coded in HTML | Fetch from the backend; design empty states |
| Journals and Conference pages do not exist | Ask the owner |

**Collapsible phone sections** (guidelines and chapter pages): code exists in `js/ui.js`, but its CSS is commented out
(enhancements.css section 19), so all sections currently show. Ask the owner before building it.

IPR, web development, mobile development and internship pages were deliberately removed. IPR links go to
`https://www.brpublications.com/ipr`.

## 7. Build order
1. Tokens, fonts, theme switch (default light; persist the choice).
2. Header (sticky), footer, floating contact buttons.
3. Shared pieces: buttons (3 variants in `color.css`), book card, tags, panels, tables, breadcrumbs, pagination, modal.
4. Book and chapter detail pages (they carry the indexing requirements), then lists.
5. Home, About, Contact, guidelines, author and editor pages.
6. Forms and search.

## 8. Done means, for each page
- Matches the prototype at 1280px and 390px in light and dark.
- No sideways scrolling; visible keyboard focus; labelled controls; reduced motion respected.
- Text contrast at least 4.5:1.
- Ask the owner before changing colours, fonts or layout. Keep UI copy as in the prototype.
