const CRISIS_PATTERNS = [
  /\b(i want to die|want to die|wanna die|wish i was dead|wish i were dead)\b/i,
  /\b(kill myself|killing myself|end my life|take my own life|end it all)\b/i,
  /\b(suicide|suicidal)\b/i,
  /\b(self[- ]?harm|hurt myself|hurting myself|cut myself|cutting myself)\b/i,
  /\b(no reason to live|better off dead|can'?t go on living|don'?t want to live)\b/i,
];

export const CRISIS_REPLY =
  "I'm really sorry you're carrying so much right now, and I'm glad you told me. You don't have to go through this alone — please reach out to someone who can genuinely help right now.\n\n" +
  "• Tele-MANAS (India, 24/7 free & confidential): call 14416\n" +
  "• Emergency services: call 112\n\n" +
  "If you can, please also text or call a close friend, family member, or hostel warden so someone is with you.";

export function checkCrisis(text) {
  if (typeof text !== "string") return false;
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}
