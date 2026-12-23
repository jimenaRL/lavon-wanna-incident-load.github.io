<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


 
## "Security rules"
- No secrets in front-end code. Secrets go only in .env, which stays in .gitignore.
- Show anything a visitor types as plain text, never as HTML.
- No new packages or outside scripts without asking me first. Pin exact versions.
- Never turn off a security rule to make an error go away. Propose a narrower rule instead.

## Project

Crumb & Co is a responsive, data-driven bakery website built with Next.js 16,
React 19, and JavaScript. It uses server components for page content and
client components only where browser interaction is required.

## Repository layout

- `src/app/` contains the Next.js layout and routes.
- `src/components/` contains React components and component-level CSS Modules.
- `src/data/` contains editable JSON content.
- `src/lib/loadContent.js` loads and validates JSON content on the server.
- `public/` contains static assets.

## Development rules

- Use the existing JavaScript, JSX, CSS Module, and JSON patterns.
- Prefer server components. Add `"use client"` only for components that need
  browser APIs, hooks, or event handlers.
- Keep editable copy and structured content in `src/data/*.json`; avoid
  hardcoding page content in components.
- Use the `@/*` alias for source imports when it improves clarity.
- Preserve the existing responsive layout and accessibility behavior.
- Keep component-specific styles in the matching CSS Module. Put truly global
  styles in `src/app/globals.css`.
- Do not introduce TypeScript or a new UI framework without an explicit
  request.

## Done means
Checked at 375px wide, no red errors in the console, and you tell me what you tested.

## Content and validation

- `src/data/site.json` contains page metadata, navigation, and section text.
- `src/data/bakes.json` contains weekly bake cards.
- `src/data/hours.json` contains opening hours and open-status settings.
- `src/data/specials.json` contains special offers.
- Changes to JSON content are read on the next page request.
- Run `npm run lint` after JavaScript or JSX changes.
- Run `npm run build` for changes that affect Next.js rendering or routing.

