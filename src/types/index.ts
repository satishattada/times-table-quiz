export type Mood = 'happy' | 'sad' | 'angry' | 'wrong';

export interface QuestionType {
    a: number;
    b: number;
    answer: number;
}

export interface AnswerResult {
    question: string;
    correctAnswer: number;
    userAnswer: number | null;
    correct: boolean;
    timeTaken: number; // seconds
    mood: Mood;
}

export interface QuizAttempt {
    date: string; // ISO timestamp
    score: number;
    total: number;
    answers: AnswerResult[];
}
