import { Suspense } from "react";
import Link from "next/link";
import ClaimPremium from "../../components/ClaimPremium";
import Pay from "../../components/Pay";
import SiteFooter from "../../components/SiteFooter";
import HomeHeader from "../_home/HomeHeader";
import { metadata as pageMetadata } from "../../lib/public";
import { call, money, session } from "../../lib/server";
import styles from "./plans.module.css";

export const metadata = pageMetadata(
  "Free SSC CGL Preparation and AI Credits",
  "Every SSC CGL paper, explanation, lesson and mock is free. Winter offer: 2,000 AI credits for ₹0 (was ₹199), plus ₹100 top-ups for +150 AI credits.",
  "/plans/",
);

// All study content is free for everyone; Premium only adds AI credits.
const COMPARISON = [
  {
    feature: "Every Previous-Year Paper",
    hint: "All shifts, with answers",
    free: "✓ Included",
    premium: "✓ Included",
    freeYes: true,
    premiumYes: true,
  },
  {
    feature: "Worked Explanations & Shortcuts",
    hint: "Step-by-step solutions on PYQs",
    free: "✓ Included",
    premium: "✓ Included",
    freeYes: true,
    premiumYes: true,
  },
  {
    feature: "Every Lesson",
    hint: "SSC CGL Tier I & Tier II concept lessons",
    free: "✓ Included",
    premium: "✓ Included",
    freeYes: true,
    premiumYes: true,
  },
  {
    feature: "Full-Length & PYQ Paper Mocks",
    hint: "Timed, in the real exam pattern",
    free: "✓ Included",
    premium: "✓ Included",
    freeYes: true,
    premiumYes: true,
  },
  {
    feature: "Custom Sectional Tests",
    hint: "Timed tests by subject, chapter & topic",
    free: "✓ Included",
    premium: "✓ Included",
    freeYes: true,
    premiumYes: true,
  },
  {
    feature: "Topic-wise Practice, Games & Current Affairs",
    hint: "Practise by topic, speed drills and daily GA",
    free: "✓ Included",
    premium: "✓ Included",
    freeYes: true,
    premiumYes: true,
  },
  {
    feature: "AI Credits",
    hint: "For AI Tutor, PYQ Ask AI, mock AI coach and Lesson Ask AI (1 credit per request)",
    free: "5 starter credits",
    premium: "2,000 AI credits",
    premiumStrong: true,
  },
  {
    feature: "AI Credit Top-up",
    hint: "Recharge anytime",
    free: "₹100 for +150 credits",
    premium: "₹100 for +150 credits",
  },
  {
    feature: "Validity",
    hint: "",
    free: "Free forever",
    premium: "Credits never expire",
  },
];

async function PurchaseAction({ signedIn, topup = false, billingData }) {
  const offerPrice = money(0);
  const topupPrice = money(100);
  const billing = signedIn ? (await billingData)?.data : null;

  const buy = billing?.premium ? (
    <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem", alignItems: "center" }}>
      <span className="badge ok">Premium active on this account</span>
      <Link className="button secondary" href="/billing/">
        Manage billing
      </Link>
    </div>
  ) : signedIn ? (
    <ClaimPremium label={`Get Premium · ${offerPrice}`} />
  ) : (
    <Link className="button" href="/signin/?next=/plans/">
      Sign in to get Premium ({offerPrice})
    </Link>
  );

  const buyTopup = billing?.enabled && billing?.available && billing?.authenticated ? (
    <Pay price={topupPrice} kind="topup" label={`Buy +150 AI Credits · ${topupPrice}`} />
  ) : signedIn && billing?.premium ? (
    <Link className="button secondary" href="/billing/">
      Billing ({topupPrice})
    </Link>
  ) : signedIn ? (
    <p className="muted">A top-up of {topupPrice} for +150 credits is available when checkout is on.</p>
  ) : (
    <Link className="button secondary" href="/signin/?next=/plans/">
      Sign in to top up
    </Link>
  );

  return topup ? buyTopup : buy;
}

function PlanContent({ signedIn }) {
  const price = money(199);
  const topupPrice = money(100);
  const billingData = signedIn ? call("billing/plan").catch(() => null) : null;

  return (
    <div className={styles.plansWrap}>
      <div className={styles.cards}>
        <article className={styles.card}>
          <div className={styles.cardTop}>
            <span className="eyebrow">Free</span>
            <span className="badge">Starter</span>
          </div>
          <p className={styles.priceRow}>
            <strong>{money(0)}</strong>
            <span>forever</span>
          </p>
          <p className={styles.cardDesc}>
            Everything you need to prepare, free: every paper, explanation, lesson and mock, plus 5 AI credits to try the AI tools.
          </p>
          <ul className={styles.highlights}>
            <li>Every PYQ paper and shift, with answers and explanations</li>
            <li>Every lesson, full mock, PYQ mock and sectional test</li>
            <li>Topic practice, quiz games &amp; current affairs</li>
            <li>5 free AI credits</li>
          </ul>
          <div className={styles.cardCta}>
            <Link className="button secondary" href="/learn/">
              Open free lessons
            </Link>
          </div>
        </article>

        <article className={`${styles.card} ${styles.cardFeatured}`}>
          <div className={styles.cardTop}>
            <span className="eyebrow">Premium · Winter Offer</span>
            <span className="badge ok">2,000 AI Credits</span>
          </div>
          <p className={styles.priceRow}>
            <del className={styles.oldPrice} aria-label="Original price ₹199">{price}</del>
            <strong>{money(0)}</strong>
            <span>/ 1 year</span>
          </p>
          <p className={styles.cardDesc}>
            Everything in Free, plus 2,000 AI credits for the AI Tutor and Ask AI — free with our Winter Offer.
          </p>
          <ul className={styles.highlights}>
            <li>Everything in Free</li>
            <li>2,000 AI credits for AI Tutor, PYQ Ask AI, mock AI coach &amp; Lesson Ask AI</li>
            <li>1 credit per AI request</li>
          </ul>
          <div className={styles.cardCta}><Suspense fallback={<span className="skeleton-line" role="status" aria-label="Loading Premium options" />}>
            <PurchaseAction signedIn={signedIn} billingData={billingData} />
          </Suspense></div>
        </article>
      </div>

      <section id="topup" className={styles.topupBand} aria-labelledby="topup-heading">
        <div className={styles.topupInfo}>
          <span className="eyebrow">Need more AI credits?</span>
          <h2 id="topup-heading">AI Credits Top-up — +150 AI Credits for {topupPrice}</h2>
          <p>Available anytime for both Free and Premium accounts. Credits never expire and stack on your existing balance.</p>
        </div>
        <div className={styles.topupAction}><Suspense fallback={<span className="skeleton-line" role="status" aria-label="Loading top-up options" />}>
          <PurchaseAction signedIn={signedIn} billingData={billingData} topup />
        </Suspense></div>
      </section>

      <section className={styles.tableSection} aria-labelledby="compare-heading">
        <h2 id="compare-heading">Compare Free vs Premium</h2>
        <p className={styles.tableSub}>All study content is in both plans. They differ only in AI credits.</p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                <th scope="col">Free ({money(0)})</th>
                <th scope="col">Premium (<del>{price}</del> {money(0)}/yr)</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row) => (
                <tr key={row.feature}>
                  <td>
                    <span className={styles.featureName}>{row.feature}</span>
                    {row.hint && <span className={styles.featureHint}>{row.hint}</span>}
                  </td>
                  <td className={row.freeYes ? styles.yes : row.freeNo ? styles.no : styles.cellFree}>
                    {row.free}
                  </td>
                  <td className={row.premiumYes ? styles.yes : styles.cellPremium}>
                    {row.premiumStrong ? <strong>{row.premium}</strong> : row.premium}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default async function Plans() {
  const signedIn = Boolean((await session()).authenticated);

  if (!signedIn) {
    return (
      <div className={styles.shell}>
        <HomeHeader authenticated={false} />
        <main id="main" className={styles.main}>
          <div className={styles.plansWrap}>
            <div className={styles.head}>
              <span className="eyebrow">SSC CGL · Tier I &amp; Tier II</span>
              <h1>Study free. Add AI credits if you want them.</h1>
              <p>Every paper, explanation, lesson and mock is free. Premium only adds 2,000 AI credits.</p>
            </div>
          </div>
          <PlanContent signedIn={signedIn} />
        </main>
        <SiteFooter authenticated={false} />
      </div>
    );
  }

  return (
    <>
      <div className={styles.plansWrap}>
        <div className={`page-head ${styles.head}`}>
          <span className="eyebrow">SSC CGL · Tier I &amp; Tier II</span>
          <h1>Study free. Add AI credits if you want them.</h1>
          <p>Every paper, explanation, lesson and mock is free. Premium only adds 2,000 AI credits, plus {money(100)} top-ups for +150 AI credits.</p>
        </div>
      </div>
      <PlanContent signedIn={signedIn} />
    </>
  );
}
