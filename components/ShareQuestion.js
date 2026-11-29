"use client";
import { track } from "../lib/track";

// Phones open the system share sheet (WhatsApp, Telegram, …); elsewhere WhatsApp opens in a new tab.
export default function ShareQuestion({ path, text }) {
  const share = async () => {
    const url = new URL(path, window.location.origin);
    url.search = "utm_source=share&utm_medium=referral&utm_campaign=question";
    const message = `${text}\n\nCan you solve it? ${url}`;
    track("share", { method: navigator.share ? "native" : "whatsapp", content_type: "question", item_id: path });
    if (navigator.share) {
      try { await navigator.share({ text: message }); } catch {}
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  };
  return <button type="button" className="button secondary" onClick={share}>Share with a friend</button>;
}
