import type { Key } from "@/modules/i18n";

export type Item = { title: Key; detail: Key };
export type Feat = { code: string; title: Key; detail: Key };
export type Faq = { question: Key; answer: Key };

export const PAINS: readonly (Item & { icon: "layers" | "clock" | "silence" })[] = [
  { icon: "layers", title: "site.landing.pain1t", detail: "site.landing.pain1b" },
  { icon: "clock", title: "site.landing.pain2t", detail: "site.landing.pain2b" },
  { icon: "silence", title: "site.landing.pain3t", detail: "site.landing.pain3b" },
];

export const STEPS: readonly (Item & { icon: "plug" | "merge" | "search" | "ticket" })[] = [
  { icon: "plug", title: "site.landing.s1t", detail: "site.landing.s1b" },
  { icon: "merge", title: "site.landing.s2t", detail: "site.landing.s2b" },
  { icon: "search", title: "site.landing.s3t", detail: "site.landing.s3b" },
  { icon: "ticket", title: "site.landing.s4t", detail: "site.landing.s4b" },
];

export const DETECT: readonly Feat[] = [
  { code: "INT-001", title: "site.landing.d1t", detail: "site.landing.d1b" },
  { code: "INT-002", title: "site.landing.d2t", detail: "site.landing.d2b" },
  { code: "INT-003", title: "site.landing.d3t", detail: "site.landing.d3b" },
  { code: "INT-005", title: "site.landing.d4t", detail: "site.landing.d4b" },
  { code: "INT-010", title: "site.landing.d5t", detail: "site.landing.d5b" },
  { code: "INT-009", title: "site.landing.d6t", detail: "site.landing.d6b" },
  { code: "INT-008", title: "site.landing.d7t", detail: "site.landing.d7b" },
  { code: "INT-013", title: "site.landing.d8t", detail: "site.landing.d8b" },
  { code: "INT-014", title: "site.landing.d9t", detail: "site.landing.d9b" },
];

export const SECURITY: readonly (Item & { icon: "shield" | "lock" | "globe" | "users" | "key" | "list" })[] = [
  { icon: "shield", title: "site.landing.sec1t", detail: "site.landing.sec1b" },
  { icon: "lock", title: "site.landing.sec2t", detail: "site.landing.sec2b" },
  { icon: "globe", title: "site.landing.sec3t", detail: "site.landing.sec3b" },
  { icon: "users", title: "site.landing.sec4t", detail: "site.landing.sec4b" },
  { icon: "key", title: "site.landing.sec5t", detail: "site.landing.sec5b" },
  { icon: "list", title: "site.landing.sec6t", detail: "site.landing.sec6b" },
];

export const FAQS: readonly Faq[] = [
  { question: "site.landing.faq1q", answer: "site.landing.faq1a" },
  { question: "site.landing.faq2q", answer: "site.landing.faq2a" },
  { question: "site.landing.faq3q", answer: "site.landing.faq3a" },
  { question: "site.landing.faq4q", answer: "site.landing.faq4a" },
  { question: "site.landing.faq5q", answer: "site.landing.faq5a" },
];

export const OUTPUTS: readonly Key[] = [
  "site.landing.outSlack",
  "site.landing.outTeams",
  "site.landing.outEmail",
  "site.landing.outPush",
  "site.landing.outWebhooks",
  "site.landing.outJira",
  "site.landing.outServiceNow",
];

export const NAV = [
  { href: "#how", label: "site.landing.navHow" },
  { href: "#detect", label: "site.landing.navDetect" },
  { href: "#evidence", label: "site.landing.navEvidence" },
  { href: "#connects", label: "site.landing.navConnects" },
  { href: "#security", label: "site.landing.navSecurity" },
  { href: "#faq", label: "site.landing.navFaq" },
] as const satisfies readonly { href: string; label: Key }[];
