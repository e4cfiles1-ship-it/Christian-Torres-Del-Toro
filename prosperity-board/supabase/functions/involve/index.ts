import { cleanDraft, cors, db, json, limited } from "../_shared/http.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    if (await limited(req, "involve", 5)) return json({ error: "busy" }, 429);
    const body = await req.json();
    if (body.consent !== true) return json({ error: "consent" }, 400);
    const d = cleanDraft(body.draft);
    if (!Object.keys(d).some((k) => k !== "updates")) return json({ error: "empty" }, 400);
    const { error } = await db().from("involvement").insert({ ...d, updates: d.updates === true, consent: true });
    if (error) throw error;
    return json({ saved: true });
  } catch (e) {
    console.error("involve", (e as Error).message);
    return json({ error: "failed" }, 500);
  }
});
