export function normalizeAnswer(text: string): string {
  return text
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
}

export function answersMatch(userAnswer: string, correct: string): boolean {
  return normalizeAnswer(userAnswer) === normalizeAnswer(correct)
}
