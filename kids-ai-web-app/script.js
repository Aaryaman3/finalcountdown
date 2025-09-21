// script.js - Main JavaScript for Kids AI Platform

// Global state
let currentStep = 1;
let drawingFile = null;
let drawingAnalysis = null;
let characterImage = null;
let characterVideo = null;
let generatedStory = null;
let selectedStyle = 'cartoon';
let selectedMotion = 'gentle';
let selectedTheme = 'adventure';

// Initialize app when page loads
document.addEventListener('DOMContentLoaded', async function() {
    Utils.log('🎨 Kids AI Magic Studio Initializing...');
    
    // Check system health
    await checkSystemHealth();
    
    // Setup event listeners
    setupEventListeners();
    
    Utils.log('✅ App initialized successfully!');
});

// =================
// SYSTEM HEALTH CHECK
// =================

async function checkSystemHealth() {
    try {
        showNotification('Checking system status...', 'info');
        
        const response = await fetch(`${CONFIG.API_BASE}/health`, {
            headers: {
                'ngrok-skip-browser-warning': 'true'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.status === 'healthy') {
            document.getElementById('system-status').innerHTML = '✅ System Ready';
            document.getElementById('system-status').style.background = 'rgba(149, 225, 163, 0.3)';
            showNotification('System is ready! Let\'s create magic! 🎉', 'success');
            return true;
        } else {
            throw new Error('System not ready');
        }
    } catch (error) {
        Utils.error('Health check failed:', error);
        document.getElementById('system-status').innerHTML = '❌ System Error';
        document.getElementById('system-status').style.background = 'rgba(255, 153, 153, 0.3)';
        showNotification('Cannot connect to AI system. Please check the API URL in config.js', 'error');
        return false;
    }
}

// =================
// EVENT LISTENERS SETUP
// =================

function setupEventListeners() {
    // File upload
    const drawingInput = document.getElementById('drawing-input');
    const uploadArea = document.getElementById('upload-area');
    
    drawingInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleFileDrop);
    uploadArea.addEventListener('click', () => drawingInput.click());
    
    // Style selector buttons
    document.querySelectorAll('.style-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelector('.style-btn.active')?.classList.remove('active');
            this.classList.add('active');
            selectedStyle = this.dataset.style;
            Utils.log('Style selected:', selectedStyle);
        });
    });
    
    // Motion selector buttons
    document.querySelectorAll('.motion-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelector('.motion-btn.active')?.classList.remove('active');
            this.classList.add('active');
            selectedMotion = this.dataset.motion;
            Utils.log('Motion selected:', selectedMotion);
        });
    });
    
    // Theme selector buttons
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelector('.theme-btn.active')?.classList.remove('active');
            this.classList.add('active');
            selectedTheme = this.dataset.theme;
            Utils.log('Theme selected:', selectedTheme);
        });
    });
}

// =================
// FILE HANDLING
// =================

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        processFile(file);
    }
}

function handleDragOver(event) {
    event.preventDefault();
    event.currentTarget.classList.add('dragover');
}

function handleDragLeave(event) {
    event.currentTarget.classList.remove('dragover');
}

function handleFileDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('dragover');
    
    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        processFile(file);
    } else {
        showNotification('Please drop an image file (PNG, JPG, JPEG)', 'warning');
    }
}

function processFile(file) {
    // Validate file type
    if (!Utils.isValidFileType(file)) {
        showNotification('Please select a valid image file (PNG, JPG, JPEG)', 'warning');
        return;
    }
    
    // Validate file size
    if (!Utils.isValidFileSize(file)) {
        showNotification(`File too large. Maximum size is ${Utils.formatFileSize(CONFIG.MAX_FILE_SIZE)}`, 'warning');
        return;
    }
    
    drawingFile = file;
    Utils.log('File processed:', file.name, Utils.formatFileSize(file.size));
    
    // Show preview
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('preview-image').src = e.target.result;
        document.getElementById('drawing-preview').classList.remove('hidden');
        
        // Add animation
        document.getElementById('drawing-preview').classList.add('bounceIn');
    };
    reader.readAsDataURL(file);
    
    showNotification('Great drawing! Ready to analyze 🎨', 'success');
}

// =================
// STEP 1: DRAWING ANALYSIS
// =================

async function analyzeDrawing() {
    if (!drawingFile) {
        showNotification('Please select a drawing first', 'warning');
        return;
    }
    
    showLoader('Analyzing your amazing drawing...', CONFIG.LOADING_TIMEOUTS.DRAWING_ANALYSIS);
    
    try {
        const formData = new FormData();
        formData.append('drawing', drawingFile);
        
        const response = await fetch(`${CONFIG.API_BASE}/analyze-drawing`, {
            method: 'POST',
            headers: {
                'ngrok-skip-browser-warning': 'true'
            },
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            drawingAnalysis = data.analysis;
            Utils.log('Analysis complete:', drawingAnalysis);
            
            // Display results
            document.getElementById('analysis-description').textContent = data.analysis.description;
            document.getElementById('main-category').textContent = data.analysis.main_category;
            
            // Show suggestions
            const suggestionsDiv = document.getElementById('suggestions');
            suggestionsDiv.innerHTML = '<h4>💡 What I think:</h4>';
            data.analysis.suggestions.forEach(suggestion => {
                const suggestionDiv = document.createElement('div');
                suggestionDiv.className = 'suggestion-item';
                suggestionDiv.textContent = suggestion;
                suggestionsDiv.appendChild(suggestionDiv);
            });
            
            hideLoader();
            showStep(2);
            showNotification('Analysis complete! Your drawing is wonderful! 🌟', 'success');
        } else {
            throw new Error(data.error || 'Analysis failed');
        }
    } catch (error) {
        Utils.error('Analysis failed:', error);
        hideLoader();
        showNotification(`Analysis failed: ${error.message}`, 'error');
    }
}

// =================
// STEP 2: CHARACTER GENERATION
// =================

function proceedToCharacterGeneration() {
    showStep(3);
    showNotification('Time to create your character! 🎭', 'info');
}

async function generateCharacter() {
    if (!drawingAnalysis) {
        showNotification('Please analyze your drawing first', 'warning');
        return;
    }
    
    showLoader('Creating your magical character... This may take 30-60 seconds!', CONFIG.LOADING_TIMEOUTS.CHARACTER_GENERATION);
    
    try {
        const characterRequest = {
            description: `${drawingAnalysis.description}, ${selectedStyle} style`,
            style: selectedStyle
        };
        
        Utils.log('Generating character:', characterRequest);
        
        const response = await fetch(`${CONFIG.API_BASE}/generate-character`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify(characterRequest)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            characterImage = data.character_image;
            Utils.log('Character generated successfully');
            
            // Display character
            const characterImg = document.getElementById('character-image');
            characterImg.src = data.character_image;
            characterImg.onload = function() {
                document.getElementById('character-result').classList.remove('hidden');
                characterImg.classList.add('characterAppear');
            };
            
            hideLoader();
            showNotification('Your character is ready! Isn\'t it amazing? 🎉', 'success');
        } else {
            throw new Error(data.error || 'Character generation failed');
        }
    } catch (error) {
        Utils.error('Character generation failed:', error);
        hideLoader();
        showNotification(`Character creation failed: ${error.message}`, 'error');
    }
}

// =================
// STEP 3: VIDEO GENERATION
// =================

function proceedToVideoGeneration() {
    showStep(4);
    showNotification('Let\'s bring your character to life! 🎬', 'info');
}

async function createVideo() {
    if (!characterImage) {
        showNotification('Please generate a character first', 'warning');
        return;
    }
    
    showLoader('Creating magical video... This will take 5-10 minutes! Please be patient 🎥', CONFIG.LOADING_TIMEOUTS.VIDEO_CREATION);
    
    try {
        // Create motion style based on selection
        let base64Image = characterImage;
        if (characterImage.startsWith('data:')) {
            base64Image = characterImage.split(',')[1];
        }
        
        const videoRequest = {
            image: characterImage, // Already includes data:image prefix
            num_frames: CONFIG.VIDEO_SETTINGS.DEFAULT_FRAMES || 14,
            story: generatedStory || '' // Include empty story for basic animation
        };

        Utils.log('Creating video:', videoRequest);
        
        const response = await fetch(`${CONFIG.API_BASE}/create-story-video`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify(videoRequest)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(`Video generation failed: ${data.error || response.statusText}`);
        }
        
        if (data.success) {
            characterVideo = data.video_data;
            Utils.log('Video generated successfully');
            
            // Create and display video with enhanced info
            const videoElement = document.createElement('video');
            videoElement.src = data.video_data;
            videoElement.controls = true;
            videoElement.autoplay = true;
            videoElement.loop = true;
            videoElement.style.maxWidth = '100%';
            videoElement.style.borderRadius = '15px';
            videoElement.style.boxShadow = '0 8px 32px rgba(0,0,0,0.1)';
            
            const videoContainer = document.getElementById('video-container');
            videoContainer.innerHTML = '';
            
            // Add video info overlay
            const videoWrapper = document.createElement('div');
            videoWrapper.style.position = 'relative';
            videoWrapper.appendChild(videoElement);
            
            // Add generation method badge
            if (data.generation_method) {
                const methodBadge = document.createElement('div');
                methodBadge.style.cssText = `
                    position: absolute;
                    top: 10px;
                    right: 10px;
                    background: rgba(0,0,0,0.7);
                    color: white;
                    padding: 5px 10px;
                    border-radius: 15px;
                    font-size: 12px;
                    z-index: 1;
                `;
                methodBadge.textContent = data.generation_method.toUpperCase();
                videoWrapper.appendChild(methodBadge);
            }
            
            videoContainer.appendChild(videoWrapper);
            document.getElementById('video-result').classList.remove('hidden');
            
            hideLoader();
            showNotification(`Your character is alive! Created with ${data.generation_method || 'AI'} 🌟`, 'success');
        } else {
            throw new Error(data.error || 'Video generation failed');
        }
    } catch (error) {
        Utils.error('Video creation failed:', error);
        hideLoader();
        showNotification(`Video creation failed: ${error.message}. Trying backup method...`, 'warning');
        
        // Try enhanced animation fallback
        await tryFallbackAnimation();
    }
}

async function tryFallbackAnimation() {
    try {
        const fallbackRequest = {
            image: characterImage,
            num_frames: 16,
            type: 'enhanced'
        };
        
        const fallbackResponse = await fetch(`${CONFIG.API_BASE}/create-animation`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify(fallbackRequest)
        });
        
        if (fallbackResponse.ok) {
            const fallbackData = await fallbackResponse.json();
            
            if (fallbackData.success) {
                characterVideo = fallbackData.animation_data;
                
                // Display fallback video/gif
                let mediaElement;
                if (fallbackData.format === 'mp4') {
                    mediaElement = document.createElement('video');
                    mediaElement.controls = true;
                    mediaElement.autoplay = true;
                    mediaElement.loop = true;
                } else {
                    mediaElement = document.createElement('img');
                }
                
                mediaElement.src = fallbackData.animation_data;
                mediaElement.style.maxWidth = '100%';
                mediaElement.style.borderRadius = '15px';
                
                const videoContainer = document.getElementById('video-container');
                videoContainer.innerHTML = '';
                videoContainer.appendChild(mediaElement);
                
                document.getElementById('video-result').classList.remove('hidden');
                showNotification('Created animated version! Still magical! ✨', 'success');
                return;
            }
        }
        
        throw new Error('All video methods failed');
    } catch (fallbackError) {
        Utils.error('Fallback animation failed:', fallbackError);
        showNotification('All video methods failed. Please try again later.', 'error');
    }
}

// =================
// ENHANCED STORY VIDEO GENERATION
// =================

async function createStoryVideo() {
    if (!characterImage || !generatedStory) {
        showNotification('Need both character and story for story video', 'warning');
        return;
    }
    
    showLoader('Creating magical story video with multiple scenes... This may take 3-5 minutes! 🎬📚', 300000);
    
    try {
        const storyVideoRequest = {
            image: characterImage,
            story: generatedStory,
            num_scenes: 3,
            type: 'story'
        };
        
        Utils.log('Creating story video:', storyVideoRequest);
        
        const response = await fetch(`${CONFIG.API_BASE}/create-story-video`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify(storyVideoRequest)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            // Replace the existing video with the story video
            characterVideo = data.video_data;
            Utils.log('Story video generated successfully with', data.scenes_created, 'scenes');
            
            // Create enhanced video display with story info
            const videoElement = document.createElement('video');
            videoElement.src = data.video_data;
            videoElement.controls = true;
            videoElement.autoplay = true;
            videoElement.loop = false; // Don't loop story videos
            videoElement.style.maxWidth = '100%';
            videoElement.style.borderRadius = '15px';
            videoElement.style.boxShadow = '0 8px 32px rgba(0,0,0,0.1)';
            
            const videoContainer = document.getElementById('video-container');
            videoContainer.innerHTML = '';
            
            // Add story video wrapper with info
            const storyVideoWrapper = document.createElement('div');
            storyVideoWrapper.style.position = 'relative';
            
            // Add story video badge
            const storyBadge = document.createElement('div');
            storyBadge.style.cssText = `
                position: absolute;
                top: 10px;
                left: 10px;
                background: linear-gradient(135deg, #FF6B9D, #4ECDC4);
                color: white;
                padding: 8px 15px;
                border-radius: 20px;
                font-weight: bold;
                font-size: 14px;
                z-index: 1;
                box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            `;
            storyBadge.textContent = `📚 Story Video (${data.scenes_created} scenes)`;
            
            // Add duration info
            if (data.duration) {
                const durationBadge = document.createElement('div');
                durationBadge.style.cssText = `
                    position: absolute;
                    top: 10px;
                    right: 10px;
                    background: rgba(0,0,0,0.7);
                    color: white;
                    padding: 5px 10px;
                    border-radius: 15px;
                    font-size: 12px;
                    z-index: 1;
                `;
                durationBadge.textContent = `${Math.round(data.duration)}s`;
                storyVideoWrapper.appendChild(durationBadge);
            }
            
            storyVideoWrapper.appendChild(videoElement);
            storyVideoWrapper.appendChild(storyBadge);
            videoContainer.appendChild(storyVideoWrapper);
            
            hideLoader();
            showNotification(`Amazing story video created! ${data.scenes_created} magical scenes! 🎬✨`, 'success');
        } else {
            throw new Error(data.error || 'Story video generation failed');
        }
    } catch (error) {
        Utils.error('Story video creation failed:', error);
        hideLoader();
        showNotification(`Story video creation failed: ${error.message}`, 'error');
    }
}

// =================
// STEP 4: STORY GENERATION
// =================

function proceedToStoryGeneration() {
    showStep(5);
    showNotification('Time to create an amazing story! 📚', 'info');
}

async function generateStory() {
    if (!drawingAnalysis) {
        showNotification('Need drawing analysis for story', 'warning');
        return;
    }
    
    showLoader('Writing your magical story... This may take 30 seconds!', CONFIG.LOADING_TIMEOUTS.STORY_GENERATION);
    
    try {
        // Create story prompt
        const storyPrompt = createStoryPrompt(drawingAnalysis, selectedTheme);
        Utils.log('Generating story with prompt:', storyPrompt);
        
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: CONFIG.OPENAI_MODEL,
                messages: [
                    {
                        role: "system",
                        content: "You are a creative children's story writer. Write engaging, safe, educational stories for kids aged 4-10. Keep stories 150-200 words, include positive messages, and make them exciting but not scary. Always include a clear title."
                    },
                    {
                        role: "user", 
                        content: storyPrompt
                    }
                ],
                max_tokens: CONFIG.OPENAI_MAX_TOKENS,
                temperature: CONFIG.OPENAI_TEMPERATURE,
                presence_penalty: 0.1
            })
        });
        
        if (!response.ok) {
            throw new Error(`OpenAI API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.choices && data.choices[0]) {
            generatedStory = data.choices[0].message.content;
            Utils.log('Story generated successfully');
            
            // Safety check
            const isSafe = await checkContentSafety(generatedStory);
            
            if (!isSafe) {
                throw new Error('Story content needs revision');
            }
            
            // Display story
            document.getElementById('story-text').textContent = generatedStory;
            
            // Show final results
            displayFinalResults();
            
            // Add option to create story video
            addStoryVideoOption();
            
            hideLoader();
            showNotification('Your magical story is complete! 📖✨', 'success');
        } else {
            throw new Error('Failed to generate story');
        }
    } catch (error) {
        Utils.error('Story generation failed:', error);
        hideLoader();
        showNotification('Story generation failed, using backup story...', 'warning');
        
        // Use fallback story
        generatedStory = generateFallbackStory(drawingAnalysis, selectedTheme);
        document.getElementById('story-text').textContent = generatedStory;
        displayFinalResults();
        
        // Add option to create story video
        addStoryVideoOption();
        
        showNotification('Backup story created! Still magical! ✨', 'success');
    }
}

function createStoryPrompt(analysis, theme) {
    const themePrompts = {
        'adventure': 'goes on an exciting adventure and discovers something wonderful',
        'friendship': 'meets a new friend and learns about kindness and sharing',
        'learning': 'learns something important and shares it with others'
    };
    
    return `Write a short, magical children's story with a title about a ${analysis.main_category} character.

Character description: ${analysis.description}
Story theme: The character ${themePrompts[theme] || themePrompts.adventure}
Setting: A colorful, magical world

Requirements:
- Include a catchy title
- 150-200 words total
- Age appropriate for 4-10 year olds
- Include simple dialogue
- Happy, uplifting ending
- Mention the character moving or being active (like in a video)
- Use simple, engaging language
- Include emojis in the title

Format: Title on first line, then story.`;
}

function generateFallbackStory(analysis, theme) {
    const character = analysis.main_category;
    
    const stories = {
        adventure: `🌟 The Amazing ${character} Adventure

Once upon a time, there was a wonderful ${character} just like in your drawing! This special ${character} woke up one morning feeling very excited.

"Today feels like an adventure day!" said the happy ${character}.

The ${character} decided to explore the magical forest nearby. As they moved through the colorful trees, dancing and playing, they discovered a hidden garden full of singing flowers!

"Hello there!" called the flowers. "We've been waiting for someone special like you!"

The ${character} learned that they had a magical gift - they could make flowers bloom just by dancing near them! Soon, the whole garden was filled with beautiful, colorful flowers.

"This is the best adventure ever!" laughed the ${character}, spinning and twirling with joy.

From that day on, the ${character} visited the garden every day, spreading happiness wherever they went.

The End! 🌈`,

        friendship: `💕 The ${character}'s New Friend

There once was a lovely ${character} who loved to play and explore. One sunny day, while moving happily through the meadow, the ${character} heard a small voice.

"Help! Help!" called the tiny voice.

The kind ${character} looked around and found a little butterfly stuck under a leaf.

"Don't worry, I'll help you!" said the ${character}, gently lifting the leaf.

"Thank you so much!" said the butterfly. "You're so kind! Would you like to be friends?"

"Yes!" exclaimed the ${character}, dancing with excitement.

From that day on, the ${character} and the butterfly became the best of friends. They played together every day, sharing stories and helping other animals in the forest.

The ${character} learned that the best adventures happen when you share them with a friend.

The End! 🦋`,

        learning: `📚 The Wise ${character}

In a magical land, there lived a curious ${character} who loved to learn new things. Every day, the ${character} would dance and move around, exploring the world with wonder.

One day, the ${character} met an old, wise owl.

"I can teach you something special," hooted the owl. "But you must promise to share what you learn with others."

"I promise!" said the eager ${character}.

The owl taught the ${character} how to make rainbow bridges appear by being kind to others. The ${character} practiced and practiced, moving gracefully and spreading kindness everywhere.

Soon, beautiful rainbow bridges connected all the homes in the land, and everyone could visit their friends easily!

"Learning is wonderful," said the ${character}, "but sharing what you learn makes it even more magical!"

The End! 🌈`
    };
    
    return stories[theme] || stories.adventure;
}

// =================
// SAFETY CHECK
// =================

async function checkContentSafety(text) {
    try {
        const response = await fetch(`${CONFIG.API_BASE}/check-safety`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify({ text })
        });
        
        if (response.ok) {
            const data = await response.json();
            return data.is_safe;
        }
        
        return true; // Default to safe if check fails
    } catch (error) {
        Utils.error('Safety check failed:', error);
        return true; // Default to safe if check fails
    }
}

// =================
// FINAL RESULTS DISPLAY
// =================

function displayFinalResults() {
    document.getElementById('story-result').classList.remove('hidden');
    
    // Display final images and video
    if (drawingFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('final-drawing').src = e.target.result;
        };
        reader.readAsDataURL(drawingFile);
    }
    
    if (characterImage) {
        document.getElementById('final-character').src = characterImage;
    }
    
    if (characterVideo) {
        const finalVideoContainer = document.getElementById('final-video');
        
        // Check if it's a video or image
        if (characterVideo.includes('video/mp4')) {
            const videoElement = document.createElement('video');
            videoElement.src = characterVideo;
            videoElement.controls = true;
            videoElement.loop = true;
            videoElement.style.maxWidth = '100%';
            videoElement.style.borderRadius = '10px';
            finalVideoContainer.innerHTML = '';
            finalVideoContainer.appendChild(videoElement);
        } else {
            const imgElement = document.createElement('img');
            imgElement.src = characterVideo;
            imgElement.style.maxWidth = '100%';
            imgElement.style.borderRadius = '10px';
            finalVideoContainer.innerHTML = '';
            finalVideoContainer.appendChild(imgElement);
        }
    }
}

function addStoryVideoOption() {
    // Only add if we have both character and story, and haven't already added it
    if (!characterImage || !generatedStory) return;
    
    const storyContainer = document.querySelector('.story-container');
    if (!storyContainer || storyContainer.querySelector('.story-video-option')) return;
    
    // Create story video option
    const storyVideoDiv = document.createElement('div');
    storyVideoDiv.className = 'story-video-option';
    storyVideoDiv.style.cssText = `
        margin-top: 2rem;
        padding: 1.5rem;
        background: linear-gradient(135deg, rgba(255, 107, 157, 0.1), rgba(78, 205, 196, 0.1));
        border-radius: 15px;
        border: 2px dashed var(--primary-color);
        text-align: center;
    `;
    
    storyVideoDiv.innerHTML = `
        <h4 style="color: var(--primary-color); margin-bottom: 1rem; font-family: var(--font-heading);">
            🎬 Make Your Story Come Alive!
        </h4>
        <p style="margin-bottom: 1.5rem; color: #666;">
            Create a magical video that brings your story to life with multiple scenes!
        </p>
        <button class="magic-btn primary" onclick="createStoryVideo()" style="margin-right: 1rem;">
            🎥 Create Story Video!
        </button>
        <button class="magic-btn secondary" onclick="createEnhancedVideo()" style="margin-left: 1rem;">
            ✨ Enhanced Character Video
        </button>
    `;
    
    storyContainer.appendChild(storyVideoDiv);
}

async function createEnhancedVideo() {
    if (!characterImage) {
        showNotification('Need character for enhanced video', 'warning');
        return;
    }
    
    showLoader('Creating enhanced character video... 🎬✨', 180000);
    
    try {
        const enhancedRequest = {
            image: characterImage,
            story: generatedStory || '',
            type: 'enhanced'
        };
        
        const response = await fetch(`${CONFIG.API_BASE}/create-story-video`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify(enhancedRequest)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            characterVideo = data.video_data;
            
            // Update the main video display
            const videoContainer = document.getElementById('video-container');
            videoContainer.innerHTML = '';
            
            const videoElement = document.createElement('video');
            videoElement.src = data.video_data;
            videoElement.controls = true;
            videoElement.autoplay = true;
            videoElement.loop = true;
            videoElement.style.maxWidth = '100%';
            videoElement.style.borderRadius = '15px';
            
            videoContainer.appendChild(videoElement);
            
            // Update final results
            displayFinalResults();
            
            hideLoader();
            showNotification('Enhanced character video created! 🌟', 'success');
        } else {
            throw new Error(data.error || 'Enhanced video creation failed');
        }
    } catch (error) {
        hideLoader();
        showNotification(`Enhanced video creation failed: ${error.message}`, 'error');
    }
}

// =================
// ACTION FUNCTIONS
// =================

function downloadResults() {
    showNotification('Preparing downloads...', 'info');
    
    // Download original drawing
    if (drawingFile) {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(drawingFile);
        link.download = `original-drawing.${drawingFile.name.split('.').pop()}`;
        link.click();
    }
    
    // Download character image
    if (characterImage) {
        const link = document.createElement('a');
        link.href = characterImage;
        link.download = 'ai-character.png';
        link.click();
    }
    
    // Download story as text file
    if (generatedStory) {
        const blob = new Blob([generatedStory], { type: 'text/plain' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'magical-story.txt';
        link.click();
    }
    
    showNotification('Downloads started! Check your downloads folder 📁', 'success');
}

function startOver() {
    if (confirm('Are you sure you want to start over? This will clear all your current work.')) {
        // Reset all variables
        currentStep = 1;
        drawingFile = null;
        drawingAnalysis = null;
        characterImage = null;
        characterVideo = null;
        generatedStory = null;
        selectedStyle = 'cartoon';
        selectedMotion = 'gentle';
        selectedTheme = 'adventure';
        
        // Reset UI
        showStep(1);
        document.getElementById('drawing-preview').classList.add('hidden');
        document.getElementById('drawing-input').value = '';
        
        // Reset selectors
        document.querySelectorAll('.style-btn, .motion-btn, .theme-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector('[data-style="cartoon"]').classList.add('active');
        document.querySelector('[data-motion="gentle"]').classList.add('active');
        document.querySelector('[data-theme="adventure"]').classList.add('active');
        
        showNotification('Ready for a new magical creation! 🎨', 'info');
    }
}

function shareResults() {
    if (navigator.share && generatedStory) {
        navigator.share({
            title: 'My Magical AI Story',
            text: generatedStory,
            url: window.location.href
        }).then(() => {
            showNotification('Story shared successfully! 📤', 'success');
        }).catch((error) => {
            Utils.error('Share failed:', error);
            fallbackShare();
        });
    } else {
        fallbackShare();
    }
}

function fallbackShare() {
    if (generatedStory) {
        navigator.clipboard.writeText(generatedStory).then(() => {
            showNotification('Story copied to clipboard! Share it with your family! 📋', 'success');
        }).catch(() => {
            showNotification('Please manually copy the story to share it', 'info');
        });
    }
}

// =================
// UTILITY FUNCTIONS
// =================

function showStep(stepNumber) {
    // Hide all steps
    document.querySelectorAll('.magic-step').forEach(step => {
        step.classList.add('hidden');
        step.classList.remove('active');
    });
    
    // Show target step
    const targetStep = document.getElementById(`step-${stepNumber}`);
    if (targetStep) {
        targetStep.classList.remove('hidden');
        targetStep.classList.add('active');
        currentStep = stepNumber;
        
        // Scroll to top
        targetStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function showLoader(message, timeout = 10000) {
    const overlay = document.getElementById('loading-overlay');
    const title = document.getElementById('loading-title');
    const messageEl = document.getElementById('loading-message');
    
    title.textContent = 'Working magic...';
    messageEl.textContent = message;
    
    overlay.classList.remove('hidden');
    
    // Auto-hide after timeout (safety measure)
    setTimeout(() => {
        if (!overlay.classList.contains('hidden')) {
            Utils.log('Auto-hiding loader after timeout');
            hideLoader();
        }
    }, timeout);
}

function hideLoader() {
    document.getElementById('loading-overlay').classList.add('hidden');
}

function showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container');
    const notification = document.createElement('div');
    
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    container.appendChild(notification);
    
    // Auto-remove after duration
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, CONFIG.NOTIFICATION_DURATION);
    
    Utils.log(`Notification [${type}]:`, message);
}
