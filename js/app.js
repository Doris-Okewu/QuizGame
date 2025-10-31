
/**
 * Main Application for Quiz Game
 */

class QuizApp {
    constructor() {
        this.quizManager = new QuizManager();
        this.uiManager = new UIManager(this.quizManager);
        this.themeManager = new ThemeManager();
        this.init();
    }

    /**
     * Initialize application
     */
    init() {
        this.setupEventListeners();
        this.loadSettings();
        this.showWelcomeScreen();
    }

    
     /* Setup global event listeners
     */
    setupEventListeners() {
        // Theme toggle
        getElement('theme-toggle')?.addEventListener('click', () => {
            this.themeManager.toggleTheme();
        });

        // Modal event listeners
        getElement('resume-quiz-btn')?.addEventListener('click', () => {
            this.uiManager.resumeQuiz();
        });

        getElement('exit-quiz-btn')?.addEventListener('click', () => {
            this.uiManager.hideModal('pause-modal');
            this.uiManager.showScreen('welcome');
            this.quizManager.reset();
        });

        // Retry button
        getElement('retry-btn')?.addEventListener('click', () => {
            this.retryLastAction();
        });

        // Share results
        getElement('share-results-btn')?.addEventListener('click', () => {
            this.shareResults();
        });

        // Window events
        window.addEventListener('beforeunload', () => {
            this.saveSettings();
        });

        // Online/offline status
        window.addEventListener('online', () => {
            showNotification('Connection restored', 'success');
        });

        window.addEventListener('offline', () => {
            showNotification('No internet connection', 'warning');
        });
    }

    /**
     * Load application settings
     */
    loadSettings() {
        const settings = storage.get('quiz-game-settings', {});
        
        // Apply theme
        if (settings.theme) {
            this.themeManager.setTheme(settings.theme);
        }

        // Apply other settings
        if (settings.defaultDifficulty) {
            getElement('difficulty-select').value = settings.defaultDifficulty;
        }

        if (settings.defaultQuestions) {
            getElement('question-count').value = settings.defaultQuestions;
        }

        if (settings.timerEnabled !== undefined) {
            getElement('timer-toggle').checked = settings.timerEnabled;
        }

        if (settings.timerDuration) {
            getElement('timer-duration').value = settings.timerDuration;
        }

        if (settings.soundEnabled !== undefined) {
            getElement('sound-toggle').checked = settings.soundEnabled;
        }

        if (settings.volume !== undefined) {
            getElement('volume-slider').value = settings.volume;
            getElement('volume-value').textContent = `${settings.volume}%`;
        }
    }

    /**
     * Save application settings
     */
    saveSettings() {
        const settings = {
            theme: this.themeManager.getCurrentTheme(),
            defaultDifficulty: getElement('difficulty-select')?.value || 'medium',
            defaultQuestions: parseInt(getElement('question-count')?.value) || 10,
            timerEnabled: getElement('timer-toggle')?.checked !== false,
            timerDuration: parseInt(getElement('timer-duration')?.value) || 30,
            soundEnabled: getElement('sound-toggle')?.checked !== false,
            volume: parseInt(getElement('volume-slider')?.value) || 50
        };

        storage.set('quiz-game-settings', settings);
    }

    /**
     * Show welcome screen
     */
    showWelcomeScreen() {
        this.uiManager.showScreen('welcome');
    }

    /**
     * Retry last action
     */
    retryLastAction() {
        // Hide error container
        const errorContainer = getElement('error-container');
        if (errorContainer) {
            errorContainer.style.display = 'none';
        }

        // Reload page or retry specific action
        location.reload();
    }

    /**
     * Share results
     */
    shareResults() {
        const results = this.quizManager.scoreManager.getStatistics();
        const shareText = `I scored ${results.score} points with ${results.accuracy}% accuracy on Quiz Master! 🎯`;
        
        if (navigator.share) {
            navigator.share({
                title: 'Quiz Master Results',
                text: shareText,
                url: window.location.href
            });
        } else {
            // Fallback to clipboard
            navigator.clipboard.writeText(shareText).then(() => {
                showNotification('Results copied to clipboard!', 'success');
            }).catch(() => {
                showNotification('Failed to copy results', 'error');
            });
        }
    }

    /**
     * Show error
     * @param {string} message - Error message
     */
    showError(message) {
        const errorContainer = getElement('error-container');
        const errorMessage = getElement('error-message');
        
        if (errorContainer && errorMessage) {
            errorMessage.textContent = message;
            errorContainer.style.display = 'flex';
        }
    }

    /**
     * Hide error
     */
    hideError() {
        const errorContainer = getElement('error-container');
        if (errorContainer) {
            errorContainer.style.display = 'none';
        }
    }
}

/**
 * Theme Manager for Quiz Game
 */
class ThemeManager {
    constructor() {
        this.currentTheme = this.loadTheme();
        this.applyTheme();
    }

    /**
     * Load theme from storage
     * @returns {string} Theme name
     */
    loadTheme() {
        const settings = storage.get('quiz-game-settings', {});
        return settings.theme || this.getPreferredTheme();
    }

    /**
     * Get preferred theme based on system preference
     * @returns {string} Theme name
     */
    getPreferredTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    /**
     * Apply theme to document
     */
    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        this.updateThemeToggle();
    }

    /**
     * Set theme
     * @param {string} theme - Theme name
     */
    setTheme(theme) {
        this.currentTheme = theme;
        this.applyTheme();
        this.saveTheme();
    }

    /**
     * Toggle theme
     */
    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    /**
     * Update theme toggle button
     */
    updateThemeToggle() {
        const themeToggle = getElement('theme-toggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = this.currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
            }
        }
    }

    /**
     * Save theme to storage
     */
    saveTheme() {
        const settings = storage.get('quiz-game-settings', {});
        settings.theme = this.currentTheme;
        storage.set('quiz-game-settings', settings);
    }

    /**
     * Get current theme
     * @returns {string} Current theme
     */
    getCurrentTheme() {
        return this.currentTheme;
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize the quiz app
    window.quizApp = new QuizApp();
    
    // Resume audio context on user interaction
    document.addEventListener('click', () => {
        if (window.quizApp?.uiManager?.audioManager) {
            window.quizApp.uiManager.audioManager.resume();
        }
    }, { once: true });
});

// Handle service worker for PWA features
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}