import { informationPages } from "../lib/information-pages";
import { site, readExams, readLessonPaths, readPyqOverview, readPyqSitemap, readSharedChats } from "../lib/public";
import { games, gameHref } from "./games/catalog";
import { TIER2_PATHS } from "../lib/tier2";
export const dynamic = "force-dynamic";

export default async function sitemap() {
  const subjects = ["quantitative-aptitude", "reasoning", "english-comprehension", "general-awareness", "computer-knowledge", "statistics", "finance-and-economics"];
  const [exams, pyq, pyqIds, lessons, chats] = await Promise.all([
    readExams(),
    readPyqOverview(),
    readPyqSitemap().catch(() => ({ ids: [] })),
    readLessonPaths(subjects).catch(() => []),
    readSharedChats().catch(() => []),
  ]);
  const paths = [
    "/",
    ...informationPages.map(({ path }) => path),
    "/exams/",
    ...TIER2_PATHS,
    "/learn/cgl/",
    ...subjects.map((subject) => `/learn/cgl/${subject}/`),
    ...lessons,
    "/guides/",
    ...chats.map(({ id }) => `/tutor/share/${id}/`),
    "/games/",
    ...games.map((game) => gameHref(game)),
    "/pyq/",
    "/current-affairs/",
    "/plans/",
    ...exams.map((exam) => `/exams/${exam.slug}/`),
  ];

  for (const e of pyq.exams) {
    paths.push(`/pyq/${e.slug}/`, `/pyq/${e.slug}/topics/`);
    for (const y of e.years) {
      paths.push(`/pyq/${e.slug}/${y.year}/`);
      // Only pages a signed-out visitor can read: locked papers and later pages show placeholders.
      for (const p of y.papers) if (!p.locked) paths.push(`/pyq/${p.path}/`);
    }
    const topics = new Set(e.topic_stats.map((t) => `/pyq/${e.slug}/topics/${t.subject}/${t.topic_slug}/`));
    paths.push(...topics);
  }

  for (const id of pyqIds?.ids ?? []) {
    paths.push(`/pyq/q/${id}/`);
  }

  return paths.map((path) => ({ url: new URL(path, site).href }));
}
