# The People’s Prosperity Board

99X / Miami Phototheology. Christian Torres del Toro.

A board where the cost is made visible. A scenario lands on one square and one person carries all of it. Press "Everyone pays" and the same cost splits into 40 pieces, one for each square.

## Notes for Lovable

Keep the design, the wording and the 3D court exactly as they are. Do not add a sign-up wall, stock images or new copy.

1. Move the app over as it is. `src/Court.tsx` uses three.js and must run only in the browser.
2. Create the two tables from `supabase/migrations`. They have no public access on purpose. Do not add public policies.
3. Move `supabase/functions/guide` and `supabase/functions/involve` to the backend. The AI key stays on the server. Set `GUIDE_MODEL` to a current chat model that supports tool calls.
4. Add an owner-only page that lists and deletes rows in `involvement`.
5. Keep the guide's first message word for word.

## Where things live

- `src/data/numbers.json`: every number, its year and its source. Change a number here and the board changes.
- `src/scenarios.ts`: the scenarios. Copy one to add a new one.
- `src/data/squares.json`: the 40 squares, with the question for each spin.
- `src/data/works.json` and `public/kids`: the kids' work.
- `tools/make-knowledge.mjs`: run after changing data, so the guide knows it too.

## Rules that don't move

- A number without a checked source is listed under "Numbers we're still looking for". Never fill it with an estimate.
- No young person is named or shown without their own yes for this site. Names on the letters are covered in the image itself.
- The surprises in the game are for the kids to find. Don't put them on the site or in the guide.
- The season is untested. Say what it's designed to do, not what it has done.
