import { cleanDraft, cors, json, limited } from "../_shared/http.ts";
import { SCENARIO_IDS, WORK_IDS } from "../_shared/knowledge.ts";
import { RULES } from "../_shared/rules.ts";


const nullable = (type: string, extra = {}) => ({ type: [type, "null"], ...extra });
const TOOL = {
  type: "function",
  function: {
    name: "respond",
    description: "Reply to the visitor and optionally show something on the page.",
    parameters: {
      type: "object",
      properties: {
        reply: { type: "string" },
        mode: { type: "string", enum: ["guide", "involve"] },
        action: {
          type: "object",
          properties: { square: nullable("integer"), work: nullable("string"), scenario: nullable("string"), share: nullable("boolean") },
          required: ["square", "work", "scenario", "share"],
        },
        draft: { type: "object", properties: { name: { type: "string" }, email: { type: "string" }, phone: { type: "string" }, work: { type: "string" }, offer: { type: "string" }, connections: { type: "string" }, updates: { type: "boolean" } } },
        review: { type: "boolean" },
      },
      required: ["reply", "mode", "action", "review"],
    },
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    if (await limited(req, "guide", 40)) return json({ error: "busy" }, 429);
    const body = await req.json();
    const allMessages = (Array.isArray(body.messages) ? body.messages : [])
      .filter((m: { role?: string; text?: string }) => (m.role === "user" || m.role === "assistant") && typeof m.text === "string")
      .map((m: { role: string; text: string }) => ({ role: m.role, content: m.text.slice(0, 2000) }));
    const messages = allMessages.slice(-24);
    // Preserve early visitor context and the recent conversation, bounded in size.
    const anchor = allMessages.slice(0, Math.max(0, allMessages.length - 24))
      .filter((m: { role: string }) => m.role === "user").slice(0, 6)
      .map((m: { content: string }) => m.content.slice(0, 600));
    if (!messages.length) return json({ error: "empty" }, 400);
    const mode = body.mode === "involve" ? "involve" : "guide";

    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: Deno.env.get("GUIDE_MODEL"),
        messages: [{ role: "system", content: `${RULES}\n\nCurrent mode: ${mode}. Current draft: ${JSON.stringify(cleanDraft(body.draft))}` }, ...(anchor.length ? [{ role: "user", content: `Things I said earlier in this conversation: ${JSON.stringify(anchor)}` }] : []), ...messages],
        tools: [TOOL],
        tool_choice: { type: "function", function: { name: "respond" } },
      }),
    });
    if (r.status === 429) return json({ error: "busy" }, 429);
    if (!r.ok) { console.error("gateway", r.status); return json({ error: "ai" }, 502); }
    const out = JSON.parse((await r.json()).choices[0].message.tool_calls[0].function.arguments);
    if (typeof out.reply !== "string" || !out.reply.trim()) return json({ error: "ai" }, 502);

    // The model suggests, this decides. Anything not on the page is dropped.
    const a = out.action ?? {};
    const scenario = SCENARIO_IDS.includes(a.scenario) ? a.scenario : null;
    const square = !scenario && Number.isInteger(a.square) && a.square >= 0 && a.square < 40 ? a.square : null;
    const work = !scenario && square === null && WORK_IDS.includes(a.work) ? a.work : null;
    return json({
      reply: out.reply.slice(0, 3000),
      mode: out.mode === "involve" ? "involve" : "guide",
      action: {
        square, work, scenario,
        share: scenario && typeof a.share === "boolean" ? a.share : null,
      },
      draft: cleanDraft(out.draft),
      review: out.review === true,
    });
  } catch (e) {
    console.error("guide", (e as Error).message);
    return json({ error: "failed" }, 500);
  }
});
