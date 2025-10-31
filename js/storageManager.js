
/**
 * Storage Manager for Quiz Game
 */

class StorageManager {
    constructor() {
        this.storageKey = 'quiz-game-data';
        this.settingsKey = 'quiz-game-settings';
        this.resultsKey = 'quiz-game-results';
        this.customQuizzesKey = 'quiz-game-custom-quizzes';
        this.checkStorageSupport();
    }

    /**
     * Check if localStorage is supported
     */
    checkStorageSupport() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            this.isSupported = true;
        } catch (e) {
            this.isSupported = false;
            console.warn('localStorage is not supported');
        }
    }

    /**
     * Save quiz results
     * @param {Object} result - Quiz result object
     */
    saveQuizResult(result) {
        if (!this.isSupported) return;

        try {
            const results = this.loadQuizResults();
            results.push({
                ...result,
                id: generateId(),
                timestamp: Date.now()
            });
            
            // Keep only last 100 results
            if (results.length > 100) {
                results.splice(0, results.length - 100);
            }
            
            localStorage.setItem(this.resultsKey, JSON.stringify(results));
        } catch (error) {
            console.error('Error saving quiz result:', error);
        }
    }

    /**
     * Load quiz results
     * @returns {Array} Array of quiz results
     */
    loadQuizResults() {
        if (!this.isSupported) return [];

        try {
            const data = localStorage.getItem(this.resultsKey);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading quiz results:', error);
            return [];
        }
    }

    /**
     * Save settings
     * @param {Object} settings - Settings object
     */
    saveSettings(settings) {
        if (!this.isSupported) return;

        try {
            const data = {
                ...settings,
                timestamp: Date.now()
            };
            localStorage.setItem(this.settingsKey, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving settings:', error);
        }
    }

    /**
     * Load settings
     * @returns {Object} Settings object
     */
    loadSettings() {
        if (!this.isSupported) return this.getDefaultSettings();

        try {
            const data = localStorage.getItem(this.settingsKey);
            return data ? JSON.parse(data) : this.getDefaultSettings();
        } catch (error) {
            console.error('Error loading settings:', error);
            return this.getDefaultSettings();
        }
    }

    /**
     * Get default settings
     * @returns {Object} Default settings
     */
    getDefaultSettings() {
        return {
            defaultDifficulty: 'medium',
            defaultQuestions: 10,
            soundEnabled: true,
            volume: 50,
            theme: 'light',
            timerEnabled: true,
            timerDuration: 30
        };
    }

    /**
     * Save custom quiz
     * @param {Object} quiz - Custom quiz object
     */
    saveCustomQuiz(quiz) {
        if (!this.isSupported) return;

        try {
            const quizzes = this.loadCustomQuizzes();
            const existingIndex = quizzes.findIndex(q => q.id === quiz.id);
            
            if (existingIndex >= 0) {
                quizzes[existingIndex] = quiz;
            } else {
                quizzes.push({
                    ...quiz,
                    id: generateId(),
                    createdAt: Date.now()
                });
            }
            
            localStorage.setItem(this.customQuizzesKey, JSON.stringify(quizzes));
        } catch (error) {
            console.error('Error saving custom quiz:', error);
        }
    }

    /**
     * Load custom quizzes
     * @returns {Array} Array of custom quizzes
     */
    loadCustomQuizzes() {
        if (!this.isSupported) return [];

        try {
            const data = localStorage.getItem(this.customQuizzesKey);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading custom quizzes:', error);
            return [];
        }
    }

    /**
     * Delete custom quiz
     * @param {string} quizId - Quiz ID to delete
     */
    deleteCustomQuiz(quizId) {
        if (!this.isSupported) return;

        try {
            const quizzes = this.loadCustomQuizzes();
            const filteredQuizzes = quizzes.filter(q => q.id !== quizId);
            localStorage.setItem(this.customQuizzesKey, JSON.stringify(filteredQuizzes));
        } catch (error) {
            console.error('Error deleting custom quiz:', error);
        }
    }

    /**
     * Export data
     * @returns {Object} Exported data
     */
    exportData() {
        if (!this.isSupported) return null;

        try {
            return {
                results: this.loadQuizResults(),
                settings: this.loadSettings(),
                customQuizzes: this.loadCustomQuizzes(),
                exportDate: new Date().toISOString(),
                version: '1.0'
            };
        } catch (error) {
            console.error('Error exporting data:', error);
            return null;
        }
    }

    /**
     * Import data
     * @param {Object} data - Data to import
     * @returns {boolean} Success status
     */
    importData(data) {
        if (!this.isSupported) return false;

        try {
            if (data.results) {
                localStorage.setItem(this.resultsKey, JSON.stringify(data.results));
            }
            if (data.settings) {
                localStorage.setItem(this.settingsKey, JSON.stringify(data.settings));
            }
            if (data.customQuizzes) {
                localStorage.setItem(this.customQuizzesKey, JSON.stringify(data.customQuizzes));
            }
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    /**
     * Clear all data
     */
    clearAllData() {
        if (!this.isSupported) return;

        try {
            localStorage.removeItem(this.resultsKey);
            localStorage.removeItem(this.settingsKey);
            localStorage.removeItem(this.customQuizzesKey);
        } catch (error) {
            console.error('Error clearing data:', error);
        }
    }

    /**
     * Get storage usage
     * @returns {Object} Storage usage information
     */
    getStorageUsage() {
        if (!this.isSupported) return { used: 0, available: 0, percentage: 0 };

        try {
            let used = 0;
            const keys = [this.resultsKey, this.settingsKey, this.customQuizzesKey];
            
            keys.forEach(key => {
                const data = localStorage.getItem(key);
                if (data) {
                    used += new Blob([data]).size;
                }
            });

            // Estimate available space (localStorage is typically 5-10MB)
            const available = 5 * 1024 * 1024; // 5MB estimate
            const percentage = Math.round((used / available) * 100);

            return {
                used: used,
                available: available,
                percentage: percentage
            };
        } catch (error) {
            console.error('Error getting storage usage:', error);
            return { used: 0, available: 0, percentage: 0 };
        }
    }

    /**
     * Backup data
     * @returns {string} Backup data as JSON string
     */
    createBackup() {
        const data = this.exportData();
        return data ? JSON.stringify(data, null, 2) : null;
    }

    /**
     * Restore from backup
     * @param {string} backupData - Backup data as JSON string
     * @returns {boolean} Success status
     */
    restoreFromBackup(backupData) {
        try {
            const data = JSON.parse(backupData);
            return this.importData(data);
        } catch (error) {
            console.error('Error restoring from backup:', error);
            return false;
        }
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}