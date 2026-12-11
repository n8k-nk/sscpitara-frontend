import Link from "../../../../../../components/NavigationLink";
import { notFound, redirect } from "next/navigation";
import GoToPlans from "../../../../../../components/learn/GoToPlans";
import Companion from "../../../../../../components/learn/Companion";
import LessonPlayer from "../../../../../../components/learn/LessonPlayer";
import ReportButton from "../../../../../../components/learn/ReportButton";
import { screensOf } from "../../../../../../components/learn/screens";
import Rich from "../../../../../../components/Rich";
import { readableMath } from "../../../../../../lib/readable-math";
import { QuestionFeed } from "../../../../../pyq/_ui";
import { getQuestion, getQuestions, pageOf } from "../../../../../../lib/pyq";
import { lessonDate, shiftChance } from "../../../../../../components/learn/bits";
import { call } from "../../../../../../lib/server";

// Pages that people already search for under other words (Search Console, December 2026).
const SEARCH_WORDING = {
  "geometry/tangents-and-common-tangents": {
    title: "DCT and TCT formula: length of common tangents",
    extra: "Direct common tangent (DCT) $= \\sqrt{d^{2} - (R - r)^{2}}$.\n\nTransverse common tangent (TCT) $= \\sqrt{d^{2} - (R + r)^{2}}$.\n\nHere d is the distance between the centres, and R and r are the radii.",
  },
  "mensuration/sphere-and-hemisphere": { title: "Sphere and hemisphere formulas: volume, CSA, TSA" },
};

const KEY_BLOCKS = { formula: "Formula", worked_example: "Worked example", common_mistake: "Common mistake" };

function plain(markdown, max = 155) {
  const text = readableMath(markdown.replace(/\$/g, "")).replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(" ", max - 1))}…`;
}

export async function generateMetadata({ params }) {
  const { subject, topic, skill } = await params;
  const { ok, data: d } = await call(`learn/cgl/${subject}/${topic}/${skill}`);
  if (!ok) return { title: "Learn" };
  const stage = d.stage === "Tier II" ? "Tier II" : "Tier I";
  const wording = SEARCH_WORDING[`${topic}/${skill}`];
  const blocks = d.lesson?.blocks ?? [];
  const summary = wording?.extra ?? (blocks.find((b) => b.type === "formula") ?? blocks.find((b) => b.type === "concept"))?.text;
  return { title: wording?.title ?? `${d.title}: ${d.topic}, SSC CGL ${stage}`,
    description: summary ? plain(`${d.title}, SSC CGL: ${summary}`) : `The idea, the rule and a worked example for ${d.title}, then fresh previous-year questions.`,
    alternates: { canonical: `/learn/cgl/${subject}/${topic}/${skill}/` }, robots: d.lesson?.status === "approved" ? undefined : { index: false } };
}

export default async function Skill({ params, searchParams }) {
  const { subject, topic, skill } = await params;
  const query = await searchParams;
  const page = pageOf(query.page);
  const base = `/learn/cgl/${subject}/${topic}/${skill}/`;
  const { status, data: d } = await call(`learn/cgl/${subject}/${topic}/${skill}`, query.from === "tier-ii" ? "stage=Tier+II" : "");
  if (status === 404) notFound();
  if (d.locked) return <GoToPlans />;
  const tierTwo = d.stage === "Tier II" || query.from === "tier-ii";
  const total = d.practice.eligible;
  const tierQuery = tierTwo ? "?from=tier-ii" : "";
  const chapterHref = `/learn/cgl/${subject}/${tierQuery}#t-${topic}`;
  // The lesson player shows one step at a time, so the key points are also here in full, closed until asked for.
  const extra = SEARCH_WORDING[`${topic}/${skill}`]?.extra;
  const keyPoints = [...(extra ? [{ type: "formula", text: extra }] : []),
    ...(d.lesson?.blocks ?? []).filter((b) => KEY_BLOCKS[b.type] && b.text)];
  const practicePage = (number) => number > 1 ? `${base}${tierQuery ? `${tierQuery}&` : "?"}page=${number}` : base + tierQuery;
  const feed = total ? await getQuestions(new URLSearchParams({ skill: d.id, stage: d.stage, page: String(page) }).toString()) : null;
  if (feed && page > feed.pages) redirect(practicePage(feed.pages));
  const exampleIds = [...new Set((d.lesson?.blocks ?? []).filter((b) => b.type === "pyq_example").map((b) => b.question_id))];
  const questions = Object.fromEntries((await Promise.all(exampleIds.map(async (id) => [id, (await getQuestion(id))?.question]))).filter(([, q]) => q));
  const practice = <div className="lp-pyq">
    {feed && feed.total ? <>
      <p className="muted">{total} previous year question{total === 1 ? "" : "s"} on this skill{d.practice.thirdParty > 0 && ", including memory-based papers"}</p>
      <QuestionFeed data={feed} skillPractice pageHref={practicePage} />
    </> : <div className="notice lp-fallback">
      <strong>Practise the chapter</strong>
      <p>This skill has no linked past-paper questions yet.</p>
      {d.practice.chapterHref
        ? <Link className="button secondary" href={d.practice.chapterHref}>Practise {d.topic} PYQs</Link>
        : <Link className="button secondary" href={chapterHref}>Browse skills in {d.topic}</Link>}
    </div>}</div>;
  return <div className={d.lesson ? "lesson-shell with-companion" : "lesson-shell"}>
    <Link className="back" href={chapterHref}>{d.subjectTitle} · {d.topic}</Link>
    <div className="page-head"><h1>{d.title}</h1>
      <p className="badges">{tierTwo && <span className="badge">Tier II</span>}{d.lessonCompletedAt && <span className="badge ok">Completed {lessonDate(d.lessonCompletedAt)}</span>}
        {!tierTwo && d.probability > 0 && <span className="badge">{shiftChance(d.probability, true)}</span>}
        {total > 0 && <span className="badge">{total} real questions available</span>}
        {d.games.length > 0 && d.games.includes("math-sprint") && <Link className="badge" href="/games/math-sprint/">Play Math Sprint</Link>}</p></div>
    {d.lesson ? <div className="lesson-grid"><div className="lesson-main">
      <LessonPlayer skill={{ id: d.id }} lesson={d.lesson} screens={screensOf(d.lesson.blocks, questions)} practice={practice} signedIn={d.signedIn}
        prerequisites={d.prerequisiteSkills.map((item) => ({ ...item, href: item.href + tierQuery }))}
        next={d.next && { ...d.next, href: d.next.href + tierQuery }} hasPractice={Boolean(total)} startOnPractice={page > 1}
        completedAt={d.lessonCompletedAt} chapterHref={chapterHref} />
      <ReportButton lessonId={d.lesson.lessonId} version={d.lesson.version} />
      {keyPoints.length > 0 && <details className="panel" style={{ marginTop: "1rem" }}>
        <summary><h2 style={{ fontSize: "1rem", margin: 0 }}>{d.title}: formulas and key points</h2></summary>
        <div className="panel-body rich">{keyPoints.map((b, i) => <div key={i}>
          {b.type !== keyPoints[i - 1]?.type && <h3>{KEY_BLOCKS[b.type]}</h3>}
          <Rich>{b.text}</Rich></div>)}</div>
      </details>}</div>
      <Companion key={`${d.id}:${d.lesson.version}`} approvedVersion={d.lesson.status === "approved" ? d.lesson.version : null} path={`${subject}/${topic}/${skill}`} signedIn={d.signedIn} /></div>
      : <section><div className="notice"><p><strong>The lesson for this skill is being prepared.</strong> Lessons are published only after a review.</p></div>{practice}</section>}
  </div>;
}
