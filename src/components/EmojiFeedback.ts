import { Mood } from '../types';

const EMOJIS: Record<Mood, string> = {
    happy: '😊',
    sad: '😞',
    angry: '😡',
    wrong: '❌',
};

// Wrong answers always get X; correct ones: < 5s happy, 5s up to 10s sad; timeout angry.
export function getMood(secondsTaken: number, answered: boolean, correct: boolean): Mood {
    if (!answered) return 'angry';
    if (!correct) return 'wrong';
    if (secondsTaken < 5) return 'happy';
    if (secondsTaken < 10) return 'sad';
    return 'angry';
}

export function getEmoji(mood: Mood): string {
    return EMOJIS[mood];
}

export class EmojiFeedback {
    constructor(private element: HTMLElement) {}

    show(mood: Mood): void {
        this.element.textContent = EMOJIS[mood];
    }

    clear(): void {
        this.element.textContent = '';
    }
}
