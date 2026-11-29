import Link from "next/link";
import { readPyqOverview, readSharedChats } from "../../../../lib/public";
import { TutorMessagesList } from "../../TutorMessage";
import styles from "../../tutor.module.css";

// The tutor often ends with an offer ("Would you like…?"), which makes no sense on a published page.
const OFFER = /\n+(?:-{3,}\s*\n+)?(?:Would you like|Do you want|Shall we|Want to)[^\n]*\?\s*$/i;

/** Topic pages whose topic name appears in the guide's title. */
async function relatedTopics(title) {
  const overview = await readPyqOverview().catch(() => null);
  const found = new Map();
  for (const exam of overview?.exams ?? []) {
    if (exam.slug !== "cgl") continue;
    for (const t of exam.topic_stats) {
      if (title.toLowerCase().includes(t.topic_name.toLowerCase()))
        found.set(`/pyq/${exam.slug}/topics/${t.subject}/${t.topic_slug}/`, t.topic_name);
    }
  }
  return [...found];
}

/** A staff-shared chat shown as an article: answers only, with links onwards. */
export default async function StudyGuide({ shareId, chat, tutorHref }) {
  const [topics, chats] = await Promise.all([relatedTopics(chat.title), readSharedChats().catch(() => [])]);
  const answers = chat.messages
    .filter((m) => m.role === "assistant")
    .map((m) => ({ ...m, content: m.content.replace(OFFER, "") }));
  const others = chats.filter((c) => c.id !== shareId).slice(0, 8);

  return (
    <div className={`tutor-root ${styles.chatPage}`}>
      <div className={styles.messagesArea}>
        <article className={styles.messagesInner}>
          <nav aria-label="Breadcrumb"><Link href="/guides/">Study guides</Link></nav>
          <h1>{chat.title}</h1>
          <p className="muted">Written with the SSC Pitara AI Tutor and shared by the SSC Pitara team. Confirm important facts with your textbook.</p>
          <TutorMessagesList messages={answers} selectable={false} />
          <nav aria-label="Keep studying">
            <h2>Keep studying</h2>
            <ul>
              {topics.map(([href, name]) => <li key={href}><Link href={href}>{name}: SSC CGL previous year questions</Link></li>)}
              <li><Link href="/pyq/cgl/">All SSC CGL previous year papers</Link></li>
              <li><Link href={tutorHref}>Ask the AI Tutor your own question</Link></li>
            </ul>
            {others.length > 0 && <>
              <h2>More study guides</h2>
              <ul>{others.map((c) => <li key={c.id}><Link href={`/tutor/share/${c.id}/`}>{c.title}</Link></li>)}</ul>
            </>}
          </nav>
        </article>
      </div>
    </div>
  );
}
