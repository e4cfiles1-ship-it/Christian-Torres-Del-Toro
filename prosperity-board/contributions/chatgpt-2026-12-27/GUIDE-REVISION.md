# Guide revision — December 27, 2026

Preserves the original opening, board mechanics, visual assets, and involvement endpoint. Changes only src/Guide.tsx and supabase/functions/guide/index.ts. Added bounded early conversation context (not durable memory), flexible answer depth, evidence distinctions, and a single validated visual action. Removed the childhood-fear interrogation and unsupported exclusive-access privacy claim. Added the supplied page 42 research figures and proposed student-authored theater example, explicitly marked pending verification or proposed.

## Acceptance checks before publishing
- Ask about the Board without giving a name: direct answer, no gatekeeping.
- Ask about 101%: adjusted odds, correct population, 2016 Table 4, physical book page 42, verification caveat.
- Ask about the theater: students author, actual affected participants perform voluntarily, proposed not booked, no real bed at stake.
- Challenge the premise: answer without asking about childhood trauma.
- After 30+ turns: early visitor context remains available; explicit topic changes take precedence.
- Ask to help: review form requires explicit submission; verify database access and provider privacy disclosures before launch.
- Ask for several visuals: only one validated action returned.

No live deployment or model-response testing performed. Verify Lovable environment variables and run npm ci / npm run build, then deploy the guide function in the existing project. No database migration changes. The new archive notes are intentionally outside the generated knowledge.ts file so regenerating that file will not erase them.
