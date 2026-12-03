import { QuizAttempt } from '../types';
import { getEmoji } from './EmojiFeedback';

export class Results {
    constructor(private container: HTMLElement) {}

    render(attempt: QuizAttempt, history: QuizAttempt[]): void {
        const rows = attempt.answers
            .map(
                (a, i) => `<tr class="${a.correct ? 'ok' : 'bad'}">
                    <td>${i + 1}</td>
                    <td>${a.question.replace('_____', String(a.correctAnswer))}</td>
                    <td>${a.userAnswer === null ? '-' : a.userAnswer}</td>
                    <td>${a.timeTaken.toFixed(1)}s</td>
                    <td class="emoji-cell">${getEmoji(a.mood)}</td>
                </tr>`
            )
            .join('');

        const past = history
            .map((h, i) => ({ h, i }))
            .reverse()
            .map(
                ({ h, i }) =>
                    `<li><button type="button" class="history-item${h.date === attempt.date ? ' active' : ''}" data-index="${i}">${new Date(h.date).toLocaleString()} &mdash; ${h.score}/${h.total}</button></li>`
            )
            .join('');

        this.container.innerHTML = `
            <p class="score">Score: ${attempt.score} / ${attempt.total}</p>
            <p class="attempt-date">${new Date(attempt.date).toLocaleString()}</p>
            <table>
                <thead><tr><th>#</th><th>Question</th><th>Your answer</th><th>Time</th><th></th></tr></thead>
                <tbody>${rows}</tbody>
            </table>
            <h3>Previous attempts (click to view)</h3>
            <ul class="history">${past}</ul>`;

        this.container.querySelectorAll<HTMLButtonElement>('.history-item').forEach((btn) => {
            btn.addEventListener('click', () => this.render(history[Number(btn.dataset.index)], history));
        });
    }
}
