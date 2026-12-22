# Crumb & Co

A responsive, data-driven single-page website for a neighborhood bakery,
built with Next.js and JavaScript.

## Run locally

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

For a production server:

```bash
npm run build
npm run start
```

## Editable content

Website content is loaded from JSON files on the server:

- `src/data/site.json` — page metadata, navigation, and section text
- `src/data/bakes.json` — weekly bake cards
- `src/data/hours.json` — opening schedule and open-status settings

Changes to these files are visible after the next page request. The page is
rendered dynamically so JSON edits do not require rebuilding the application.

## Structure

- `src/app` — Next.js layout and page
- `src/components` — React components and component-level CSS Modules
- `src/lib/loadContent.js` — server-side JSON loading and validation
- `src/data` — editable website content

The mobile menu and open-status display are the only client-side React
components. The remaining page content is rendered by server components.
