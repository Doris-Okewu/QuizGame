
/**
 * Question Bank for Quiz Game
 */

class QuestionBank {
    constructor() {
        this.apiBaseUrl = 'https://opentdb.com/api.php';
        this.categoriesUrl = 'https://opentdb.com/api_category.php';
        this.categories = {};
        this.currentQuestions = [];
        this.loadCategories();
    }

    /**
     * Load categories from API
     */
    async loadCategories() {
        try {
            const response = await fetch(this.categoriesUrl);
            const data = await response.json();
            
            if (data.trivia_categories) {
                data.trivia_categories.forEach(category => {
                    this.categories[category.id] = {
                        id: category.id,
                        name: category.name
                    };
                });
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    /**
     * Fetch questions from API
     * @param {number} categoryId - Category ID
     * @param {string} difficulty - Difficulty level
     * @param {number} amount - Number of questions
     * @returns {Promise<Array>} Array of questions
     */
    async fetchQuestions(categoryId, difficulty = 'medium', amount = 10) {
        try {
            const params = new URLSearchParams({
                amount: amount,
                category: categoryId,
                difficulty: difficulty,
                type: 'multiple'
            });

            const response = await fetch(`${this.apiBaseUrl}?${params}`);
            const data = await response.json();

            if (data.response_code === 0 && data.results) {
                return this.processQuestions(data.results);
            } else {
                throw new Error('Failed to fetch questions');
            }
        } catch (error) {
            console.error('Error fetching questions:', error);
            return this.getFallbackQuestions(categoryId, difficulty, amount);
        }
    }

    /**
     * Process questions from API
     * @param {Array} rawQuestions - Raw questions from API
     * @returns {Array} Processed questions
     */
    processQuestions(rawQuestions) {
        return rawQuestions.map((question, index) => ({
            id: index + 1,
            text: this.decodeHtml(question.question),
            answers: this.shuffleAnswers([
                question.correct_answer,
                ...question.incorrect_answers
            ]),
            correctAnswer: 0, // Will be updated after shuffling
            category: question.category,
            difficulty: question.difficulty,
            type: question.type
        })).map(question => {
            // Find correct answer index after shuffling
            const correctText = this.decodeHtml(rawQuestions[question.id - 1].correct_answer);
            question.correctAnswer = question.answers.findIndex(answer => answer === correctText);
            return question;
        });
    }

    /**
     * Decode HTML entities
     * @param {string} text - Text with HTML entities
     * @returns {string} Decoded text
     */
    decodeHtml(text) {
        const textarea = document.createElement('textarea');
        textarea.innerHTML = text;
        return textarea.value;
    }

    /**
     * Shuffle answers
     * @param {Array} answers - Array of answers
     * @returns {Array} Shuffled answers
     */
    shuffleAnswers(answers) {
        return shuffleArray(answers.map(answer => this.decodeHtml(answer)));
    }

    /**
     * Get fallback questions when API fails
     * @param {number} categoryId - Category ID
     * @param {string} difficulty - Difficulty level
     * @param {number} amount - Number of questions
     * @returns {Array} Fallback questions
     */
    getFallbackQuestions(categoryId, difficulty, amount) {
        const fallbackQuestions = this.getSampleQuestions(categoryId);
        return fallbackQuestions.slice(0, amount);
    }

    /**
     * Get sample questions for fallback
     * @param {number} categoryId - Category ID
     * @returns {Array} Sample questions
     */
    getSampleQuestions(categoryId) {
        const samples = {
            9: [ // General Knowledge
                {
                    text: "What is the capital of France?",
                    answers: ["London", "Berlin", "Paris", "Madrid"],
                    correctAnswer: 2
                },
                {
                    text: "Which planet is known as the Red Planet?",
                    answers: ["Venus", "Mars", "Jupiter", "Saturn"],
                    correctAnswer: 1
                }
            ],
            17: [ // Science & Nature
                {
                    text: "What is the chemical symbol for gold?",
                    answers: ["Ag", "Au", "Fe", "Cu"],
                    correctAnswer: 1
                },
                {
                    text: "What is the largest organ in the human body?",
                    answers: ["Heart", "Brain", "Liver", "Skin"],
                    correctAnswer: 3
                }
            ],
            23: [ // History
                {
                    text: "In which year did World War II end?",
                    answers: ["1943", "1944", "1945", "1946"],
                    correctAnswer: 2
                },
                {
                    text: "Who was the first President of the United States?",
                    answers: ["Thomas Jefferson", "John Adams", "George Washington", "Benjamin Franklin"],
                    correctAnswer: 2
                }
            ]
        };

        return samples[categoryId] || samples[9];
    }

    /**
     * Get category name
     * @param {number} categoryId - Category ID
     * @returns {string} Category name
     */
    getCategoryName(categoryId) {
        return this.categories[categoryId]?.name || getCategoryName(categoryId);
    }

    /**
     * Get all categories
     * @returns {Object} Categories object
     */
    getCategories() {
        return this.categories;
    }

    /**
     * Set current questions
     * @param {Array} questions - Questions array
     */
    setCurrentQuestions(questions) {
        this.currentQuestions = questions;
    }

    /**
     * Get current questions
     * @returns {Array} Current questions
     */
    getCurrentQuestions() {
        return this.currentQuestions;
    }

    /**
     * Get question by index
     * @param {number} index - Question index
     * @returns {Object} Question object
     */
    getQuestion(index) {
        return this.currentQuestions[index];
    }

    /**
     * Get total questions count
     * @returns {number} Total questions count
     */
    getTotalQuestions() {
        return this.currentQuestions.length;
    }

    /**
     * Validate question
     * @param {Object} question - Question object
     * @returns {boolean} Whether question is valid
     */
    validateQuestion(question) {
        return question &&
               question.text &&
               question.answers &&
               question.answers.length >= 2 &&
               typeof question.correctAnswer === 'number' &&
               question.correctAnswer >= 0 &&
               question.correctAnswer < question.answers.length;
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = QuestionBank;
}