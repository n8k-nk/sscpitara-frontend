"use client";

import { useState } from "react";
import { z } from "zod";
import { Catalog } from "@a2ui/web_core";
import { basicCatalog, A2uiColumn, A2uiRow, A2uiText, A2uiButton, A2uiCard, A2uiDivider } from "@a2ui/web_core/catalogs/basic/v1";
import { createComponentImplementation } from "@a2ui/react";
import Rich from "../Rich";
import styles from "./a2ui.module.css";

export const TUTOR_CATALOG_ID = "https://www.sscpitara.in/a2ui/tutor/v1.json";

// One past-paper question. The learner picks an option, sees the verdict and the explanation. Nothing leaves the browser.
const PracticeApi = {
  name: "Practice",
  schema: z.object({
    question: z.string().max(1500),
    options: z.array(z.string().max(300)).min(2).max(6),
    answer: z.number().int().min(0).max(5),
    explanation: z.string().max(1500).optional(),
    source: z.string().max(120).optional(),
  }),
};

const Practice = createComponentImplementation(PracticeApi, ({ props }) => {
  const [picked, setPicked] = useState(null);
  const done = picked !== null;
  return (
    <div className={styles.practice}>
      {props.source && <div className={styles.source}>{props.source}</div>}
      <div className={styles.stem}><Rich>{props.question}</Rich></div>
      <div className={styles.options} role="group" aria-label="Answer options">
        {props.options.map((option, i) => {
          const state = !done ? "" : i === props.answer ? styles.right : i === picked ? styles.wrong : styles.dim;
          return (
            <button key={i} type="button" className={`${styles.option} ${state}`} disabled={done} onClick={() => setPicked(i)}>
              <span className={styles.letter}>{String.fromCharCode(65 + i)}</span>
              <span><Rich>{option}</Rich></span>
            </button>
          );
        })}
      </div>
      {done && (
        <div className={styles.verdict} role="status">
          <strong>{picked === props.answer ? "Correct" : `Not quite. The answer is ${String.fromCharCode(65 + props.answer)}.`}</strong>
          {props.explanation && <div><Rich>{props.explanation}</Rich></div>}
        </div>
      )}
    </div>
  );
});

// A worked solution revealed one step at a time, so the learner tries each step before seeing it.
const StepsApi = {
  name: "Steps",
  schema: z.object({
    title: z.string().max(120).optional(),
    steps: z.array(z.object({ title: z.string().max(120).optional(), body: z.string().max(800) })).min(1).max(10),
  }),
};

const Steps = createComponentImplementation(StepsApi, ({ props }) => {
  const [shown, setShown] = useState(1);
  const total = props.steps.length;
  return (
    <div className={styles.steps}>
      {props.title && <div className={styles.stepsTitle}>{props.title}</div>}
      <ol className={styles.stepList}>
        {props.steps.slice(0, shown).map((step, i) => (
          <li key={i}>
            {step.title && <strong>{step.title}</strong>}
            <Rich>{step.body}</Rich>
          </li>
        ))}
      </ol>
      {shown < total
        ? <button type="button" className={styles.next} onClick={() => setShown(shown + 1)}>Show step {shown + 1} of {total}</button>
        : <div className={styles.stepsDone}>All {total} steps shown</div>}
    </div>
  );
});

// Only these components can appear. The model cannot ask for anything else.
export const tutorCatalog = new Catalog(
  TUTOR_CATALOG_ID,
  "1.0",
  [A2uiColumn, A2uiRow, A2uiText, A2uiButton, A2uiCard, A2uiDivider, Practice, Steps],
  [...basicCatalog.functions.values()],
);
