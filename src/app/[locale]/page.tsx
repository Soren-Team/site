import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon, CheckIcon, ChevronDownIcon, ClockIcon, CloudIcon, DatabaseIcon, FileTextIcon, Globe2Icon,
  KeyRoundIcon, LayersIcon, ListChecksIcon, LockKeyholeIcon, MergeIcon, PlugIcon, RadioTowerIcon, SearchIcon,
  ShieldCheckIcon, TicketIcon, UsersIcon,
} from "lucide-react";
import { BrandMark } from "@/components/atoms";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { SiteHeader } from "@/components/organisms/SiteHeader";
import { DemoForm } from "@/components/organisms/landing/DemoForm";
import { DETECT, FAQS, OUTPUTS, PAINS, SECURITY, STEPS } from "@/modules/landing/content";
import { getT } from "@/modules/i18n/server";

const ICONS = {
  layers: LayersIcon,
  clock: ClockIcon,
  silence: RadioTowerIcon,
  plug: PlugIcon,
  merge: MergeIcon,
  search: SearchIcon,
  ticket: TicketIcon,
  shield: ShieldCheckIcon,
  lock: LockKeyholeIcon,
  globe: Globe2Icon,
  users: UsersIcon,
  key: KeyRoundIcon,
  list: ListChecksIcon,
  database: DatabaseIcon,
  cloud: CloudIcon,
  file: FileTextIcon,
};

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getT(locale);
  return {
    title: t("site.meta.title"),
    description: t("site.meta.description"),
    alternates: { canonical: `/${locale}`, languages: { "pt-BR": "/pt-BR", en: "/en" } },
    openGraph: {
      title: t("site.meta.title"),
      description: t("site.meta.description"),
      siteName: "Soren",
      type: "website",
      locale,
    },
  };
}

/** The Soren landing (#131): ten sections from the validated copy, the Sinal
 * identity (#132), pt-BR and English, and the demo request form. */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const t = await getT(locale);
  const home = `/${locale}`;

  return (
    <div className="landing">
      <a className="skip" href="#content">{t("site.skip")}</a>
      <SiteHeader locale={locale} />
      <main id="content">
        <section className="hero" id="top">
          <div className="hero-bg" aria-hidden="true">
            <svg viewBox="0 0 760 360" fill="none">
              <path d="M0 280h220l80-170 80 170h380" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="300" cy="110" r="8" fill="currentColor" />
            </svg>
          </div>
          <div className="shell hero-grid">
            <div className="hero-copy">
              <span className="eyebrow">{t("site.landing.eyebrow")}</span>
              <h1>{t("site.landing.h1")}</h1>
              <p className="lead">{t("site.landing.heroSub")}</p>
              <div className="hero-cta">
                <Link className="btn btn-primary" href="#demo">
                  <span>{t("site.landing.heroCta")}</span>
                  <ArrowRightIcon aria-hidden="true" />
                </Link>
                <Link className="btn btn-outline" href={`${home}/login`}>
                  <span>{t("site.landing.heroSecondary")}</span>
                </Link>
              </div>
              <div className="hero-notes">
                <span><CheckIcon aria-hidden="true" /><span>{t("site.landing.heroNote1")}</span></span>
                <span><CheckIcon aria-hidden="true" /><span>{t("site.landing.heroNote2")}</span></span>
              </div>
            </div>
            <div className="mock-wrap">
              <figure className="mock" aria-label={t("site.landing.mockExample")}>
                <div className="mock-bar">
                  <span className="mock-dots" aria-hidden="true"><i /><i /><i /></span>
                  <span className="mock-url mono">soren.dev/app/incidents/4821</span>
                  <span className="mock-ex">{t("site.landing.mockExample")}</span>
                </div>
                <div className="mock-body">
                  <div className="inc-head">
                    <div>
                      <div>
                        <span className="inc-kicker">{t("site.landing.mockIncident")}</span>
                        <span className="inc-id mono">INC-4821</span>
                      </div>
                      <h2 className="inc-title" style={{ fontSize: 19 }}>{t("site.landing.mockTitle")}</h2>
                      <div className="inc-badges">
                        <span className="badge high">{t("site.landing.sevHigh")}</span>
                        <span className="badge investigating">{t("site.landing.statusInvestigating")}</span>
                      </div>
                      <div className="inc-meta mono">{t("site.landing.mockMeta")}</div>
                    </div>
                  </div>
                  <div className="diag-box">
                    <div className="diag-head">
                      <strong><SearchIcon aria-hidden="true" /><span>{t("site.landing.diag")}</span></strong>
                      <span className="badge published">{t("site.landing.diagPublished")}</span>
                    </div>
                    <div className="diag-content">
                      <div className="cause-label">{t("site.landing.causeLabel")}</div>
                      <div className="cause-text">{t("site.landing.cause")}</div>
                      <div className="conf-row">
                        <span>{t("site.landing.confLabel")}</span>
                        <strong className="mono">78% · <span>{t("site.landing.evCard1Conf")}</span></strong>
                      </div>
                      <div className="conf-bar"><span /></div>
                      <div className="ev-label">{t("site.landing.evidenceLabel")}</div>
                      <div className="ev-list">
                        {([1, 2, 3] as const).map((item) => (
                          <div key={item} className="ev-item">
                            <span className="ev-time">{t(`site.landing.ev${item}t`)}</span>
                            <span>
                              <span className="ev-src">{t(`site.landing.ev${item}s`)}</span><br />
                              <span>{t(`site.landing.ev${item}b`)}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="rec">
                        <strong>{t("site.landing.recLabel")}</strong>
                        <span>{t("site.landing.rec")}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </figure>
            </div>
          </div>
        </section>

        <section id="problem">
          <div className="shell">
            <div className="sec-head">
              <span className="kicker">{t("site.landing.painKicker")}</span>
              <h2>{t("site.landing.painTitle")}</h2>
              <p>{t("site.landing.painIntro")}</p>
            </div>
            <div className="grid-3">
              {PAINS.map((item) => {
                const Icon = ICONS[item.icon];
                return (
                  <article key={item.title} className="card pain-card">
                    <span className="icon-box"><Icon aria-hidden="true" /></span>
                    <h3>{t(item.title)}</h3>
                    <p>{t(item.detail)}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="how">
          <div className="shell">
            <div className="sec-head">
              <span className="kicker">{t("site.landing.howKicker")}</span>
              <h2>{t("site.landing.howTitle")}</h2>
              <p>{t("site.landing.howIntro")}</p>
            </div>
            <ol className="steps">
              {STEPS.map((step, index) => {
                const Icon = ICONS[step.icon];
                return (
                  <li key={step.title} className="step">
                    <span className="step-num mono">{String(index + 1).padStart(2, "0")}</span>
                    <span className="icon-box small"><Icon aria-hidden="true" /></span>
                    <h3>{t(step.title)}</h3>
                    <p>{t(step.detail)}</p>
                    {index < STEPS.length - 1 && <span className="step-link" aria-hidden="true" />}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section id="detect">
          <div className="shell">
            <div className="sec-head">
              <span className="kicker">{t("site.landing.detectKicker")}</span>
              <h2>{t("site.landing.detectTitle")}</h2>
              <p>{t("site.landing.detectIntro")}</p>
            </div>
            <div className="detect-grid">
              {DETECT.map((item) => (
                <article key={item.code} className="detect-card">
                  <span className="badge mono">{item.code}</span>
                  <h3>{t(item.title)}</h3>
                  <p>{t(item.detail)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="evidence">
          <div className="shell">
            <div className="sec-head">
              <span className="kicker">{t("site.landing.evKicker")}</span>
              <h2>{t("site.landing.evTitle")}</h2>
              <p>{t("site.landing.evIntro")}</p>
            </div>
            <div className="evidence-grid">
              <article className="ev-card">
                <div className="ev-card-top">
                  <span className="label"><SearchIcon aria-hidden="true" /><span>{t("site.landing.diag")}</span></span>
                  <span className="badge published">{t("site.landing.evCard1Badge")}</span>
                </div>
                <h3>{t("site.landing.evCard1Title")}</h3>
                <div className="ev-items">
                  {([1, 2, 3] as const).map((item) => (
                    <div key={item} className="ev-row">
                      <CheckIcon aria-hidden="true" />
                      <span>{t(`site.landing.evCard1E${item}`)}</span>
                    </div>
                  ))}
                </div>
                <div className="conf-line">
                  <span>{t("site.landing.evCard1ConfLabel")}</span>
                  <strong className="badge medium">{t("site.landing.evCard1Conf")}</strong>
                </div>
                <div className="conf-bar"><span /></div>
                <div className="rec">
                  <strong>{t("site.landing.recLabel")}</strong>
                  <span>{t("site.landing.evCard1Rec")}</span>
                </div>
              </article>
              <article className="ev-card inconclusive">
                <div className="ev-card-top">
                  <span className="label"><SearchIcon aria-hidden="true" /><span>{t("site.landing.diag")}</span></span>
                  <span className="badge inconclusive">{t("site.landing.evCard2Badge")}</span>
                </div>
                <h3>{t("site.landing.evCard2Title")}</h3>
                <div className="ev-items">
                  <div className="ev-row">
                    <LayersIcon aria-hidden="true" />
                    <span>{t("site.landing.evCard2Body")}</span>
                  </div>
                </div>
                <div className="conf-line">
                  <span>{t("site.landing.evCard1ConfLabel")}</span>
                  <strong className="badge">{t("site.landing.evCard2Conf")}</strong>
                </div>
                <div className="conf-bar"><span /></div>
                <div className="next">
                  <strong>{t("site.landing.evCard2NextLabel")}</strong>
                  <span>{t("site.landing.evCard2Next")}</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="connects">
          <div className="shell">
            <div className="sec-head">
              <span className="kicker">{t("site.landing.connectsKicker")}</span>
              <h2>{t("site.landing.connectsTitle")}</h2>
              <p>{t("site.landing.connectsIntro")}</p>
            </div>
            <div className="connect-grid">
              <div className="connect-col">
                <h3><DatabaseIcon aria-hidden="true" /><span>{t("site.landing.sourcesLabel")}</span></h3>
                <div className="source-list">
                  <div className="source-item">
                    <span className="icon-box small"><DatabaseIcon aria-hidden="true" /></span>
                    <div><strong>SAP</strong><span className="sub">{t("site.landing.srcSap")}</span></div>
                  </div>
                  <div className="source-item">
                    <span className="icon-box small"><CloudIcon aria-hidden="true" /></span>
                    <div><strong>{t("site.landing.srcSalesforce")}</strong></div>
                  </div>
                  <div className="source-item">
                    <span className="icon-box small"><CloudIcon aria-hidden="true" /></span>
                    <div><strong>{t("site.landing.srcGcp")}</strong></div>
                  </div>
                  <div className="source-item">
                    <span className="icon-box small"><FileTextIcon aria-hidden="true" /></span>
                    <div><strong>{t("site.landing.srcFiles")}</strong></div>
                  </div>
                </div>
              </div>
              <div className="connect-mid" aria-hidden="true">
                <span className="line" />
                <BrandMark className="size-11 rounded-[9px]" />
                <span className="label">Soren</span>
                <span className="line" />
              </div>
              <div className="connect-col">
                <h3><ArrowRightIcon aria-hidden="true" /><span>{t("site.landing.outputsLabel")}</span></h3>
                <div className="tags">
                  {OUTPUTS.map((key) => <span key={key} className="tag">{t(key)}</span>)}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="security">
          <div className="shell">
            <div className="sec-head">
              <span className="kicker">{t("site.landing.secKicker")}</span>
              <h2>{t("site.landing.secTitle")}</h2>
              <p>{t("site.landing.secIntro")}</p>
            </div>
            <div className="sec-grid">
              {SECURITY.map((item) => {
                const Icon = ICONS[item.icon];
                return (
                  <article key={item.title} className="sec-card">
                    <span className="icon-box small"><Icon aria-hidden="true" /></span>
                    <div>
                      <h3>{t(item.title)}</h3>
                      <p>{t(item.detail)}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="plans">
          <div className="shell">
            <div className="sec-head" style={{ textAlign: "center", marginInline: "auto" }}>
              <span className="kicker">{t("site.landing.plansKicker")}</span>
              <h2>{t("site.landing.plansTitle")}</h2>
            </div>
            <div className="plan-card">
              <p>{t("site.landing.plansBody")}</p>
              <Link className="btn btn-accent" href="#demo">
                <span>{t("site.landing.plansCta")}</span>
                <ArrowRightIcon aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section id="faq">
          <div className="shell">
            <div className="sec-head">
              <span className="kicker">{t("site.landing.faqKicker")}</span>
              <h2>{t("site.landing.faqTitle")}</h2>
            </div>
            <div className="faq">
              {FAQS.map((item) => (
                <details key={item.question} className="faq-item">
                  <summary>
                    <span>{t(item.question)}</span>
                    <ChevronDownIcon className="chev" aria-hidden="true" />
                  </summary>
                  <div className="faq-body"><p>{t(item.answer)}</p></div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="demo-section" id="demo">
          <div className="shell demo-grid">
            <div className="demo-copy">
              <span className="kicker">{t("site.landing.demoKicker")}</span>
              <h2>{t("site.landing.demoTitle")}</h2>
              <p>{t("site.landing.demoBody")}</p>
              <div className="demo-points">
                <span><CheckIcon aria-hidden="true" /><span>{t("site.landing.heroNote1")}</span></span>
                <span><CheckIcon aria-hidden="true" /><span>{t("site.landing.heroNote2")}</span></span>
                <span><CheckIcon aria-hidden="true" /><span>{t("site.landing.sec1b")}</span></span>
              </div>
            </div>
            <DemoForm />
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
