import { QuestionType } from '../types';

export function generateQuestions(count: number): QuestionType[] {
    const questions: QuestionType[] = [];
    for (let i = 0; i < count; i++) {
        const a = Math.floor(Math.random() * 11) + 2; // 2..12
        const b = Math.floor(Math.random() * 11) + 2;
        questions.push({ a, b, answer: a * b });
    }
    return questions;
}
