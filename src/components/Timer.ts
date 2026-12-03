export class Timer {
    private intervalId: number | null = null;
    private startTime = 0;

    constructor(
        private durationSeconds: number,
        private onTick: (secondsLeft: number) => void,
        private onTimeout: () => void
    ) {}

    start(): void {
        this.stop();
        this.startTime = performance.now();
        this.onTick(this.durationSeconds);
        this.intervalId = window.setInterval(() => {
            const elapsed = this.getElapsed();
            if (elapsed >= this.durationSeconds) {
                this.stop();
                this.onTick(0);
                this.onTimeout();
            } else {
                this.onTick(Math.ceil(this.durationSeconds - elapsed));
            }
        }, 100);
    }

    stop(): void {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    getElapsed(): number {
        return (performance.now() - this.startTime) / 1000;
    }
}
