// config.js - Configuration for Kids AI Platform

// API Configuration
const CONFIG = {
    // Main API Base URL - Update this with your actual ngrok URL
    API_BASE: 'YOUR_NGROK_URL',
    
    // OpenAI Configuration
    // IMPORTANT: Replace with your actual OpenAI API key
    // For production, use environment variables or secure key management
    OPENAI_API_KEY: 'YOUR_OPENAI_API_KEY',
    
    // OpenAI Settings
    OPENAI_MODEL: 'gpt-3.5-turbo', // or 'gpt-4' for better quality
    OPENAI_MAX_TOKENS: 350,
    OPENAI_TEMPERATURE: 0.8,
    
    // File Upload Settings
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_FILE_TYPES: ['image/png', 'image/jpeg', 'image/jpg'],
    
    // Animation Settings
    LOADING_TIMEOUTS: {
        DRAWING_ANALYSIS: 10000,    // 10 seconds
        CHARACTER_GENERATION: 60000, // 60 seconds
        VIDEO_CREATION: 180000,     // 3 minutes
        STORY_GENERATION: 30000,    // 30 seconds
        STORY_VIDEO_CREATION: 300000 // 5 minutes for multi-scene videos
    },
    
    // Video Generation Settings
    VIDEO_SETTINGS: {
        DEFAULT_FRAMES: 14,
        MIN_FRAMES: 6,
        MAX_FRAMES: 25,
        DEFAULT_MOTION_STRENGTH: 'medium',
        STORY_SCENES: 3,           // Default number of scenes for story videos
        ENHANCED_FRAMES: 20        // More frames for enhanced videos
    },
    
    // Story Generation Settings
    STORY_SETTINGS: {
        MIN_WORDS: 150,
        MAX_WORDS: 200,
        AGE_RANGE: '4-10 years old'
    },
    
    // Notification Settings
    NOTIFICATION_DURATION: 4000, // 4 seconds
    
    // Debug Mode
    DEBUG: true // Set to false in production
};

// Utility Functions
const Utils = {
    // Log function that respects debug mode
    log: (...args) => {
        if (CONFIG.DEBUG) {
            console.log('[Kids AI Platform]', ...args);
        }
    },
    
    // Error logging
    error: (...args) => {
        console.error('[Kids AI Platform Error]', ...args);
    },
    
    // Format file size
    formatFileSize: (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },
    
    // Validate file type
    isValidFileType: (file) => {
        return CONFIG.ALLOWED_FILE_TYPES.includes(file.type);
    },
    
    // Validate file size
    isValidFileSize: (file) => {
        return file.size <= CONFIG.MAX_FILE_SIZE;
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, Utils };
}
