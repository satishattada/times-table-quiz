import { AnswerResult, QuestionType, QuizAttempt } from '../types';
import { generateQuestions } from '../services/questionGenerator';
import { getAttempts, saveAttempt } from '../services/resultStorage';
import { getCurrentUser, login, logout, register } from '../services/auth';
import { formatQuestion, speakQuestion, stopSpeaking } from './Question';
import { Timer } from './Timer';
import { EmojiFeedback, getMood } from './EmojiFeedback';
import { Results } from './Results';

const TOTAL_QUESTIONS = 10;
const TIME_LIMIT_SECONDS = 10;
const FEEDBACK_DELAY_MS = 1200;
const READ_DELAY_MS = 1000;

function byId<T extends HTMLElement>(id: string): T {
    return document.getElementById(id) as T;
}

export class Quiz {
    private questions: QuestionType[] = [];
    private index = 0;
    private answers: AnswerResult[] = [];
    private timer: Timer;
    private emoji: EmojiFeedback;
    private results: Results;
    private locked = false;
    private readyTimeoutId: number | null = null;
    private user: string | null = null;

    private loginScreen = byId('login-screen');
    private userBar = byId('user-bar');
    private userNameEl = byId('user-name');
    private usernameInput = byId<HTMLInputElement>('username');
    private passwordInput = byId<HTMLInputElement>('password');
    private loginError = byId('login-error');
    private startScreen = byId('start-screen');
    private quizScreen = byId('quiz-screen');
    private resultsScreen = byId('results-screen');
    private questionEl = byId('question');
    private progressEl = byId('progress');
    private timerEl = byId('timer');
    private answerInput = byId<HTMLInputElement>('answer');
    private messageEl = byId('answer-message');

    constructor() {
        this.emoji = new EmojiFeedback(byId('emoji-feedback'));
        this.results = new Results(byId('results'));
        this.timer = new Timer(
            TIME_LIMIT_SECONDS,
            (left) => (this.timerEl.textContent = `Time left: ${left}s`),
            () => this.finishQuestion(null)
        );

        byId('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.authenticate(login);
        });
        byId('register-btn').addEventListener('click', () => this.authenticate(register));
        byId('logout-btn').addEventListener('click', () => {
            this.timer.stop();
            this.clearReadyDelay();
            stopSpeaking();
            logout();
            this.showLogin();
        });

        const existing = getCurrentUser();
        if (existing) this.showStart(existing);
        else this.showLogin();

        byId('start-btn').addEventListener('click', () => this.start());
        byId('restart-btn').addEventListener('click', () => this.start());
        byId('answer-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const value = this.answerInput.value.trim();
            if (value === '') return;
            this.finishQuestion(Number(value));
        });
    }

    private async authenticate(action: (u: string, p: string) => Promise<string>): Promise<void> {
        this.loginError.textContent = '';
        try {
            const name = await action(this.usernameInput.value, this.passwordInput.value);
            this.passwordInput.value = '';
            this.showStart(name);
        } catch (err) {
            this.loginError.textContent = err instanceof Error ? err.message : 'Something went wrong.';
        }
    }

    private hideAllScreens(): void {
        this.loginScreen.hidden = true;
        this.startScreen.hidden = true;
        this.quizScreen.hidden = true;
        this.resultsScreen.hidden = true;
    }

    private showLogin(): void {
        this.user = null;
        this.hideAllScreens();
        this.userBar.hidden = true;
        this.usernameInput.value = '';
        this.passwordInput.value = '';
        this.loginError.textContent = '';
        this.loginScreen.hidden = false;
    }

    private showStart(name: string): void {
        this.user = name;
        this.hideAllScreens();
        this.userNameEl.textContent = name;
        this.userBar.hidden = false;
        this.startScreen.hidden = false;
    }

    private start(): void {
        this.questions = generateQuestions(TOTAL_QUESTIONS);
        this.index = 0;
        this.answers = [];
        this.startScreen.hidden = true;
        this.resultsScreen.hidden = true;
        this.quizScreen.hidden = false;
        this.showQuestion();
    }

    private showQuestion(): void {
        const q = this.questions[this.index];
        this.locked = false;
        this.emoji.clear();
        this.messageEl.textContent = '';
        this.answerInput.value = '';
        this.answerInput.disabled = true;
        this.questionEl.textContent = formatQuestion(q);
        this.progressEl.textContent = `Question ${this.index + 1} of ${this.questions.length}`;
        this.timerEl.textContent = 'Get ready...';
        speakQuestion(q);
        this.clearReadyDelay();
        this.readyTimeoutId = window.setTimeout(() => {
            this.readyTimeoutId = null;
            this.answerInput.disabled = false;
            this.answerInput.focus();
            this.timer.start();
        }, READ_DELAY_MS);
    }

    private clearReadyDelay(): void {
        if (this.readyTimeoutId !== null) {
            clearTimeout(this.readyTimeoutId);
            this.readyTimeoutId = null;
        }
    }

    private finishQuestion(userAnswer: number | null): void {
        if (this.locked) return;
        this.locked = true;
        this.timer.stop();
        this.answerInput.disabled = true;

        const q = this.questions[this.index];
        // A timeout always counts as the full limit.
        const timeTaken =
            userAnswer === null ? TIME_LIMIT_SECONDS : Math.min(this.timer.getElapsed(), TIME_LIMIT_SECONDS);
        const correct = userAnswer === q.answer;
        const mood = getMood(timeTaken, userAnswer !== null, correct);

        this.answers.push({
            question: formatQuestion(q),
            correctAnswer: q.answer,
            userAnswer,
            correct,
            timeTaken,
            mood,
        });
        this.emoji.show(mood);
        this.messageEl.className = correct ? 'ok' : 'bad';
        this.messageEl.textContent = correct
            ? 'Correct!'
            : `${userAnswer === null ? "Time's up!" : 'Wrong!'} ${q.a} X ${q.b} = ${q.answer}`;

        window.setTimeout(() => {
            if (!this.user) return;
            this.index++;
            if (this.index < this.questions.length) {
                this.showQuestion();
            } else {
                this.finishQuiz();
            }
        }, FEEDBACK_DELAY_MS);
    }

    private finishQuiz(): void {
        const attempt: QuizAttempt = {
            date: new Date().toISOString(),
            score: this.answers.filter((a) => a.correct).length,
            total: this.answers.length,
            answers: this.answers,
        };
        if (!this.user) return;
        saveAttempt(this.user, attempt);
        this.results.render(attempt, getAttempts(this.user));
        this.quizScreen.hidden = true;
        this.resultsScreen.hidden = false;
    }
}
