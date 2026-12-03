import { QuestionType } from '../types';

export function formatQuestion(q: QuestionType): string {
    return `${q.a} X ${q.b} = _____`;
}

export function speakQuestion(q: QuestionType): void {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(`${q.a} times ${q.b}`));
}

export function stopSpeaking(): void {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
