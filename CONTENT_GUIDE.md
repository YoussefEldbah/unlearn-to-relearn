# Content Guide

This guide explains how to change website content without editing layouts. Files in `data/` are public: anything placed in them can be read by anyone who can access the repository. Never put private drafts, personal contact details or unapproved participant information in these files.

All examples in this document are **NON-PUBLIC EXAMPLES**. They demonstrate structure only. Do not copy them into the deployed website as if they were real entries.

## Before publishing anything

- Confirm the information with the founder.
- Confirm permission for every named person and every image.
- Use only relative image paths that exist in the repository.
- Do not add private drafts to public JSON files.
- Do not add invented dates, deadlines, statistics, partners or quotes.
- Validate JSON after editing: `python -m json.tool data/opportunities.json`.

## General rules

- `id`: stable unique identifier, lowercase with hyphens.
- `slug`: URL-friendly identifier used in `?id=...` links. Use the `id` if no separate slug is needed.
- `status`: use `"published"` only when approved. Entries with any other status are not rendered.
- `featured`: `true` for items that should appear first on the homepage.
- `publicationDate`, `dateAdded`, `lastUpdated`: ISO dates such as `2026-11-29`.
- Image fields: relative paths such as `assets/my-image.jpg`, with spaces encoded as `%20`.
- Optional fields may be omitted or set to an empty string; the page will leave them out gracefully.

## site-config.json

Controls site name, founder name, navigation, homepage copy, page introductions, contribution types, FAQ headings and footer columns.

Text elements in HTML use `data-text="path.to.value"`. Links use `data-link="path.to.href"`. Images use `data-image-src` and `data-image-alt`. Input placeholders use `data-placeholder`.

To change a headline, find its path in the file and edit the string. Keep the key names unchanged.

### Adding or changing contact and social links

`data/site-config.json` intentionally has no contact email, phone number or social accounts because none have been confirmed. When confirmed, add a `footer.contact` array and a `footer.social` array, then add matching markup in `index.html` and rendering code in `js/main.js`. Do not invent links in the meantime.

### Updating founder information

- Homepage: `home.founder.name`, `home.founder.role`, `home.founder.text`.
- About page: `pages.about.founderText`.
- Site metadata: `site.founder`.
- Structured data in the HTML `<head>` also contains the founder name and must be updated.

The founder portrait does not exist yet. When supplied, add the image to `assets/`, then add a proper `<img>` with meaningful alt text inside the founder panel. Do not generate a placeholder portrait.

## Adding a new opportunity

Edit `data/opportunities.json`. Add an object to the `items` array.

```jsonc
// NON-PUBLIC EXAMPLE — structure only
{
  "id": "example-opportunity",
  "slug": "example-opportunity",
  "title": "Example Opportunity Title",
  "organization": "Example Organization",
  "category": "scholarships",
  "country": "Example Country",
  "location": "Online",
  "shortDescription": "One or two factual sentences.",
  "description": "A longer verified description.",
  "eligibilityRequirements": ["Requirement one", "Requirement two"],
  "benefits": ["Benefit one", "Benefit two"],
  "applicationDeadline": "2027-01-31",
  "applicationInstructions": "Verified application steps.",
  "officialApplicationUrl": "https://example.org/apply",
  "sourceUrl": "https://example.org/source",
  "dateAdded": "2026-11-29",
  "lastUpdated": "2026-11-29",
  "featured": false,
  "status": "published"
}
```

Valid category values: `scholarships`, `international-programs`, `competitions`, `fellowships`, `internships`, `online-courses`, `volunteering`.

Expired entries remain visible with a "Deadline passed" note. Remove them only when instructed.

The details URL is `opportunity-details.html?id=example-opportunity`.

## Adding a new article

Edit `data/articles.json`.

```jsonc
// NON-PUBLIC EXAMPLE — structure only
{
  "id": "example-guide",
  "slug": "example-guide",
  "title": "Example Guide Title",
  "author": "Approved Author Name",
  "category": "application-guides",
  "coverImage": "assets/example-cover.webp",
  "coverImageAlt": "Description of the cover image.",
  "shortDescription": "Short summary for cards.",
  "introduction": "Opening paragraph.",
  "readingTime": 6,
  "publicationDate": "2026-11-29",
  "content": [
    { "type": "paragraph", "text": "Approved paragraph text." },
    { "type": "heading", "text": "Approved heading" },
    { "type": "list", "items": ["First point", "Second point"] }
  ],
  "relatedResources": [{ "id": "another-guide", "slug": "another-guide", "title": "Related Guide" }],
  "status": "published"
}
```

Valid resource categories: `educational-articles`, `scholarship-guides`, `application-guides`, `personal-statement-resources`, `learning-resources`, `useful-links`.

The details URL is `article-details.html?id=example-guide`.

## Adding a new story

Do not add a story until the participant has given permission. Edit `data/stories.json`.

```jsonc
// NON-PUBLIC EXAMPLE — structure only
{
  "id": "example-story",
  "slug": "example-story",
  "participantName": "Approved Participant Name",
  "country": "Approved Country",
  "coverImage": "assets/approved-cover.webp",
  "coverImageAlt": "Description of the approved image.",
  "storyTitle": "Approved Story Title",
  "shortIntroduction": "Short factual introduction.",
  "fullStory": ["First approved paragraph.", "Second approved paragraph."],
  "relatedImages": [
    { "src": "assets/approved-image.webp", "alt": "Approved image description.", "caption": "Optional caption" }
  ],
  "publicationDate": "2026-11-29",
  "status": "published"
}
```

The details URL is `story-details.html?id=example-story`.

The supplied Jonathan Baschek and Victor R. Barrios posters are excluded from deployment until permission is confirmed. The website does not publish their names, ages, images or stories in public JSON files.

## Adding a new initiative

Edit `data/initiatives.json`.

```jsonc
// NON-PUBLIC EXAMPLE — structure only
{
  "id": "example-initiative",
  "slug": "example-initiative",
  "title": "Approved Initiative Title",
  "shortDescription": "Short verified summary.",
  "fullDescription": ["Approved paragraph one.", "Approved paragraph two."],
  "objectives": ["Approved objective one", "Approved objective two"],
  "coverImage": "assets/approved-cover.webp",
  "coverImageAlt": "Description of the cover image.",
  "gallery": [
    { "src": "assets/approved-image.webp", "alt": "Description for the lightbox." }
  ],
  "date": "2026-11-29",
  "status": "published",
  "featured": false,
  "relatedActivities": [],
  "lastUpdated": "2026-11-29"
}
```

The details URL is `initiative-details.html?id=example-initiative`. Gallery images open in an accessible lightbox.

HERizon is intentionally not in `initiatives.json`. When the official purpose and objectives are supplied, add an entry following this structure and remove its placeholder from `pages.initiatives.planned` in `site-config.json`.

## Adding a new workshop

`data/workshops.json` holds workshop facts used alongside the Global Workshop initiative page and homepage spotlight.

```jsonc
// NON-PUBLIC EXAMPLE — structure only
{
  "id": "example-workshop",
  "slug": "example-workshop",
  "title": "Approved Workshop Title",
  "featuredPerson": "Approved Name",
  "featuredPersonRole": "Approved Role",
  "topics": ["Approved topic one", "Approved topic two"],
  "poster": "assets/approved-poster.webp",
  "posterAlt": "Description of the poster.",
  "date": "",
  "duration": "",
  "format": "",
  "registrationUrl": "",
  "status": "published",
  "featured": false,
  "sourceNote": "Factual note about the source material."
}
```

Do not fill `date`, `duration` or `registrationUrl` until confirmed. Do not claim an Oxford partnership. The supplied poster references Oxford Comma; the website states this as a source note only.

## Adding an event

Events are hidden while `data/events.json` is empty. Add entries only with confirmed dates and links.

```jsonc
// NON-PUBLIC EXAMPLE — structure only
{
  "id": "example-event",
  "title": "Approved Event Title",
  "date": "2027-02-10",
  "format": "Online",
  "location": "Online",
  "description": "Verified description.",
  "registrationUrl": "https://example.org/register",
  "status": "published"
}
```

## FAQ entries

Edit `data/faq.json`. Each item has `id`, `question` and `answer`. Answers use `pages.join.faq*` headings in `site-config.json`. Do not add rules about fees, age limits or membership unless the founder confirms them.

## Missing content checklist

- [ ] Official founding story
- [ ] Official mission and vision
- [ ] Founder biography and portrait
- [ ] HERizon purpose and objectives
- [ ] Confirmed participant stories and publication permissions
- [ ] Detailed workshop date, duration, format and registration link
- [ ] Verified educational opportunities
- [ ] Approved articles and guides
- [ ] Verified impact statistics
- [ ] Social media links
- [ ] Contact information
- [ ] External contribution form URLs
- [ ] Confirmed upcoming events

Sections for impact, articles and events are hidden until their JSON files contain published entries. Do not display estimated numbers or placeholder cards on the public website.

## Submission workflow (future)

The intended flow is: a person submits through an external form → the founder reviews it → approved content is manually added to JSON → unapproved submissions stay private. No form, account system, database or admin panel exists in this MVP. Never store submissions in public JSON, Git or browser local storage.
