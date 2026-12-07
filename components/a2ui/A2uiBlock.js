"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MessageProcessor } from "@a2ui/web_core";
import { A2uiSurface, MarkdownComponentContext } from "@a2ui/react";
import Rich from "../Rich";
import { tutorCatalog } from "./tutorCatalog";
import styles from "./a2ui.module.css";

const MAX_BYTES = 24000;
const Markdown = ({ markdown }) => <Rich>{markdown}</Rich>;

/** Parse the text of an a2ui fence. Returns an array of messages, or null when it is not usable. */
export function parseA2ui(payload) {
  if (!payload || payload.length > MAX_BYTES) return null;
  try {
    const data = JSON.parse(payload);
    const list = Array.isArray(data) ? data : [data];
    return list.length && list.every((m) => m && typeof m === "object" && m.version === "1.0") ? list : null;
  } catch {
    return null;
  }
}

/**
 * Renders agent-sent A2UI messages with the tutor catalog. A button's `ask` event becomes a normal chat message.
 * Bad or unknown payloads render nothing and call onInvalid, so the chat can show the raw text instead.
 */
export default function A2uiBlock({ payload, onAsk, onInvalid }) {
  const [failed, setFailed] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const ask = useRef(onAsk);
  ask.current = onAsk;
  // Keyed on the text, not on a parsed object: the chat re-parses every render and the learner's answers must survive that.
  const processor = useMemo(() => {
    const messages = parseA2ui(payload);
    if (!messages) return null;
    try {
      const p = new MessageProcessor([tutorCatalog], async (action) => {
        const text = action?.context?.text;
        if (action?.name === "ask" && typeof text === "string" && text.trim() && text.length <= 300) ask.current?.(text.trim());
      });
      p.processMessages(messages);
      return p;
    } catch {
      return null;
    }
  }, [payload]);

  const surfaces = processor ? Array.from(processor.model.surfacesMap.values()) : [];
  const broken = !processor || !surfaces.length;
  useEffect(() => {
    if (broken && !failed) { setFailed(true); onInvalid?.(); }
  }, [broken, failed, onInvalid]);
  if (broken || !mounted) return null;

  return (
    <MarkdownComponentContext.Provider value={Markdown}>
      <div className={styles.surface}>
        {surfaces.map((surface) => <A2uiSurface key={surface.id} surface={surface} />)}
      </div>
    </MarkdownComponentContext.Provider>
  );
}
