import data from "./data/works.json";

export type Work = { id: string; title: string; text: string; square: number; w: number; h: number };
// Empty in the public repository until each student's yes is confirmed.
export const works = data as Work[];
