
/**
 * Timer Manager for Quiz Game
 */

class TimerManager {
    constructor() {
        this.timer = null;
        this.timeLeft = 0;
        this.duration = 30;
        this.isRunning = false;
        this.onTick = null;
        this.onTimeout = null;
        this.warningThreshold = 10;
        this.dangerThreshold = 5;
    }

    /**
     * Start timer
     * @param {number} duration - Duration in seconds
     * @param {Function} onTick - Callback for each tick
     * @param {Function} onTimeout - Callback when timer expires
     */
    start(duration, onTick, onTimeout) {
        this.stop();
        
        this.duration = duration;
        this.timeLeft = duration;
        this.onTick = onTick;
        this.onTimeout = onTimeout;
        this.isRunning = true;

        this.tick();
    }

    /**
     * Stop timer
     */
    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        this.isRunning = false;
    }

    /**
     * Pause timer
     */
    pause() {
        this.isRunning = false;
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    /**
     * Resume timer
     */
    resume() {
        if (!this.isRunning && this.timeLeft > 0) {
            this.isRunning = true;
            this.tick();
        }
    }

    /**
     * Reset timer
     */
    reset() {
        this.stop();
        this.timeLeft = this.duration;
    }

    /**
     * Timer tick function
     */
    tick() {
        if (!this.isRunning) return;

        if (this.onTick) {
            this.onTick(this.timeLeft, this.getTimerState());
        }

        if (this.timeLeft <= 0) {
            this.stop();
            if (this.onTimeout) {
                this.onTimeout();
            }
            return;
        }

        this.timeLeft--;
        this.timer = setTimeout(() => this.tick(), 1000);
    }

    /**
     * Get timer state
     * @returns {string} Timer state
     */
    getTimerState() {
        if (this.timeLeft <= this.dangerThreshold) {
            return 'danger';
        } else if (this.timeLeft <= this.warningThreshold) {
            return 'warning';
        }
        return 'normal';
    }

    /**
     * Get time left
     * @returns {number} Time left in seconds
     */
    getTimeLeft() {
        return this.timeLeft;
    }

    /**
     * Get formatted time
     * @returns {string} Formatted time string
     */
    getFormattedTime() {
        return formatDuration(this.timeLeft);
    }

    /**
     * Check if timer is running
     * @returns {boolean} Whether timer is running
     */
    isTimerRunning() {
        return this.isRunning;
    }

    /**
     * Set warning threshold
     * @param {number} threshold - Warning threshold in seconds
     */
    setWarningThreshold(threshold) {
        this.warningThreshold = threshold;
    }

    /**
     * Set danger threshold
     * @param {number} threshold - Danger threshold in seconds
     */
    setDangerThreshold(threshold) {
        this.dangerThreshold = threshold;
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TimerManager;
}