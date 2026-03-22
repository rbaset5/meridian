export const ASK_QUESTIONS = [
  "What fears are holding me back?",
  "How do I demonstrate love and care?",
  "What ignites my passion and creativity?",
  "What lessons have recent experiences taught me?",
  "What book would help with what I'm working through right now?",
  "What pattern am I most blind to?",
  "What would my council say I'm avoiding?",
  "Where is my language still vague?",
  "What carry-forward have I been ignoring longest?",
  "What's changed most since my first entry?",
];

let askIndex = 0;

export function getNextAskQuestion(): string {
  const question = ASK_QUESTIONS[askIndex % ASK_QUESTIONS.length];
  askIndex++;
  return question;
}

export function resetAskIndex(): void {
  askIndex = 0;
}
