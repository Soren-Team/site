import { defineRailway, github, project, service } from "railway/iac";

/** The site service, as code, for the Railway project `Soren`.
 *
 * Railway reads this file only through the CLI (`railway config plan`, then
 * `railway config apply`), and the `partial` export below scopes it to this
 * repository: the file owns the site service and nothing else, which matters
 * because the project still holds nine legacy backend services that are not
 * ours to manage from here. Check with `railway config plan` before applying,
 * and never apply it in an environment that has services this file does not
 * declare.
 *
 * Variables are not set here. Their values are the member's, and a secret must
 * never reach the repository: the names the code reads, and which of them are
 * read at build time, are in `docs/operations/railway-site.md`. Set them in the
 * service before the first deploy, because the build inlines the two
 * `NEXT_PUBLIC_*` ones.
 *
 * `npm start` runs `next start`, which listens on `PORT`, the variable Railway
 * provides. The health check is `/api/health`: it answers 200 under `/api`,
 * where the language proxy does not run, so it never redirects. */
export const partial = "site";

export default defineRailway(() => {
  const site = service("site", {
    source: github("Soren-Team/site", { branch: "main" }),
    build: "npm ci && npm run build",
    start: "npm start",
    healthcheck: "/api/health",
    replicas: 1,
  });
  return project("Soren", { resources: [site] });
});
