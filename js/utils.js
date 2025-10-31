
/**
 * Utility functions for Quiz Game
 */

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Shuffle array
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show notification
function showNotification(message, type = 'info', duration = 5000) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 300px;
    `;

    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
    };
    notification.style.backgroundColor = colors[type] || colors.info;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);

    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, duration);
}

// Get element by ID with error handling
function getElement(id) {
    const element = document.getElementById(id);
    if (!element) {
        console.warn(`Element with ID '${id}' not found`);
    }
    return element;
}

// LocalStorage wrapper
const storage = {
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            return false;
        }
    },
    
    get: (key, defaultValue = null) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return defaultValue;
        }
    },
    
    remove: (key) => {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from localStorage:', error);
            return false;
        }
    },
    
    clear: () => {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    }
};

// Quiz-specific utility functions

// Calculate quiz score
function calculateScore(correct, total, difficulty = 'medium') {
    const baseScore = (correct / total) * 100;
    const difficultyMultiplier = {
        easy: 0.8,
        medium: 1.0,
        hard: 1.2
    };
    return Math.round(baseScore * difficultyMultiplier[difficulty]);
}

// Calculate accuracy percentage
function calculateAccuracy(correct, total) {
    return total > 0 ? Math.round((correct / total) * 100) : 0;
}

// Format time duration
function formatDuration(seconds) {
    if (seconds < 60) {
        return `${seconds}s`;
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
}

// Get category name by ID
function getCategoryName(categoryId) {
    const categories = {
        9: 'General Knowledge',
        10: 'Books',
        11: 'Film',
        12: 'Music',
        14: 'Television',
        15: 'Video Games',
        17: 'Science & Nature',
        18: 'Computers',
        19: 'Mathematics',
        22: 'Geography',
        23: 'History',
        27: 'Animals'
    };
    return categories[categoryId] || 'Unknown Category';
}

// Get category icon by ID
function getCategoryIcon(categoryId) {
    const icons = {
        9: 'fas fa-flask',
        10: 'fas fa-book',
        11: 'fas fa-film',
        12: 'fas fa-music',
        14: 'fas fa-tv',
        15: 'fas fa-gamepad',
        17: 'fas fa-atom',
        18: 'fas fa-laptop-code',
        19: 'fas fa-calculator',
        22: 'fas fa-globe',
        23: 'fas fa-landmark',
        27: 'fas fa-paw'
    };
    return icons[categoryId] || 'fas fa-question';
}

// Validate quiz data
function validateQuizData(quizData) {
    const errors = [];
    
    if (!quizData.name || quizData.name.trim().length < 3) {
        errors.push('Quiz name must be at least 3 characters long');
    }
    
    if (!quizData.questions || !Array.isArray(quizData.questions)) {
        errors.push('Quiz must have questions array');
    } else if (quizData.questions.length < 1) {
        errors.push('Quiz must have at least one question');
    }
    
    quizData.questions?.forEach((question, index) => {
        if (!question.text || question.text.trim().length < 5) {
            errors.push(`Question ${index + 1} must have text (at least 5 characters)`);
        }
        
        if (!question.answers || !Array.isArray(question.answers)) {
            errors.push(`Question ${index + 1} must have answers array`);
        } else if (question.answers.length < 2) {
            errors.push(`Question ${index + 1} must have at least 2 answers`);
        }
        
        if (typeof question.correctAnswer !== 'number' || question.correctAnswer < 0 || question.correctAnswer >= question.answers?.length) {
            errors.push(`Question ${index + 1} must have a valid correct answer index`);
        }
    });
    
    return {
        isValid: errors.length === 0,
        errors
    };
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        debounce,
        generateId,
        shuffleArray,
        escapeHtml,
        showNotification,
        getElement,
        storage,
        calculateScore,
        calculateAccuracy,
        formatDuration,
        getCategoryName,
        getCategoryIcon,
        validateQuizData
    };
}