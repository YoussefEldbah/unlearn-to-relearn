# UNlearn To RElearn

A lightweight, static educational knowledge platform for UNlearn To RElearn, founded by Mariam Mahana.

The website is built with HTML5, CSS3 and vanilla JavaScript ES6+. It has no build step, no framework, no backend and no paid services. All public content is stored in JSON files so the layout does not need to change when content is added.

## What is included

- Responsive homepage with a custom puzzle-inspired SVG hero
- Opportunities hub with search, category filters, sorting and reset
- Reusable detail pages for opportunities, stories, initiatives and articles
- Voices Without Borders introduction with no unpublished participant content
- Initiatives page featuring the supplied Global Workshop poster
- Resources library with search and filters
- About Us and Join Us pages
- FAQ accordion, accessible mobile navigation, lightbox and back-to-top button
- Custom 404 page, SEO metadata, Open Graph tags and JSON-LD organization data
- Empty states for all content that has not been approved yet

## Technology stack

- HTML5, CSS Grid, Flexbox and CSS custom properties
- Vanilla JavaScript ES6+ with native `fetch`, `IntersectionObserver` and `<dialog>`
- JSON files for public content
- Inline SVG icon sprite and custom SVG illustrations
- Google Fonts (Plus Jakarta Sans for headings, Inter for body text) with system fallbacks

No React, Next.js, Angular, Vue, build tools, databases, authentication or APIs are used.

## Project structure

```text
MARIAM WEB/
├── index.html
├── opportunities.html
├── opportunity-details.html
├── voices.html
├── story-details.html
├── initiatives.html
├── initiative-details.html
├── resources.html
├── article-details.html
├── about.html
├── join.html
├── 404.html
├── assets/
│   ├── Original supplied images (unchanged filenames)
│   ├── favicon.svg
│   ├── icons/sprite.svg
│   └── optimized/logo-navy.png, logo-navy.webp
├── css/
│   ├── variables.css
│   ├── style.css
│   ├── components.css
│   └── responsive.css
├── js/
│   ├── content.js
│   ├── main.js
│   ├── filters.js
│   └── details.js
├── data/
│   ├── site-config.json
│   ├── opportunities.json
│   ├── stories.json
│   ├── initiatives.json
│   ├── workshops.json
│   ├── articles.json
│   ├── events.json
│   └── faq.json
├── .gitignore
├── README.md
└── CONTENT_GUIDE.md
```

## Run locally

JSON files are loaded with `fetch()`, which browsers block for `file://` URLs. Use a simple static server:

```powershell
cd "E:\MARIAM WEB"
python -m http.server 8000
```

Then open `http://localhost:8000/` in a browser.

Any static server works (for example `npx serve .`). Do not open the HTML files by double-clicking them if you want the JSON-driven sections to load.

## Deploy to GitHub Pages

1. Create a GitHub repository, for example `unlearn-to-relearn`.
2. Review the files and confirm that no private, unapproved or reference-only assets are included. `.gitignore` already excludes the three colour reference images and the two participant posters.
3. Upload or push the project files. Do not publish to a public repository without the founder's explicit authorization.
4. In the repository, open **Settings** → **Pages**.
5. Under **Build and deployment**, select **Deploy from a branch**.
6. Choose the `main` branch and the `/ (root)` folder.
7. Save the configuration and wait for the site to publish.
8. Verify every page and image on the published URL.

All paths are relative, so the site also works under a repository subpath such as `https://username.github.io/unlearn-to-relearn/`.

## Image assets

- Original supplied images remain directly in `assets/` with their original filenames. None were renamed, moved, replaced or overwritten.
- `assets/optimized/logo-navy.webp` and `logo-navy.png` are separate derivatives of the official logo. They remove the large white margins and recolour the artwork to navy. The original logo file is untouched.
- The Global Workshop poster is displayed with `object-fit: contain` inside a neutral frame so its proportions and content are preserved.
- The three colour reference images and the two participant posters are excluded from public deployment by `.gitignore`. Do not remove those entries until the founder confirms publication permission.
- When adding an image with spaces in its filename, use URL-encoded relative paths, for example `assets/WhatsApp%20Image%202026-11-19%20at%208.37.37%20PM.jpeg`.

## Editing content

Public text and navigation live in `data/site-config.json`. Lists of opportunities, stories, initiatives, workshops, articles, events and FAQ entries live in their matching JSON files. See `CONTENT_GUIDE.md` for field definitions and examples.

Basic workflow:

1. Edit the relevant JSON file.
2. Validate the JSON (for example with `python -m json.tool data/opportunities.json`).
3. Refresh the page in the browser.
4. Add approved image files to `assets/` if the entry needs an image.

Only publish content that has been approved. Nothing private should be stored in public JSON files, Git history or browser storage.

## Performance and accessibility notes

- No animation or UI framework; only a small amount of vanilla JavaScript.
- Below-the-fold images use `loading="lazy"` and `decoding="async"`, with explicit width and height where known.
- Scroll reveals use `IntersectionObserver` and fall back to visible content.
- `prefers-reduced-motion` disables animation and smooth scrolling.
- Semantic landmarks, skip link, keyboard-accessible navigation, visible focus, native `<details>` FAQ and an accessible `<dialog>` lightbox are included.
- Colour choices use the refined navy and teal palette; participant and colour reference images are not used as interface colours.

## Future development

The current version intentionally has no accounts, forms, database, admin dashboard or submission workflow. The structure is prepared for:

- External Google Forms links for submissions, reviewed manually by the founder
- Content management and approval tooling
- Saved opportunities and recommendations
- Additional languages
- More initiatives, stories and resources

Add these as separate modules later rather than changing the public content files into a private data store.

## Missing official content

The following items are intentionally absent or provisional: founding story, official mission and vision, founder biography and portrait, HERizon details, confirmed participant stories and permissions, detailed workshop logistics, verified opportunities, articles and guides, impact statistics, social/contact links, contribution form URLs and event dates. See `CONTENT_GUIDE.md` for a checklist.
