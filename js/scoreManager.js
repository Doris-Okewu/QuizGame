
/**
 * Score Manager for Quiz Game
 */

class ScoreManager {
    constructor() {
        this.currentScore = 0;
        this.correctAnswers = 0;
        this.incorrectAnswers = 0;
        this.totalQuestions = 0;
        this.difficulty = 'medium';
        this.startTime = null;
        this.endTime = null;
    }

    /**
     * Initialize score manager
     * @param {number} totalQuestions - Total number of questions
     * @param {string} difficulty - Difficulty level
     */
    init(totalQuestions, difficulty = 'medium') {
        this.currentScore = 0;
        this.correctAnswers = 0;
        this.incorrectAnswers = 0;
        this.totalQuestions = totalQuestions;
        this.difficulty = difficulty;
        this.startTime = Date.now();
        this.endTime = null;
    }

    /**
     * Add correct answer
     * @param {number} timeBonus - Time bonus points
     */
    addCorrectAnswer(timeBonus = 0) {
        this.correctAnswers++;
        const basePoints = this.getBasePoints();
        const difficultyMultiplier = this.getDifficultyMultiplier();
        const points = Math.round((basePoints + timeBonus) * difficultyMultiplier);
        this.currentScore += points;
    }

    /**
     * Add incorrect answer
     */
    addIncorrectAnswer() {
        this.incorrectAnswers++;
        // No points for incorrect answers
    }

    /**
     * Get base points for correct answer
     * @returns {number} Base points
     */
    getBasePoints() {
        return 10;
    }

    /**
     * Get difficulty multiplier
     * @returns {number} Difficulty multiplier
     */
    getDifficultyMultiplier() {
        const multipliers = {
            easy: 0.8,
            medium: 1.0,
            hard: 1.2
        };
        return multipliers[this.difficulty] || 1.0;
    }

    /**
     * Calculate time bonus
     * @param {number} timeLeft - Time left in seconds
     * @param {number} totalTime - Total time for question
     * @returns {number} Time bonus points
     */
    calculateTimeBonus(timeLeft, totalTime) {
        const timeRatio = timeLeft / totalTime;
        return Math.round(timeRatio * 5); // Max 5 bonus points
    }

    /**
     * Get current score
     * @returns {number} Current score
     */
    getCurrentScore() {
        return this.currentScore;
    }

    /**
     * Get final score
     * @returns {number} Final score
     */
    getFinalScore() {
        return this.currentScore;
    }

    /**
     * Get accuracy percentage
     * @returns {number} Accuracy percentage
     */
    getAccuracy() {
        return calculateAccuracy(this.correctAnswers, this.totalQuestions);
    }

    /**
     * Get quiz statistics
     * @returns {Object} Quiz statistics
     */
    getStatistics() {
        this.endTime = Date.now();
        const totalTime = this.endTime - this.startTime;
        
        return {
            score: this.getFinalScore(),
            correctAnswers: this.correctAnswers,
            incorrectAnswers: this.incorrectAnswers,
            totalQuestions: this.totalQuestions,
            accuracy: this.getAccuracy(),
            difficulty: this.difficulty,
            totalTime: totalTime,
            averageTimePerQuestion: totalTime / this.totalQuestions,
            timestamp: this.endTime
        };
    }

    /**
     * Reset score
     */
    reset() {
        this.currentScore = 0;
        this.correctAnswers = 0;
        this.incorrectAnswers = 0;
        this.totalQuestions = 0;
        this.startTime = null;
        this.endTime = null;
    }

    /**
     * Get score breakdown
     * @returns {Object} Score breakdown
     */
    getScoreBreakdown() {
        const basePoints = this.correctAnswers * this.getBasePoints();
        const difficultyBonus = basePoints * (this.getDifficultyMultiplier() - 1);
        
        return {
            basePoints: basePoints,
            difficultyBonus: Math.round(difficultyBonus),
            totalScore: this.currentScore,
            correctAnswers: this.correctAnswers,
            totalQuestions: this.totalQuestions
        };
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ScoreManager;
}