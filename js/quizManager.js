
/**
 * Quiz Manager for Quiz Game
 */

class QuizManager {
    constructor() {
        this.questionBank = new QuestionBank();
        this.scoreManager = new ScoreManager();
        this.timerManager = new TimerManager();
        this.storageManager = new StorageManager();
        
        this.currentQuiz = null;
        this.currentQuestionIndex = 0;
        this.selectedAnswer = null;
        this.isQuizActive = false;
        this.isPaused = false;
        
        this.onQuestionChange = null;
        this.onQuizComplete = null;
        this.onAnswerSubmit = null;
    }

    /**
     * Start a new quiz
     * @param {number} categoryId - Category ID
     * @param {string} difficulty - Difficulty level
     * @param {number} questionCount - Number of questions
     * @param {boolean} timerEnabled - Whether timer is enabled
     * @param {number} timerDuration - Timer duration in seconds
     */
    async startQuiz(categoryId, difficulty, questionCount, timerEnabled = true, timerDuration = 30) {
        try {
            this.showLoading(true);
            
            // Fetch questions
            const questions = await this.questionBank.fetchQuestions(categoryId, difficulty, questionCount);
            
            if (!questions || questions.length === 0) {
                throw new Error('No questions available');
            }

            // Initialize quiz
            this.currentQuiz = {
                categoryId: categoryId,
                categoryName: this.questionBank.getCategoryName(categoryId),
                difficulty: difficulty,
                questionCount: questionCount,
                timerEnabled: timerEnabled,
                timerDuration: timerDuration,
                startTime: Date.now()
            };

            this.questionBank.setCurrentQuestions(questions);
            this.scoreManager.init(questionCount, difficulty);
            this.currentQuestionIndex = 0;
            this.selectedAnswer = null;
            this.isQuizActive = true;
            this.isPaused = false;

            // Start timer if enabled
            if (timerEnabled) {
                this.startTimer();
            }

            this.showLoading(false);
            this.displayCurrentQuestion();

        } catch (error) {
            console.error('Error starting quiz:', error);
            this.showLoading(false);
            this.showError('Failed to load questions. Please try again.');
        }
    }

    /**
     * Display current question
     */
    displayCurrentQuestion() {
        const question = this.questionBank.getQuestion(this.currentQuestionIndex);
        if (!question) return;

        if (this.onQuestionChange) {
            this.onQuestionChange(question, this.currentQuestionIndex + 1, this.questionBank.getTotalQuestions());
        }
    }

    /**
     * Select answer
     * @param {number} answerIndex - Selected answer index
     */
    selectAnswer(answerIndex) {
        if (!this.isQuizActive || this.isPaused) return;
        
        this.selectedAnswer = answerIndex;
    }

    /**
     * Submit answer
     */
    submitAnswer() {
        if (!this.isQuizActive || this.isPaused || this.selectedAnswer === null) return;

        const question = this.questionBank.getQuestion(this.currentQuestionIndex);
        if (!question) return;

        const isCorrect = this.selectedAnswer === question.correctAnswer;
        const timeBonus = this.timerManager.isTimerRunning() ? 
            this.scoreManager.calculateTimeBonus(this.timerManager.getTimeLeft(), this.currentQuiz.timerDuration) : 0;

        // Update score
        if (isCorrect) {
            this.scoreManager.addCorrectAnswer(timeBonus);
        } else {
            this.scoreManager.addIncorrectAnswer();
        }

        // Stop timer for current question
        this.timerManager.stop();

        // Notify answer submission
        if (this.onAnswerSubmit) {
            this.onAnswerSubmit({
                question: question,
                selectedAnswer: this.selectedAnswer,
                isCorrect: isCorrect,
                correctAnswer: question.correctAnswer,
                timeBonus: timeBonus,
                currentScore: this.scoreManager.getCurrentScore()
            });
        }

        // Move to next question or complete quiz
        setTimeout(() => {
            this.nextQuestion();
        }, 2000);
    }

    /**
     * Move to next question
     */
    nextQuestion() {
        this.currentQuestionIndex++;
        this.selectedAnswer = null;

        if (this.currentQuestionIndex >= this.questionBank.getTotalQuestions()) {
            this.completeQuiz();
        } else {
            this.displayCurrentQuestion();
            if (this.currentQuiz.timerEnabled) {
                this.startTimer();
            }
        }
    }

    /**
     * Start timer for current question
     */
    startTimer() {
        if (!this.currentQuiz.timerEnabled) return;

        this.timerManager.start(
            this.currentQuiz.timerDuration,
            (timeLeft, state) => {
                // Timer tick callback
                this.updateTimerDisplay(timeLeft, state);
            },
            () => {
                // Timer timeout callback
                this.handleTimeOut();
            }
        );
    }

    /**
     * Update timer display
     * @param {number} timeLeft - Time left in seconds
     * @param {string} state - Timer state
     */
    updateTimerDisplay(timeLeft, state) {
        const timerElement = getElement('timer');
        if (timerElement) {
            timerElement.textContent = timeLeft;
        }

        const timerContainer = getElement('timer-container');
        if (timerContainer) {
            timerContainer.className = `timer-container ${state}`;
        }

        // Play warning sounds
        if (state === 'warning' && timeLeft % 5 === 0) {
            // Play timer warning sound every 5 seconds in warning state
        } else if (state === 'danger' && timeLeft % 2 === 0) {
            // Play timer warning sound every 2 seconds in danger state
        }
    }

    /**
     * Handle timer timeout
     */
    handleTimeOut() {
        if (this.selectedAnswer === null) {
            this.selectedAnswer = -1; // No answer selected
        }
        this.submitAnswer();
    }

    /**
     * Pause quiz
     */
    pauseQuiz() {
        if (!this.isQuizActive) return;

        this.isPaused = true;
        this.timerManager.pause();
    }

    /**
     * Resume quiz
     */
    resumeQuiz() {
        if (!this.isQuizActive || !this.isPaused) return;

        this.isPaused = false;
        this.timerManager.resume();
    }

    /**
     * Complete quiz
     */
    completeQuiz() {
        this.isQuizActive = false;
        this.timerManager.stop();

        const statistics = this.scoreManager.getStatistics();
        const quizResult = {
            ...statistics,
            categoryId: this.currentQuiz.categoryId,
            categoryName: this.currentQuiz.categoryName,
            difficulty: this.currentQuiz.difficulty,
            questionCount: this.currentQuiz.questionCount
        };

        // Save result
        this.storageManager.saveQuizResult(quizResult);

        // Notify quiz completion
        if (this.onQuizComplete) {
            this.onQuizComplete(quizResult);
        }
    }

    /**
     * Get current quiz state
     * @returns {Object} Current quiz state
     */
    getQuizState() {
        return {
            isActive: this.isQuizActive,
            isPaused: this.isPaused,
            currentQuestion: this.currentQuestionIndex + 1,
            totalQuestions: this.questionBank.getTotalQuestions(),
            currentScore: this.scoreManager.getCurrentScore(),
            timeLeft: this.timerManager.getTimeLeft(),
            selectedAnswer: this.selectedAnswer
        };
    }

    /**
     * Show loading state
     * @param {boolean} show - Whether to show loading
     */
    showLoading(show) {
        const loadingOverlay = getElement('loading-overlay');
        if (loadingOverlay) {
            loadingOverlay.classList.toggle('active', show);
        }
    }

    /**
     * Show error message
     * @param {string} message - Error message
     */
    showError(message) {
        showNotification(message, 'error');
    }

    /**
     * Reset quiz
     */
    reset() {
        this.currentQuiz = null;
        this.currentQuestionIndex = 0;
        this.selectedAnswer = null;
        this.isQuizActive = false;
        this.isPaused = false;
        
        this.timerManager.stop();
        this.scoreManager.reset();
        this.questionBank.setCurrentQuestions([]);
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = QuizManager;
}