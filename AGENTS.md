# Soren site: working rules

- Everything in code, files and folder names is written in English (issue #137).
  The only Portuguese allowed is in the translation dictionaries:
  `src/modules/i18n/messages/en.ts` and `src/modules/i18n/messages/pt-BR.ts`.
- The site speaks only pt-BR and English (issue #131), with the texts bundled in
  the repository. A new user-facing key starts with `site.` in `en.ts` and gets
  its pt-BR value in `pt-BR.ts`; `scripts/check-english.mjs` enforces the
  language rule on added lines.
- Text read by people goes through i18n (`useT()` on the client, `getT()` on the
  server). Missing pt-BR keys fall back to English in `render`.
- Colors come only from tokens in `src/app/globals.css`, with light and dark
  values; never put a `#hex` in a component. The Soren identity is direction A
  "Sinal" (issue #132): Inter for prose, JetBrains Mono only for technical data
  (IDs, codes, logs, numbers, times), radius 6 px, short shadows. AA contrast:
  4.5:1 for text, 3:1 for icons, borders and charts. Severity always carries
  text besides color.
- Every PR raises the version in `package.json` and `package-lock.json` (SemVer),
  and its commit message starts with `vX.Y.Z: summary`. One change per PR.
- The product is Soren. Do not add JayV or Doctor branding to new UI.
- The product screens live at `/[locale]/doctor` (`src/app/[locale]/doctor` and
  `src/modules/doctor`). They call the Soren API from the server only
  (`SOREN_API_URL`), with the signed-in person's token (`doctorFetch`). Reads
  with a function in the `soren_read` schema go directly to Supabase on the
  server with the same token (`doctorRead`); anything in the `soren` schema is
  never read directly. Realtime (`LiveRefresh`) uses the browser token. Types
  come from `contracts.gen.ts`. The vocabulary follows the Doctor glossary
  (Organization, Integration, Execution, Incident, Diagnosis, Evidence), with
  initial capitals. Keys are `site.doctor.*` in
  `src/modules/i18n/messages/doctor.ts` with pt-BR values in `pt-BR.ts`.
- Pages are mobile first, accessible and validated in both themes. Run
  `npm run check:english`, `npm run typecheck`, `npm test` and `npm run build`
  before publishing.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes: APIs, conventions, and file structure may all
differ from your training data. Read the relevant guide in
`node_modules/next/dist/docs/` (resolved from this file's directory) before
writing any code. Heed deprecation notices.

This block is written and re-added by `next dev`. Verify at
`node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a
diff only re-creates the uncommitted change; committing it with your work keeps
the tree clean.

<!-- END:nextjs-agent-rules -->
