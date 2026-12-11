export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

export interface PasswordStrengthResult {
  score: PasswordStrength;
  label: 'Too weak' | 'Weak' | 'Fair' | 'Strong' | 'Excellent';
  checks: Array<{ label: string; passed: boolean }>;
}

const LABELS: PasswordStrengthResult['label'][] = ['Too weak', 'Weak', 'Fair', 'Strong', 'Excellent'];
const SCORES: readonly PasswordStrength[] = [0, 1, 2, 3, 4];

export function evaluatePassword(password: string): PasswordStrengthResult {
  const checks = [
    { label: 'At least 8 characters', passed: password.length >= 8 },
    { label: 'Upper & lower case', passed: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    { label: 'A number', passed: /\d/.test(password) },
    { label: 'A symbol', passed: /[^A-Za-z0-9]/.test(password) },
  ];
  const passed = checks.filter((check) => check.passed).length;
  const bonus = password.length >= 14 && passed >= 3 ? 1 : 0;
  const raw = password.length === 0 ? 0 : Math.min(4, Math.max(0, passed - 1 + bonus));
  const score = SCORES[raw] ?? 0;
  return { score, label: LABELS[score] ?? 'Too weak', checks };
}
