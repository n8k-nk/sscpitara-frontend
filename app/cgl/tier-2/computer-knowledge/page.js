import Link from "next/link";
import { metadata as pageMetadata } from "../../../../lib/public";
import { REVIEWED, faqSchema, jsonLd, readTier2 } from "../../../../lib/tier2";

export const metadata = pageMetadata(
  "SSC CGL Tier 2 Computer Knowledge: Topics and Questions",
  "SSC CGL Tier 2 Computer Knowledge by topic: MS Word, Excel, PowerPoint, networks, operating systems and cyber security, with free previous year questions.",
  "/cgl/tier-2/computer-knowledge/",
);
export const dynamic = "force-dynamic";

export default async function ComputerKnowledge() {
  const { topics, total } = await readTier2();
  const top = topics.slice(0, 3).map((t) => t.name).join(", ");
  const faq = [
    ["How many Computer Knowledge questions are in SSC CGL Tier 2?", "Paper I has a 20-question Computer Knowledge block with a 15-minute timer, according to the SSC CGL 2026 notice."],
    ["Which Computer Knowledge topics are asked most in SSC CGL Tier 2?", `In the Tier 2 papers published on SSC Pitara (${total} questions), the most asked topics are ${top}. Counts are from these papers only.`],
  ];
  return <>
    {jsonLd({
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "ItemList", name: "SSC CGL Tier 2 Computer Knowledge topics",
          itemListElement: topics.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `/pyq/cgl/topics/computer-knowledge/${t.slug}/` })) },
        faqSchema(faq),
        { "@type": "WebPage", name: "SSC CGL Tier 2 Computer Knowledge", inLanguage: "en-IN", dateModified: REVIEWED.iso },
      ],
    })}
    <Link className="back" href="/cgl/tier-2/">SSC CGL Tier 2</Link>
    <div className="page-head"><span className="eyebrow">SSC CGL · Tier 2</span><h1>Computer Knowledge for SSC CGL Tier 2</h1>
      <p>Paper I has a 20-question, 15-minute Computer Knowledge block, and its marks are reported separately from the merit marks. Practise by topic, starting with the topics asked most.</p>
      <p className="muted">Last checked {REVIEWED.label}.</p></div>
    <section aria-label="Short answer">
      <h2>In short</h2>
      <p>The most asked Tier 2 Computer Knowledge topics in our {total} past questions are {top}. {faq[0][1]}</p>
    </section>
    <section>
      <h2>Topics, most asked first</h2>
      <p className="muted">{total} Tier 2 questions from the published past papers.</p>
      <ol>{topics.map((t) => <li key={t.slug}>
        <Link href={`/pyq/cgl/topics/computer-knowledge/${t.slug}/`}>{t.name}</Link> <span className="muted">· {t.questions} questions</span></li>)}</ol>
    </section>
    <section>
      <h2>How to use this</h2>
      <ol>
        <li>Open a topic and attempt the questions before reading the explanation.</li>
        <li>Revise the topics with the most questions first. The counts above come from our published papers, so treat them as a guide.</li>
        <li>Finish with a full Tier 2 mock, where Computer Knowledge has its own 15-minute timer.</li>
      </ol>
      <div className="actions"><Link className="button arrow" href="/study/practice/">Take a Tier 2 mock</Link>
        <Link className="button secondary" href="/games/computer-keys/">Play Computer Keys</Link>
        <Link className="button secondary" href="/cgl/tier-2/typing-test/">Typing practice</Link></div>
    </section>
  </>;
}
