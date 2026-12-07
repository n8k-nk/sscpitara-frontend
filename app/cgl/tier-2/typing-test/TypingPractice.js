"use client";

import { useEffect, useRef, useState } from "react";

const PASSAGES = [
  "A village library can change a whole neighbourhood. When the doors open in the morning, children arrive first, carrying small bags and large questions. They look for picture books, old maps and stories about faraway places. Later, farmers and shopkeepers come to read the newspaper, and students sit near the window to prepare for their examinations. The librarian knows every regular visitor and remembers what each person likes to read. She keeps a notebook where she writes the names of books that readers ask for, and every month she sends the list to the district office. Over the years the shelves have grown from one cupboard to three rooms. Volunteers repair torn covers, and a retired teacher holds a reading hour every evening. Nothing here is expensive, yet the library gives people time, quiet and hope. A good reader learns to notice small details, to compare facts and to ask careful questions. These habits help in every kind of work, and they begin with a single page read slowly and well.",
  "Rain is important for farming in many parts of the country, and the months of June to September decide the harvest of the year. Farmers wait for the first showers before they sow rice, maize and pulses. When the rain arrives on time, the fields turn green within a few weeks and the markets fill with fresh vegetables. When it is late, wells run low and families plan their expenses with great care. For this reason the weather forecast is read with interest in every village. Scientists collect data from stations, satellites and ships, and they share it with the public through radio, television and mobile messages. Wise farmers also store water in ponds and tanks, plant trees along the fields and choose seeds that need less water. Such steps protect the soil and keep the land fertile for the next generation. A country that plans for the monsoon with patience and knowledge can face a poor season without losing hope.",
];

const LENGTHS = [5, 10, 15];

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// Position-by-position comparison: a wrong key counts as an error.
function score(passage, typed, seconds) {
  let wrong = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] !== passage[i]) wrong++;
  const strokes = typed.length;
  return {
    strokes, wrong,
    accuracy: strokes ? Math.round(((strokes - wrong) / strokes) * 1000) / 10 : 0,
    wpm: Math.round((strokes - wrong) / 5 / (Math.max(seconds, 1) / 60)),
  };
}

export default function TypingPractice() {
  const [index, setIndex] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [typed, setTyped] = useState("");
  const [started, setStarted] = useState(null);
  const [finished, setFinished] = useState(null);
  const [left, setLeft] = useState(5 * 60);
  const box = useRef(null);
  const passage = PASSAGES[index];
  const running = started !== null && finished === null;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((started + minutes * 60000 - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) setFinished(Date.now());
    }, 250);
    return () => clearInterval(timer);
  }, [running, started, minutes]);

  function reset(nextIndex = index, nextMinutes = minutes) {
    setIndex(nextIndex); setMinutes(nextMinutes); setTyped(""); setStarted(null); setFinished(null); setLeft(nextMinutes * 60);
    box.current?.focus();
  }

  function change(event) {
    if (finished !== null) return;
    const value = event.target.value.slice(0, passage.length);
    if (started === null && value) setStarted(Date.now());
    setTyped(value);
    if (value.length >= passage.length) setFinished(Date.now());
  }

  const result = finished !== null ? score(passage, typed, Math.min(minutes * 60, (finished - started) / 1000)) : null;

  return <section aria-label="Typing practice">
    <div className="actions">
      <label>Length <select value={minutes} disabled={running} onChange={(e) => reset(index, Number(e.target.value))}>
        {LENGTHS.map((m) => <option key={m} value={m}>{m} minutes</option>)}</select></label>
      <label>Passage <select value={index} disabled={running} onChange={(e) => reset(Number(e.target.value), minutes)}>
        {PASSAGES.map((_, i) => <option key={i} value={i}>Passage {i + 1}</option>)}</select></label>
      <strong>{clock(left)}</strong>
    </div>
    <p className="card" style={{ lineHeight: 1.7, userSelect: "none" }} aria-label="Passage to type">
      {[...passage].map((ch, i) => <span key={i} style={{
        background: i >= typed.length ? undefined : typed[i] === ch ? "rgba(34,160,90,.18)" : "rgba(220,60,60,.35)",
        outline: i === typed.length && finished === null ? "1px solid currentColor" : undefined,
      }}>{ch}</span>)}
    </p>
    <textarea ref={box} value={typed} onChange={change} readOnly={finished !== null} rows={6} style={{ width: "100%" }}
      placeholder="Start typing here" aria-label="Type the passage here" spellCheck={false} autoCorrect="off" autoCapitalize="off"
      onPaste={(e) => e.preventDefault()} onDrop={(e) => e.preventDefault()} />
    {result && <div className="card" role="status">
      <h2>Result</h2>
      <p>{result.wpm} net words per minute · {result.accuracy}% accuracy · {result.wrong} wrong keys out of {result.strokes}.</p>
      <p className="muted">Net speed counts correct keys only, five keys to a word. SSC&apos;s own scoring and accuracy limit are in the current notice.</p>
    </div>}
    <div className="actions"><button className="button secondary" type="button" onClick={() => reset()}>Start again</button></div>
  </section>;
}
