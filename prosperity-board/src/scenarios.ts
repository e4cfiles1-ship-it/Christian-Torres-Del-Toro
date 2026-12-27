import N from "./data/numbers.json";

export type NumberId = keyof typeof N;
export type Values = Record<string, number>;
export interface Control { id: string; label: string; min: number; max: number; step: number; start: number; format: (v: number) => string }
export interface Line { who: string; what: string; amount: number }
export interface Scenario {
  id: string;
  tab: string;
  square: number;
  title: string;
  story: string;
  payer: string;
  controls: Control[];
  /** The cost that lands on one person. */
  total: (v: Values) => number;
  unit: string;
  lines: (v: Values) => Line[];
  finding: (v: Values) => string;
  decided: string;
  limits: string;
  sources: NumberId[];
  /** Numbers nobody has verified yet. They show as open questions, never as guesses. */
  missing: string[];
}

export const PLAYERS = 40;
export const NUMBERS = N;

export const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: n % 1 && n < 10000 ? 2 : 0, maximumFractionDigits: n < 10000 ? 2 : 0 });
const whole = (n: number) => Math.round(n).toLocaleString("en-US");
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

const HOURS_MONTH = (40 * 52) / 12;
const FOSTER_DAY = (N.fosterTeen.value * 12) / 365;
const rentGap = (v: Values) => Math.max(0, v.rent - v.wage * HOURS_MONTH * 0.3);

export const SCENARIOS: Scenario[] = [
  {
    id: "rent",
    tab: "The rent",
    square: 32,
    title: "Eighteen, full time, first apartment",
    story: "A kid ages out and gets a full-time job in Miami. Rent counts as affordable when it takes no more than 30% of the pay before taxes. The rest of the rent is the gap.",
    payer: "The 18-year-old",
    controls: [
      { id: "wage", label: "Pay per hour", min: 7.25, max: 45.25, step: 0.25, start: N.minWageFL.value, format: money },
      { id: "rent", label: "Rent per month", min: 1000, max: 3000, step: 1, start: N.rentStudio.value, format: money },
    ],
    total: rentGap,
    unit: "short every month",
    lines: (v) => [
      { who: "Pay for a month", what: "40 hours a week, before taxes", amount: v.wage * HOURS_MONTH },
      { who: "What 30% covers", what: "The affordable part of the rent", amount: v.wage * HOURS_MONTH * 0.3 },
      { who: "The rent", what: v.rent === N.rentStudio.value ? "A studio in Miami-Dade, HUD" : "The rent you set", amount: v.rent },
    ],
    finding: (v) => `It takes ${whole(v.rent / v.wage)} hours of work to pay the rent. A full-time month is about 173 hours.`,
    decided: "Voters set Florida’s minimum wage in 2020. Landlords set the rent. HUD measures it.",
    limits: "Taxes, food, transport and roommates are not counted.",
    sources: ["minWageFL", "minWageUS", "rentStudio", "rentOneBed"],
    missing: ["How many Florida kids aged out last year", "How many were without a home by 21"],
  },
  {
    id: "custody",
    tab: "The bill home",
    square: 10,
    title: "A child is held. The family gets a bill.",
    story: "In Florida a parent can be billed up to $5 for every day a child is in secure detention or a residential program.",
    payer: "The family",
    controls: [{ id: "days", label: "Time in custody", min: 1, max: 365, step: 1, start: 90, format: days }],
    total: (v) => v.days * N.djjFee.value,
    unit: "billed to the family, at most",
    lines: (v) => [
      { who: "The bill", what: `Up to $5 a day for ${days(v.days)}`, amount: v.days * N.djjFee.value },
      { who: "In work", what: `${whole((v.days * N.djjFee.value) / N.minWageFL.value)} hours at Florida minimum wage`, amount: v.days * N.djjFee.value },
    ],
    finding: (v) => `${days(v.days)} of the child’s life. ${whole((v.days * N.djjFee.value) / N.minWageFL.value)} hours of the parent’s.`,
    decided: "The Legislature wrote the fee. A judge can lower or waive it.",
    limits: "This is the most a family can be billed, not what every family pays.",
    sources: ["djjFee", "minWageFL"],
    missing: ["What the state spends per day to hold one child", "What a phone call home costs"],
  },
  {
    id: "beds",
    tab: "Two beds",
    square: 4,
    title: "Two beds the public pays for",
    story: "One is a bed in a foster home for a teenager. The other is a bed in a Florida prison. Move the days and look at the distance between them.",
    payer: "The public, for one prison bed",
    controls: [{ id: "days", label: "Length of stay", min: 1, max: 365, step: 1, start: 365, format: days }],
    total: (v) => v.days * N.prisonDay.value,
    unit: "for one prison bed",
    lines: (v) => [
      { who: "The foster home", what: `${money(FOSTER_DAY)} a day, paid to the caregiver`, amount: v.days * FOSTER_DAY },
      { who: "The prison", what: `${money(N.prisonDay.value)} a day`, amount: v.days * N.prisonDay.value },
    ],
    finding: () => `One day in the prison bed equals ${(N.prisonDay.value / FOSTER_DAY).toFixed(1)} days of the foster payment.`,
    decided: "The Legislature sets the foster payment in statute and funds the prisons every year.",
    limits: "These are not the same service. The foster payment is room and board only, not caseworkers or care. Being in foster care does not mean a kid goes to prison.",
    sources: ["fosterTeen", "prisonDay"],
    missing: ["The full public cost of a year in foster care", "What the state spends per year on one student"],
  },
  {
    id: "wages",
    tab: "The short check",
    square: 31,
    title: "The check comes up short",
    story: "A boss leaves hours off the check every week. The kid did the work and carries the loss.",
    payer: "The worker",
    controls: [
      { id: "hours", label: "Hours missing each week", min: 1, max: 20, step: 1, start: 5, format: (v) => `${v} ${v === 1 ? "hour" : "hours"}` },
      { id: "weeks", label: "How long", min: 1, max: 50, step: 1, start: 12, format: (v) => `${v} ${v === 1 ? "week" : "weeks"}` },
    ],
    total: (v) => v.hours * v.weeks * N.minWageFL.value,
    unit: "worked and never paid",
    lines: (v) => {
      const lost = v.hours * v.weeks * N.minWageFL.value;
      return [
        { who: "The worker", what: `${v.hours * v.weeks} hours at $15`, amount: lost },
        { who: "The employer, if it’s proven", what: "Miami-Dade orders three times the wages", amount: lost * N.wageTheft.value },
      ];
    },
    finding: (v) => {
      const lost = v.hours * v.weeks * N.minWageFL.value;
      return lost > 60 ? "The claim has to be more than $60 and no more than $15,000, for work done in the last 12 months." : "At $60 or less, the county won’t take the claim. The worker eats it.";
    },
    decided: "The employer decided. A county hearing examiner can decide again.",
    limits: "A finding is not automatic. The worker has to file and prove it.",
    sources: ["minWageFL", "wageTheft"],
    missing: ["How much Florida workers lose to unpaid wages in a year"],
  },
  {
    id: "camera",
    tab: "The camera",
    square: 38,
    title: "One kid, one camera to keep",
    story: "A kid learns on a loaner, books real shoots and builds a camera fund. When the fund reaches $250, the kid gets a camera to keep, and the loaner goes to the next kid.",
    payer: "The kid",
    controls: [{ id: "kids", label: "Kids in the class", min: 1, max: 15, step: 1, start: 1, format: (v) => `${v} ${v === 1 ? "kid" : "kids"}` }],
    total: (v) => v.kids * N.cameraFund.value,
    unit: "to earn, booking by booking",
    lines: (v) => [{ who: v.kids === 1 ? "The camera fund" : "The camera funds", what: `$250 for each kid`, amount: v.kids * N.cameraFund.value }],
    finding: (v) => `Split across the whole board, that’s ${money((v.kids * N.cameraFund.value) / PLAYERS)} a person.`,
    decided: "Each kid picks a path: hold the loaner until the program ends, or book gigs and own one.",
    limits: "The fund is what the kid earns. The rest of the camera’s price comes from Christian or a sponsor.",
    sources: ["cameraFund"],
    missing: [],
  },
];
