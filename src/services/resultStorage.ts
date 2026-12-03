import { QuizAttempt } from '../types';

const keyFor = (username: string) => `timesTableQuiz.attempts.${username}`;

export function getAttempts(username: string): QuizAttempt[] {
    try {
        const raw = localStorage.getItem(keyFor(username));
        return raw ? (JSON.parse(raw) as QuizAttempt[]) : [];
    } catch {
        return [];
    }
}

export function saveAttempt(username: string, attempt: QuizAttempt): void {
    const attempts = getAttempts(username);
    attempts.push(attempt);
    localStorage.setItem(keyFor(username), JSON.stringify(attempts));
}

export function clearAttempts(username: string): void {
    localStorage.removeItem(keyFor(username));
}
