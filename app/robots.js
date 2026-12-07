import { indexable, site } from "../lib/public";

export default function robots() {
  if (!indexable) return { rules: { userAgent: "*", disallow: "/" } };
  const disallow = ["/admin/", "/account/", "/signin/", "/signup/", "/onboarding/", "/support/", "/study/", "/billing/", "/pyq/practice/"];
  // Answer engines are named so the intent is explicit: public study pages may be read and cited.
  const answerEngines = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended"];
  return { rules: [{ userAgent: "*", allow: "/", disallow }, { userAgent: answerEngines, allow: "/", disallow }], sitemap: new URL("/sitemap.xml", site).href };
}
