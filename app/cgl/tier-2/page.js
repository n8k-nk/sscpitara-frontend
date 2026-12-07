import Link from "next/link";
import { metadata as pageMetadata, site } from "../../../lib/public";
import { PAPER_I_BLOCKS, REVIEWED, faqSchema, jsonLd, readTier2 } from "../../../lib/tier2";

export const metadata = pageMetadata(
  "SSC CGL Tier 2: Pattern, Papers, Mocks and Computer Test",
  "SSC CGL Tier 2 in one place: Paper I section timings, free previous year papers, Computer Knowledge questions and a free typing practice for the Data Entry Speed Test.",
  "/cgl/tier-2/",
);
export const dynamic = "force-dynamic";

const FAQ = [
  ["How many papers are in SSC CGL Tier 2?", "Paper I is compulsory for every candidate. Paper II (Statistics) and Paper III (Finance and Economics) are for the posts that need them. Check the current SSC notice for which posts need which paper."],
  ["What is the Paper I pattern?", "Five timed blocks: Mathematical Abilities (30 questions, 30 minutes), Reasoning and General Intelligence (30, 30), English Language and Comprehension (45, 40), General Awareness (25, 20) and Computer Knowledge (20, 15). This follows the SSC CGL 2026 notice, sections 13.8 and 13.9."],
  ["What is the Data Entry Speed Test?", "A separate 15-minute typing test that follows Paper I for the posts that need it. SSC sets an accuracy limit, so accuracy matters as much as speed. Read the typing rules in the current notice."],
  ["Where can I practise SSC CGL Tier 2 previous year papers for free?", "SSC Pitara lists every published Tier 2 paper with answers and explanations, free to read, and you can attempt them as timed mocks after a free sign-up."],
  ["Are the Tier 2 papers and mocks on SSC Pitara free?", "Yes. The previous year papers, answers, explanations, mocks and typing practice are free. Only the AI features use credits."],
];

export default async function Tier2() {
  const { papers, topics, total } = await readTier2();
  const url = new URL("/cgl/tier-2/", site).href;
  return <>
    {jsonLd({
      "@context": "https://schema.org",
      "@graph": [
        faqSchema(FAQ),
        { "@type": "WebPage", "@id": url, url, name: "SSC CGL Tier 2 preparation", inLanguage: "en-IN", dateModified: REVIEWED.iso,
          isPartOf: { "@type": "WebSite", url: site.href }, publisher: { "@type": "Organization", name: "SSC Pitara", url: site.href } },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "SSC CGL", item: new URL("/exams/cgl/", site).href },
          { "@type": "ListItem", position: 2, name: "Tier 2", item: url },
        ] },
      ],
    })}
    <div className="page-head"><span className="eyebrow">SSC CGL · Tier 2</span><h1>SSC CGL Tier 2 preparation</h1>
      <p>The pattern, {papers.length} previous year papers, Computer Knowledge practice and a typing test, all free.</p>
      <p className="muted">Last checked {REVIEWED.label} against the SSC CGL 2026 notice.</p></div>
    <section aria-label="Short answer">
      <h2>In short</h2>
      <p>SSC CGL Tier 2 Paper I has five timed blocks: Mathematical Abilities (30 questions, 30 minutes), Reasoning (30, 30), English (45, 40), General Awareness (25, 20) and Computer Knowledge (20, 15). Paper II (Statistics) and Paper III (Finance and Economics) are for specific posts. A separate 15-minute Data Entry Speed Test follows for posts that need typing. SSC Pitara has {papers.length} past Tier 2 papers and free typing practice.</p>
    </section>

    <section>
      <h2>Paper I pattern</h2>
      <p className="muted">Each block has its own timer. Source: SSC CGL 2026 notice, sections 13.8 and 13.9.</p>
      <table>
        <thead><tr><th>Block</th><th>Questions</th><th>Time</th></tr></thead>
        <tbody>{PAPER_I_BLOCKS.map((b) => <tr key={b.name}><td>{b.name}</td><td>{b.questions}</td><td>{b.minutes} min</td></tr>)}</tbody>
      </table>
      <div className="actions">
        <Link className="button arrow" href="/study/practice/">Take a full Tier 2 mock</Link>
        <Link className="button secondary" href="/cgl/tier-2/typing-test/">Practise typing</Link>
      </div>
    </section>

    <section>
      <h2>Previous year Tier 2 papers</h2>
      {papers.length ? <ul>{papers.map((p) => <li key={p.slug}>
        <Link href={`/pyq/${p.path}/`}>{p.title}</Link> <span className="muted">· {p.questions} questions</span></li>)}</ul>
        : <p className="muted">Papers are being added.</p>}
      <p><Link href="/pyq/cgl/?stage=Tier%20II">All SSC CGL papers</Link></p>
    </section>

    <section>
      <h2>Computer Knowledge</h2>
      <p>{total} Tier 2 Computer Knowledge questions from past papers, by topic.</p>
      <ul>{topics.slice(0, 6).map((t) => <li key={t.slug}>
        <Link href={`/pyq/cgl/topics/computer-knowledge/${t.slug}/`}>{t.name}</Link> <span className="muted">· {t.questions} questions</span></li>)}</ul>
      <p><Link href="/cgl/tier-2/computer-knowledge/">Computer Knowledge guide</Link></p>
    </section>

    <section>
      <h2>Data Entry Speed Test</h2>
      <p>Practise the 15-minute typing test with timing, accuracy and speed shown at the end. No account needed.</p>
      <p><Link className="button" href="/cgl/tier-2/typing-test/">Start typing practice</Link></p>
    </section>

    <section>
      <h2>Questions</h2>
      {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      <p className="muted">Check ssc.gov.in for the current dates and notice before you rely on anything here.</p>
    </section>
  </>;
}
