import Link from "next/link";
import { metadata as pageMetadata } from "../../../../lib/public";
import { REVIEWED, faqSchema, jsonLd } from "../../../../lib/tier2";
import TypingPractice from "./TypingPractice";

const FAQ = [
  ["How long is the SSC CGL Data Entry Speed Test?", "It is a separate 15-minute typing test that follows Paper I for the posts that need it."],
  ["Is there a free SSC CGL typing practice?", "Yes. This page gives a free timed typing practice with speed and accuracy shown at the end. It needs no sign-up and saves nothing."],
];

export const metadata = pageMetadata(
  "SSC CGL Typing Test Practice (Data Entry Speed Test)",
  "Free SSC CGL Tier 2 typing practice with a timer. See your speed, accuracy and mistakes. No sign-up needed.",
  "/cgl/tier-2/typing-test/",
);

export default function TypingTest() {
  return <>
    {jsonLd({ "@context": "https://schema.org", "@graph": [faqSchema(FAQ), { "@type": "WebPage", name: "SSC CGL typing test practice", inLanguage: "en-IN", dateModified: REVIEWED.iso }] })}
    <Link className="back" href="/cgl/tier-2/">SSC CGL Tier 2</Link>
    <div className="page-head"><span className="eyebrow">SSC CGL · Tier 2</span><h1>SSC CGL typing test practice</h1>
      <p>Type the passage as shown. The timer starts with your first key. Passages are original practice text, not past SSC passages.</p></div>
    <TypingPractice />
    <section>
      <h2>About the Data Entry Speed Test</h2>
      <p>The Data Entry Speed Test is a separate 15-minute test that follows Paper I for the posts that need it. SSC applies an accuracy limit, so a fast test with many mistakes can still fail. Read the typing rules in the current SSC notice and use this page to build steady, accurate typing.</p>
    </section>
  </>;
}
