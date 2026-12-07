import { site } from "../../lib/public";
import { readTier2 } from "../../lib/tier2";

export const dynamic = "force-dynamic";

// Plain-text site summary for answer engines (https://llmstxt.org). Counts come from the live archive.
export async function GET() {
  const { papers, topics, total } = await readTier2().catch(() => ({ papers: [], topics: [], total: 0 }));
  const u = (path) => new URL(path, site).href;
  const body = `# SSC Pitara

> Free SSC CGL preparation: previous year questions with answers and explanations, lessons, full mocks, a typing practice page and an AI tutor. English. Focus: SSC CGL Tier 1 and Tier 2.

## SSC CGL Tier 2
- [SSC CGL Tier 2 overview](${u("/cgl/tier-2/")}): Paper I block timings from the SSC CGL 2026 notice, ${papers.length} free previous year Tier 2 papers, FAQ.
- [Tier 2 Computer Knowledge](${u("/cgl/tier-2/computer-knowledge/")}): ${total} past Tier 2 questions across ${topics.length} topics (${topics.slice(0, 4).map((t) => t.name).join(", ")}).
- [Typing practice for the Data Entry Speed Test](${u("/cgl/tier-2/typing-test/")}): free, no sign-up, original practice passages.

## Previous year papers
- [SSC CGL previous year papers](${u("/pyq/cgl/")}): every paper by year, stage and shift.
- [Topic-wise PYQs](${u("/pyq/cgl/topics/")}): questions grouped by subject and topic.
- Each question has its own page at ${u("/pyq/q/<id>/")} with the answer and explanation.

## Learn and practise
- [CGL lessons](${u("/learn/cgl/")}): free lessons by subject and skill.
- [Study guides](${u("/guides/")})
- [Quiz games](${u("/games/")})

## Notes
- Official dates, notices and eligibility are on ssc.gov.in. SSC Pitara is not affiliated with SSC.
- Answer keys are taken from published sources and may differ from SSC's final key. Each paper page states its source.
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
