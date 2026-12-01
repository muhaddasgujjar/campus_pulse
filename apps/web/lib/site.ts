/**
 * Website copy that is about the product, not about the university (no LGU facts here:
 * fees, phones and dates always come from the API, rule 1).
 */

/** Golden-set results shown on the home page. Update after each `make eval` that is reported. */
export const measured = {
  date: "2026-12-01",
  items: 77,
  correct: 92,
  fallback: 100,
  invented: 0,
} as const;

/** Hero headline: "Your <word> questions, answered with proof." */
export const heroWords = ["admissions", "fee", "deadline", "office", "policy"] as const;

/** Fallback suggestions when /api/config is unreachable (the API's starter questions win). */
export const defaultQuestions = [
  "What are the fees for BSCS?",
  "Who can apply for Computer Science programs?",
  "When is the last date to apply?",
] as const;

export type DeckCard = {
  tag: string;
  label: string;
  question: string;
  how: string;
  honest?: boolean;
};

/** Question deck: the question and where its answer comes from (never the answer itself). */
export const deckCards: DeckCard[] = [
  {
    tag: "Admissions",
    label: "Eligibility",
    question: "Who can apply for Computer Science programs?",
    how: "Answered from the Admission Policy, with the office that verified it and the date.",
  },
  {
    tag: "Fees",
    label: "Fees",
    question: "What are the fees for BSCS?",
    how: "Read straight from the fee table, always with the fiscal year. Never estimated.",
  },
  {
    tag: "Deadlines",
    label: "Deadlines",
    question: "When is the last date to apply?",
    how: "From the key-dates table, compared with today. A passed date is clearly marked as passed.",
  },
  {
    tag: "Contacts",
    label: "Offices",
    question: "How do I contact the Exam Office?",
    how: "Phone numbers, hours and location from the office table. Tap a number to call.",
  },
  {
    tag: "Policies",
    label: "Policies",
    question: "I did not study maths. Can I still do a BS?",
    how: "Answered from approved policy documents, with the document named as the source.",
  },
  {
    tag: "Honest",
    label: "Private records",
    question: "What is my CGPA?",
    how: "It can't see private records. It says so and points you to the office that can help.",
    honest: true,
  },
];

export const faqItems = [
  {
    q: "Are the answers official?",
    a: "They come only from data approved by university offices, and each answer shows which office verified it and when. For important decisions, confirm with that office.",
  },
  {
    q: "What happens when it doesn't know?",
    a: "It says so plainly and gives you the right office's phone and email. Your question also goes to staff, so the next student gets an answer.",
  },
  {
    q: "Can it see my results or fee status?",
    a: "No. It has no access to private records such as results, attendance or fee status.",
  },
  {
    q: "Is my voice recorded?",
    a: "Audio is never stored. Your browser's speech recognition may send audio to its own speech service.",
  },
  {
    q: "Can I ask in Urdu?",
    a: "Yes, in Urdu script or Roman Urdu. Spoken Urdu depends on the voices your device has.",
  },
  {
    q: "Do I need an account?",
    a: "No. You can chat as a guest, or save a profile to see deadlines for your program.",
  },
] as const;
