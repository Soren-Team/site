# Product

## Platform

web

## Users

- **Soren:** IT and integration managers (buyers) and integration analysts
  (daily users) at companies that run SAP, Salesforce and Google Cloud.
- **Public site:** visitors who need to understand what Soren observes, how it
  proves a diagnosis, and how to request a demonstration.

## Product Purpose

Soren is a B2B observability product for corporate integrations. It collects,
correlates and diagnoses failures across SAP, Salesforce and Google Cloud with
deterministic rules, RAG and an LLM, and presents probable causes with
verifiable Evidence. It detects authentication errors, API rate limits, timeouts,
business rejections, IDoc 51, SAP locks, divergence between source and target,
latency degradation and silent integrations. "Inconclusive" is a valid answer
when the evidence is not enough.

## Positioning

Every probable cause comes with traceable Evidence and heuristic Confidence.
When the evidence is insufficient, Soren says the diagnosis is inconclusive
instead of inventing a cause. No automatic fix runs in production; action is
suggested and executed by the team.

## Operating Context

- The public site, login and product screens share one deployment and one
  account (Supabase Auth, MFA, organization membership).
- The public landing lives at `/[locale]`; the product screens currently live
  at `/[locale]/doctor`.
- Accounts come from the Soren database; there is no self-service signup.
- Demonstration requests are the main call to action (issue #131).

## Capabilities and Constraints

- Next.js 16 (App Router) on a Node server, NextAuth v5, Supabase; no static
  export.
- The site speaks only pt-BR and English, with texts bundled in
  `src/modules/i18n/messages/` (issue #131).
- Colors come only from tokens in `src/app/globals.css`; never use `#hex` in a
  component.
- Vocabulary for the product screens: Organization, Integration, Execution,
  Incident, Diagnosis, Evidence, with initial capitals.
- Every PR raises the SemVer version and starts its commit with `vX.Y.Z:`.

## Brand Commitments

- Direction A "Sinal" (issue #132): blue-graphite base, action blue and cyan
  signature; serious for the buyer and calm for the analyst. Dark theme is a
  first-class citizen.
- Inter for prose and JetBrains Mono only for technical data; radius 6 px;
  short shadows; AA contrast on both themes.
- Provisional logo: a continuous line that dips once and comes back, with the
  dot of Evidence at the end.
- Tone: short, direct, evidence first; no invented customers, benchmarks or
  testimonials.

## Evidence on Hand

- Landing content and sections are validated in issue #131.
- Product screens exist for incidents, diagnoses, integrations, connectors,
  alerts, webhooks, knowledge base, tickets and organization settings.
- No pilot customer, real SAP/Salesforce/GCP data, testimonials or performance
  numbers exist yet; do not invent them.

## Product Principles

1. Show what was verified and separate it from what a model only said.
2. Evidence before conclusion; "inconclusive" is better than an unsupported
   cause.
3. One product, one identity: Soren in every visible surface.
4. Both languages (pt-BR and English) are first-class.
5. Data from one Organization never appears for another.
