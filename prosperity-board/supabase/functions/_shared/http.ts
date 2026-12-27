import { createClient } from "npm:@supabase/supabase-js@2";

export const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("SITE_URL") ?? "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
export const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
export const db = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

/** True when this visitor is over the limit. Stores a one-way hash, never the address. */
export async function limited(req: Request, name: string, max: number) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const salt = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}|${name}|${ip}`));
  const key = Array.from(new Uint8Array(raw)).map((b) => b.toString(16).padStart(2, "0")).join("");
  const { data, error } = await db().rpc("hit_limit", { p_key: key, p_max: max });
  if (error) throw error;
  return data === true;
}

export const FIELDS = ["name", "email", "phone", "work", "offer", "connections"] as const;
/** Keeps only the approved fields, so nothing else a visitor said can be stored. */
export function cleanDraft(d: unknown) {
  const src = (d && typeof d === "object" ? d : {}) as Record<string, unknown>;
  const out: Record<string, string | boolean> = {};
  for (const f of FIELDS) if (typeof src[f] === "string" && (src[f] as string).trim()) out[f] = (src[f] as string).trim().slice(0, 400);
  if (typeof src.updates === "boolean") out.updates = src.updates;
  return out;
}
