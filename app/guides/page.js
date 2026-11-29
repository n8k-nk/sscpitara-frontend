import Link from "next/link";
import { metadata as pageMetadata, readSharedChats } from "../../lib/public";

export const metadata = pageMetadata(
  "SSC CGL Study Guides",
  "Short SSC CGL notes on grammar rules, maths formulas and general awareness, each with previous year questions.",
  "/guides/",
);
export const dynamic = "force-dynamic";

export default async function Guides() {
  const chats = await readSharedChats().catch(() => []);
  return <>
    <div className="page-head"><span className="eyebrow">SSC CGL</span><h1>Study guides</h1>
      <p>Notes on rules, formulas and general awareness, with previous year questions.</p></div>
    {chats.length
      ? <ul>{chats.map((c) => <li key={c.id}><Link href={`/tutor/share/${c.id}/`}>{c.title}</Link></li>)}</ul>
      : <p className="muted">New guides are on the way.</p>}
  </>;
}
