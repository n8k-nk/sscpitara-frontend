import "server-only";
import { readPyqOverview } from "./public";

export const TIER2_TITLE = "SSC CGL Tier 2";

// Tier II numbers come from the SSC CGL 2026 notice, sections 13.8-13.9 (see the backend handoff).
export const PAPER_I_BLOCKS = [
  { name: "Mathematical Abilities", questions: 30, minutes: 30 },
  { name: "Reasoning and General Intelligence", questions: 30, minutes: 30 },
  { name: "English Language and Comprehension", questions: 45, minutes: 40 },
  { name: "General Awareness", questions: 25, minutes: 20 },
  { name: "Computer Knowledge", questions: 20, minutes: 15 },
];

// Published Tier II papers and the Tier II Computer Knowledge topic counts, from the public archive.
export async function readTier2() {
  const overview = await readPyqOverview();
  const exam = overview.exams.find((e) => e.slug === "cgl");
  if (!exam) return { papers: [], topics: [], total: 0 };
  const papers = exam.years
    .flatMap((y) => y.papers.map((p) => ({ ...p, year: y.year })))
    .filter((p) => p.stage === "Tier II" && !p.locked)
    .sort((a, b) => String(b.held_on).localeCompare(String(a.held_on)));
  const byTopic = new Map();
  for (const row of exam.topic_stats) {
    if (row.stage !== "Tier II" || row.subject !== "computer-knowledge") continue;
    const entry = byTopic.get(row.topic_slug) ?? { slug: row.topic_slug, name: row.topic_name, questions: 0 };
    entry.questions += row.questions;
    byTopic.set(row.topic_slug, entry);
  }
  const topics = [...byTopic.values()].sort((a, b) => b.questions - a.questions);
  return { papers, topics, total: topics.reduce((sum, t) => sum + t.questions, 0) };
}

export const TIER2_PATHS = ["/cgl/tier-2/", "/cgl/tier-2/computer-knowledge/", "/cgl/tier-2/typing-test/"];

export function jsonLd(data) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

// Shown on the pages and in the schema. Update it when the pattern or the paper list is rechecked.
export const REVIEWED = { iso: "2026-12-07", label: "7 December 2026" };

export const faqSchema = (faq) => ({ "@type": "FAQPage", mainEntity: faq.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) });
