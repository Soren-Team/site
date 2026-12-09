# AGENTS.md

The app rules (`JayV-Coder/jayv-coder`) apply here.

- **Everything in this repo is in English**: identifiers, comments, test names, file and folder names, and documentation. Only the translation files under `src/modules/i18n` keep two languages, pt-BR and en. `npm run check:english` checks the lines a pull request adds and fails on Portuguese; `node scripts/check-english.mjs --all` scans the whole tree, and a line can opt out with the marker `english-ok`.
- All user-facing text goes through i18n (`useT()` in the client, `getT()` in the server). A new key is born in English in `src/modules/i18n/messages/en.ts` with the `site.` prefix and gets a migration in `JayV-Coder/supabase` with the ten languages of `public.locales` (`on conflict (locale, key) do update`).
- The copy follows the app tone: short, direct and generic, without naming games, without comparing JayV to other products and without the organization handle; the brand appears only where the person needs it to use the function.
- Color only comes from the tokens of `src/app/globals.css` (the same ones as the app), never `#hex` in a component.
- Every pull request bumps the version of `package.json` and `package-lock.json` (SemVer), and the commit message starts with `vX.Y.Z: summary in English`.
- The home page shows the app through screenshots of the mod pages (from the app studio, in the ten languages), chosen in `src/modules/home`: a new version with a screen gets its line in `RELEASE_SHOTS` (the changelog item id → the screenshot of one mod), and the news strip starts showing it.
- Installing a mod happens on its page (`/mods/[id]`), with the account signed in: the Install button in JayV saves the mod in the `installedMods` of the chosen environment (`changeMod`, the same action as Dashboard › Mods, with the same permissions) and only then opens `jayv://mods/sync?mod=<id>&environment=<environment>` (`src/modules/mods/appLink.ts`). The link installs nothing, it only wakes the app sync; never make the app install from the link, without the account. Without a login, the page shows Sign in to install, and the app no longer lists the catalog.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

- The Integration AI Doctor lives in `/[locale]/doctor` (`src/app/[locale]/doctor` and `src/modules/doctor`). The screens write through the `JayV-Coder/jayv-doctor` API (`DOCTOR_API_URL`), server side only, with the token of the person signed in (`doctorFetch`). Reads that already have a function in the `doctor_read` schema go straight to Supabase, server side, with the same token (`doctorRead`, ADR-0026 of jayv-doctor), and fall back to the API when they fail; nothing in the `doctor` schema is read directly. Realtime (`LiveRefresh`) uses the token in the browser. The types come from `contracts.gen.ts`, copied from there. The vocabulary is the one in `GLOSSARY.md` of jayv-doctor (Organization, Integration, Execution, Incident, Diagnosis, Evidence), capitalized. The keys are `site.doctor.*` in `src/modules/i18n/messages/doctor.ts`, and the translations migration **does not** carry `_doctor_` right after the stamp (that name belongs to the `doctor` schema migrations, which the deploy does not apply): use `<stamp>_site_doctor_<name>.sql`. Switching the active Organization renews the session (`unstable_update({ refresh: true })`), because it goes in the token claims.
