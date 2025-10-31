
/**
 * UI Manager for Quiz Game
 */

class UIManager {
    constructor(quizManager) {
        this.quizManager = quizManager;
        this.audioManager = new AudioManager();
        this.currentScreen = 'welcome';
        this.setupEventListeners();
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Category selection
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                this.selectCategory(card.dataset.category);
            });
        });

        // Quiz setup
        getElement('start-quiz-btn')?.addEventListener('click', () => {
            this.startQuiz();
        });

        getElement('back-to-welcome')?.addEventListener('click', () => {
            this.showScreen('welcome');
        });

        // Quiz controls
        getElement('pause-quiz-btn')?.addEventListener('click', () => {
            this.pauseQuiz();
        });

        // Results actions
        getElement('new-quiz-btn')?.addEventListener('click', () => {
            this.showScreen('welcome');
        });

        getElement('review-answers-btn')?.addEventListener('click', () => {
            this.reviewAnswers();
        });

        // Navigation
        getElement('stats-btn')?.addEventListener('click', () => {
            this.showScreen('stats');
        });

        getElement('settings-btn')?.addEventListener('click', () => {
            this.showScreen('settings');
        });

        getElement('back-from-stats')?.addEventListener('click', () => {
            this.showScreen('welcome');
        });

        getElement('back-from-settings')?.addEventListener('click', () => {
            this.showScreen('welcome');
        });

        // Settings
        this.setupSettingsListeners();

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    /**
     * Setup settings event listeners
     */
    setupSettingsListeners() {
        // Volume slider
        const volumeSlider = getElement('volume-slider');
        const volumeValue = getElement('volume-value');
        
        if (volumeSlider && volumeValue) {
            volumeSlider.addEventListener('input', (e) => {
                const volume = e.target.value;
                volumeValue.textContent = `${volume}%`;
                this.audioManager.setVolume(volume / 100);
            });
        }

        // Sound toggle
        const soundToggle = getElement('sound-toggle');
        if (soundToggle) {
            soundToggle.addEventListener('change', (e) => {
                this.audioManager.setEnabled(e.target.checked);
            });
        }

        // Data management
        getElement('export-data-btn')?.addEventListener('click', () => {
            this.exportData();
        });

        getElement('import-data-btn')?.addEventListener('click', () => {
            this.importData();
        });

        getElement('clear-data-btn')?.addEventListener('click', () => {
            this.clearData();
        });
    }

    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} e - Keyboard event
     */
    handleKeyboardShortcuts(e) {
        if (this.currentScreen === 'quiz') {
            switch (e.key) {
                case '1':
                case '2':
                case '3':
                case '4':
                    const answerIndex = parseInt(e.key) - 1;
                    this.selectAnswer(answerIndex);
                    break;
                case 'Enter':
                    this.submitAnswer();
                    break;
                case 'Escape':
                    this.pauseQuiz();
                    break;
            }
        }
    }

    /**
     * Select category
     * @param {string} categoryId - Category ID
     */
    selectCategory(categoryId) {
        this.audioManager.playClick();
        
        const categoryName = getCategoryName(categoryId);
        getElement('selected-category-name').textContent = categoryName;
        
        // Store selected category
        this.selectedCategory = {
            id: parseInt(categoryId),
            name: categoryName
        };
        
        this.showScreen('quiz-setup');
    }

    /**
     * Start quiz
     */
    async startQuiz() {
        if (!this.selectedCategory) return;

        const difficulty = getElement('difficulty-select').value;
        const questionCount = parseInt(getElement('question-count').value);
        const timerEnabled = getElement('timer-toggle').checked;
        const timerDuration = parseInt(getElement('timer-duration').value);

        // Setup quiz manager callbacks
        this.quizManager.onQuestionChange = (question, current, total) => {
            this.displayQuestion(question, current, total);
        };

        this.quizManager.onAnswerSubmit = (result) => {
            this.handleAnswerSubmit(result);
        };

        this.quizManager.onQuizComplete = (result) => {
            this.showResults(result);
        };

        // Start quiz
        await this.quizManager.startQuiz(
            this.selectedCategory.id,
            difficulty,
            questionCount,
            timerEnabled,
            timerDuration
        );

        this.showScreen('quiz');
    }

    /**
     * Display question
     * @param {Object} question - Question object
     * @param {number} current - Current question number
     * @param {number} total - Total questions
     */
    displayQuestion(question, current, total) {
        // Update question number
        getElement('question-number').textContent = `Question ${current} of ${total}`;
        getElement('quiz-category').textContent = this.selectedCategory.name;

        // Update question text
        getElement('question-text').textContent = question.text;
        getElement('question-type').textContent = 'Multiple Choice';

        // Update answers
        const answersGrid = getElement('answers-grid');
        answersGrid.innerHTML = '';

        question.answers.forEach((answer, index) => {
            const answerElement = this.createAnswerElement(answer, index);
            answersGrid.appendChild(answerElement);
        });

        // Update progress
        const progress = (current - 1) / total * 100;
        getElement('progress-fill').style.width = `${progress}%`;

        // Update score
        getElement('current-score').textContent = this.quizManager.scoreManager.getCurrentScore();
    }

    /**
     * Create answer element
     * @param {string} answer - Answer text
     * @param {number} index - Answer index
     * @returns {HTMLElement} Answer element
     */
    createAnswerElement(answer, index) {
        const template = getElement('answer-template');
        const answerElement = template.content.cloneNode(true);
        
        const answerOption = answerElement.querySelector('.answer-option');
        const answerText = answerElement.querySelector('.answer-text');
        
        answerText.textContent = answer;
        answerOption.dataset.index = index;
        
        answerOption.addEventListener('click', () => {
            this.selectAnswer(index);
        });

        return answerElement;
    }

    /**
     * Select answer
     * @param {number} index - Answer index
     */
    selectAnswer(index) {
        // Remove previous selection
        document.querySelectorAll('.answer-option').forEach(option => {
            option.classList.remove('selected');
        });

        // Select new answer
        const selectedOption = document.querySelector(`[data-index="${index}"]`);
        if (selectedOption) {
            selectedOption.classList.add('selected');
        }

        this.quizManager.selectAnswer(index);
        this.audioManager.playClick();
    }

    /**
     * Submit answer
     */
    submitAnswer() {
        if (this.quizManager.selectedAnswer === null) return;

        this.quizManager.submitAnswer();
    }

    /**
     * Handle answer submission
     * @param {Object} result - Answer result
     */
    handleAnswerSubmit(result) {
        const answerOptions = document.querySelectorAll('.answer-option');
        
        answerOptions.forEach((option, index) => {
            if (index === result.correctAnswer) {
                option.classList.add('correct');
            } else if (index === result.selectedAnswer && !result.isCorrect) {
                option.classList.add('incorrect');
            }
        });

        // Play sound
        if (result.isCorrect) {
            this.audioManager.playCorrect();
        } else {
            this.audioManager.playIncorrect();
        }

        // Update score
        getElement('current-score').textContent = result.currentScore;
    }

    /**
     * Show results
     * @param {Object} result - Quiz result
     */
    showResults(result) {
        getElement('final-score').textContent = result.score;
        getElement('correct-answers').textContent = result.correctAnswers;
        getElement('incorrect-answers').textContent = result.incorrectAnswers;
        getElement('accuracy').textContent = `${result.accuracy}%`;
        getElement('total-time').textContent = formatDuration(Math.round(result.totalTime / 1000));

        this.showScreen('results');
    }

    /**
     * Pause quiz
     */
    pauseQuiz() {
        this.quizManager.pauseQuiz();
        this.showModal('pause-modal');
    }

    /**
     * Resume quiz
     */
    resumeQuiz() {
        this.quizManager.resumeQuiz();
        this.hideModal('pause-modal');
    }

    /**
     * Show screen
     * @param {string} screenName - Screen name
     */
    showScreen(screenName) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Show target screen
        const targetScreen = getElement(`${screenName}-screen`);
        if (targetScreen) {
            targetScreen.classList.add('active');
            this.currentScreen = screenName;
        }
    }

    /**
     * Show modal
     * @param {string} modalId - Modal ID
     */
    showModal(modalId) {
        const modal = getElement(modalId);
        if (modal) {
            modal.classList.add('active');
        }
    }

    /**
     * Hide modal
     * @param {string} modalId - Modal ID
     */
    hideModal(modalId) {
        const modal = getElement(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    }

    /**
     * Export data
     */
    exportData() {
        const data = this.quizManager.storageManager.exportData();
        if (data) {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `quiz-game-backup-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            showNotification('Data exported successfully', 'success');
        }
    }

    /**
     * Import data
     */
    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const data = JSON.parse(e.target.result);
                        if (this.quizManager.storageManager.importData(data)) {
                            showNotification('Data imported successfully', 'success');
                        } else {
                            showNotification('Failed to import data', 'error');
                        }
                    } catch (error) {
                        showNotification('Invalid backup file', 'error');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }

    /**
     * Clear data
     */
    async clearData() {
        const confirmed = await showConfirmation(
            'Are you sure you want to clear all data? This action cannot be undone.',
            'Clear All Data'
        );

        if (confirmed) {
            this.quizManager.storageManager.clearAllData();
            showNotification('All data cleared successfully', 'success');
        }
    }

    /**
     * Review answers
     */
    reviewAnswers() {
        // Implementation for reviewing answers
        showNotification('Review feature coming soon!', 'info');
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIManager;
}