
/**
 * Audio Manager for Quiz Game
 */

class AudioManager {
    constructor() {
        this.sounds = {};
        this.isEnabled = true;
        this.volume = 0.5;
        this.audioContext = null;
        this.init();
    }

    /**
     * Initialize audio manager
     */
    init() {
        this.loadSounds();
        this.loadSettings();
    }

    /**
     * Load sound settings from storage
     */
    loadSettings() {
        const settings = storage.get('quiz-game-settings', {});
        this.isEnabled = settings.soundEnabled !== false;
        this.volume = settings.volume ? settings.volume / 100 : 0.5;
    }

    /**
     * Load sound effects
     */
    loadSounds() {
        // Create audio context for sound generation
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (error) {
            console.warn('Web Audio API not supported');
        }

        // Generate simple sound effects
        this.generateSounds();
    }

    /**
     * Generate simple sound effects
     */
    generateSounds() {
        this.sounds = {
            correct: this.createTone(800, 0.3, 'sine'),
            incorrect: this.createTone(200, 0.3, 'sawtooth'),
            timer: this.createTone(400, 0.1, 'square'),
            click: this.createTone(600, 0.1, 'sine'),
            success: this.createSuccessSound(),
            error: this.createErrorSound()
        };
    }

    /**
     * Create a simple tone
     * @param {number} frequency - Frequency in Hz
     * @param {number} duration - Duration in seconds
     * @param {string} type - Waveform type
     * @returns {Function} Function to play the tone
     */
    createTone(frequency, duration, type = 'sine') {
        return () => {
            if (!this.audioContext || !this.isEnabled) return;

            try {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);

                oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
                oscillator.type = type;

                gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
                gainNode.gain.linearRampToValueAtTime(this.volume, this.audioContext.currentTime + 0.01);
                gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

                oscillator.start(this.audioContext.currentTime);
                oscillator.stop(this.audioContext.currentTime + duration);
            } catch (error) {
                console.error('Error playing tone:', error);
            }
        };
    }

    /**
     * Create success sound (ascending tones)
     * @returns {Function} Function to play success sound
     */
    createSuccessSound() {
        return () => {
            if (!this.audioContext || !this.isEnabled) return;

            const frequencies = [523, 659, 784, 1047]; // C, E, G, C
            const duration = 0.15;

            frequencies.forEach((freq, index) => {
                setTimeout(() => {
                    this.createTone(freq, duration, 'sine')();
                }, index * duration * 1000);
            });
        };
    }

    /**
     * Create error sound (descending tones)
     * @returns {Function} Function to play error sound
     */
    createErrorSound() {
        return () => {
            if (!this.audioContext || !this.isEnabled) return;

            const frequencies = [784, 659, 523]; // G, E, C
            const duration = 0.2;

            frequencies.forEach((freq, index) => {
                setTimeout(() => {
                    this.createTone(freq, duration, 'sawtooth')();
                }, index * duration * 1000);
            });
        };
    }

    /**
     * Play sound effect
     * @param {string} soundName - Name of the sound to play
     */
    play(soundName) {
        if (!this.isEnabled || !this.sounds[soundName]) return;

        try {
            this.sounds[soundName]();
        } catch (error) {
            console.error(`Error playing sound ${soundName}:`, error);
        }
    }

    /**
     * Play correct answer sound
     */
    playCorrect() {
        this.play('correct');
    }

    /**
     * Play incorrect answer sound
     */
    playIncorrect() {
        this.play('incorrect');
    }

    /**
     * Play timer warning sound
     */
    playTimer() {
        this.play('timer');
    }

    /**
     * Play click sound
     */
    playClick() {
        this.play('click');
    }

    /**
     * Play success sound
     */
    playSuccess() {
        this.play('success');
    }

    /**
     * Play error sound
     */
    playError() {
        this.play('error');
    }

    /**
     * Set volume
     * @param {number} volume - Volume level (0-1)
     */
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        storage.set('quiz-game-settings', {
            ...storage.get('quiz-game-settings', {}),
            volume: Math.round(this.volume * 100)
        });
    }

    /**
     * Enable/disable sounds
     * @param {boolean} enabled - Whether sounds are enabled
     */
    setEnabled(enabled) {
        this.isEnabled = enabled;
        storage.set('quiz-game-settings', {
            ...storage.get('quiz-game-settings', {}),
            soundEnabled: enabled
        });
    }

    /**
     * Toggle sound on/off
     */
    toggle() {
        this.setEnabled(!this.isEnabled);
    }

    /**
     * Resume audio context (required for some browsers)
     */
    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    /**
     * Get volume level
     * @returns {number} Current volume level (0-1)
     */
    getVolume() {
        return this.volume;
    }

    /**
     * Check if sounds are enabled
     * @returns {boolean} Whether sounds are enabled
     */
    isSoundEnabled() {
        return this.isEnabled;
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AudioManager;
}