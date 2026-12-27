import data from "./data/works.json";

export type Work = { id: string; title: string; text: string; square: number; w: number; h: number };
// Christian confirmed on December 27, 2026 that all the kids agreed. Names stay covered.
export const works = data as Work[];
