import Link from "next/link";
import { notFound } from "next/navigation";
import PyqQuestion from "../../../../components/PyqQuestion";
import Rich from "../../../../components/Rich";
import ShareQuestion from "../../../../components/ShareQuestion";
import { metadata as pageMetadata, site } from "../../../../lib/public";
import { getQuestion, paperLabel } from "../../../../lib/pyq";
import { Crumbs } from "../../_ui";

const GREEK = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", theta: "θ", lambda: "λ", mu: "μ", pi: "π", sigma: "σ", phi: "φ", omega: "ω", Delta: "Δ" };
const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };

// Titles and descriptions are plain text, so common LaTeX becomes readable characters.
function readableMath(text) {
  return text
    .replace(/\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^{}]*)\}/g, "√($1)")
    .replace(/\^\s*\{?\\circ\}?/g, "°").replace(/\\circ/g, "°").replace(/\\cdot/g, "·").replace(/\\times/g, "×").replace(/\\div/g, "÷").replace(/\\pm/g, "±")
    .replace(/\\(?:le|leq)\b/g, "≤").replace(/\\(?:ge|geq)\b/g, "≥").replace(/\\neq?\b/g, "≠")
    .replace(/\\([A-Za-z]+)/g, (m, name) => GREEK[name] ?? name)
    .replace(/\^\{?(\d)\}?/g, (m, d) => SUP[d])
    .replace(/[{}]/g, "");
}

function plainSnippet(markdown, max = 72) {
  if (!markdown) return "";
  const cleaned = readableMath(markdown
    .replace(/\$\$?([^$]+)\$\$?/g, "$1"))
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_>#~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= max) return cleaned;
  const cut = cleaned.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max / 2 ? cut.slice(0, space) : cut).trimEnd()}…`;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return {};
  const data = await getQuestion(id).catch(() => null);
  const q = data?.question;
  if (!q) return {};

  const paper = q.paper;
  // Search results cut titles at about 60 characters, so this one skips the site-name suffix.
  const tag = `SSC ${paper.exam} ${paper.year} Q${q.number}`;
  const snippet = q.locked ? "" : plainSnippet(q.text, 57 - tag.length);
  const answer = q.locked ? "" : answerOf(q);
  const title = snippet ? `${snippet} | ${tag}` : `${q.subject}: ${tag}`;

  const page = pageMetadata(
    title,
    q.locked
      ? `SSC ${paper.exam} ${paper.stage} (${paperLabel(paper)}) ${q.subject} question on ${q.topic}. Part of SSC Pitara Premium.`
      : `${q.topic} question from SSC ${paper.exam} ${paper.stage} (${paperLabel(paper)}).${answer ? ` Answer: ${plainSnippet(answer, 90)}.` : ""} Read the explanation and practise similar questions.`,
    `/pyq/q/${q.id}/`,
  );
  page.title = { absolute: title };
  // A locked question has nothing for a searcher to read.
  return q.locked ? { ...page, robots: { index: false, follow: true } } : page;
}

function answerOf(q) {
  const correctOptions = (q.options || []).filter((o) => o.correct);
  if (correctOptions.length > 0) return correctOptions.map((o) => `${o.label}. ${plainSnippet(o.text, 240)}`).join("; ");
  if (q.answer?.number != null) return `${q.answer.number}${q.answer.unit ? ` ${q.answer.unit}` : ""}`;
  if (q.answer?.text) return plainSnippet(q.answer.text, 300);
  return "";
}

function buildQaJsonLd(q) {
  if (!q || q.locked) return null;
  const questionText = plainSnippet(q.text, 500);
  if (!questionText) return null;

  const answerText = answerOf(q);

  return {
    "@context": "https://schema.org",
    "@type": "QAPage",
    mainEntity: {
      "@type": "Question",
      name: plainSnippet(q.text, 120),
      text: questionText,
      answerCount: answerText ? 1 : 0,
      ...(answerText
        ? {
            acceptedAnswer: {
              "@type": "Answer",
              text: answerText,
              url: new URL(`/pyq/q/${q.id}/`, site).href,
            },
          }
        : {}),
    },
  };
}

export default async function SinglePyqPage({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const data = await getQuestion(id).catch(() => null);
  const q = data?.question;
  if (!q) notFound();

  const paper = q.paper;
  const year = String(paper.year);
  const paperHref = `/pyq/${paper.path}/`;
  const qaSchema = buildQaJsonLd(q);

  return (
    <>
      {qaSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(qaSchema).replace(/</g, "\\u003c") }}
        />
      )}
      <Crumbs
        trail={[
          { name: "PYQs", href: "/pyq/" },
          { name: `SSC ${paper.exam}`, href: `/pyq/${paper.exam_slug}/` },
          { name: year, href: `/pyq/${paper.exam_slug}/${year}/` },
          { name: `${paper.stage} ${paperLabel(paper)}`, href: paperHref },
          { name: `Q${q.number}`, href: `/pyq/q/${q.id}/` },
        ]}
      />
      <div className="page-head">
        <span className="eyebrow">
          SSC {paper.exam} {year} · {paper.stage} · {q.subject}
        </span>
        <h1>
          Question {q.number} — {q.topic}
        </h1>
        <p>
          Asked in {paperLabel(paper)}
          {paper.shift_time ? ` (${paper.shift_time})` : ""}.
        </p>
      </div>

      {q.locked ? (
        <PyqQuestion q={q} viewer={data.viewer} />
      ) : (
        <PyqQuestion
          q={q}
          viewer={data.viewer}
          stem={<Rich>{q.text}</Rich>}
          options={q.options.map((o) => (
            <Rich inline key={o.label}>
              {o.text}
            </Rich>
          ))}
          passage={
            q.passage ? (
              <div className="passage rich">
                <Rich>{q.passage.text}</Rich>
              </div>
            ) : null
          }
          solution={
            !q.explanation_locked && q.explanation ? (
              <div className="rich">
                <Rich>{q.explanation}</Rich>
              </div>
            ) : null
          }
        />
      )}

      <nav className="actions" aria-label="Adjacent questions">
        {data.neighbors?.prev_id && (
          <Link className="button secondary" rel="prev" href={`/pyq/q/${data.neighbors.prev_id}/`}>
            ← Previous question
          </Link>
        )}
        <Link className="button secondary" href={paperHref}>
          View full paper
        </Link>
        {!q.locked && (
          <ShareQuestion
            path={`/pyq/q/${q.id}/`}
            text={`SSC ${paper.exam} ${year} question (${q.topic}): ${plainSnippet(q.text, 140)}`}
          />
        )}
        {data.neighbors?.next_id && (
          <Link className="button secondary" rel="next" href={`/pyq/q/${data.neighbors.next_id}/`}>
            Next question →
          </Link>
        )}
      </nav>
    </>
  );
}
