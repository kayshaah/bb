document.addEventListener('DOMContentLoaded', () => {
    
    // --- Floating Hearts Generator ---
    const heartsContainer = document.getElementById('floating-hearts');
    const numberOfHearts = 20;

    if (heartsContainer) {
        for (let i = 0; i < numberOfHearts; i++) {
            createHeart();
        }
    }

    function createHeart() {
        const heart = document.createElement('div');
        heart.classList.add('heart-shape');
        
        // Randomize position, size, and animation delay
        const left = Math.random() * 100;
        const size = Math.random() * 10 + 10; // 10px to 20px
        const delay = Math.random() * 10;
        const duration = Math.random() * 5 + 8; // 8s to 13s

        heart.style.left = `${left}%`;
        heart.style.width = `${size}px`;
        heart.style.height = `${size}px`;
        heart.style.animationDelay = `${delay}s`;
        heart.style.animationDuration = `${duration}s`;

        // Adjust pseudo elements size based on parent size
        heart.style.setProperty('--heart-size', `${size}px`);

        heartsContainer.appendChild(heart);
    }

    // --- Scene Logic & Audio ---
    let currentSceneIndex = 0;
    const scenes = document.querySelectorAll('.scene');
    const totalScenes = scenes.length;
    
    let hasInteracted = false;
    
    // --- YouTube API Setup ---
    let ytPlayer;
    let isPlayerReady = false;

    // Load YouTube API
    const tag = document.createElement('script');
    tag.src = "https://www.youtube.com/iframe_api";
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

    // This function is called automatically by the YouTube API once it's loaded
    window.onYouTubeIframeAPIReady = function() {
        ytPlayer = new YT.Player('youtube-player', {
            height: '1',
            width: '1',
            videoId: 'YxjxWHDCpto', // Bonnie & Clyde by Red Leather
            playerVars: {
                'autoplay': 0,
                'controls': 0,
                'loop': 1,
                'playlist': 'YxjxWHDCpto' // Needed for loop to work
            },
            events: {
                'onReady': onPlayerReady
            }
        });
    };

    function onPlayerReady(event) {
        isPlayerReady = true;
        ytPlayer.setVolume(0); // Start at 0 volume for fade in
    }

    // --- Video Sequence Logic ---
    function startVideoSequence() {
        const videos = document.querySelectorAll('.fullscreen-video');
        if (!videos.length) return;
        
        let currentVideoIndex = 0;
        
        function playNextVideo() {
            if (currentVideoIndex < videos.length) {
                // Fade out previous video if it exists
                if (currentVideoIndex > 0) {
                    videos[currentVideoIndex - 1].classList.remove('active');
                }
                
                // Fade in and play current video
                const currentVideo = videos[currentVideoIndex];
                currentVideo.classList.add('active');
                
                // Ensure it plays
                const playPromise = currentVideo.play();
                if (playPromise !== undefined) {
                    playPromise.catch(error => {
                        console.log("Auto-play was prevented:", error);
                    });
                }
                
                // When it ends, play the next one
                currentVideo.onended = () => {
                    if (currentSceneIndex !== 1) return; // Stop sequence if user clicked to skip
                    currentVideoIndex++;
                    playNextVideo();
                };
            } else {
                // All videos finished! Advance to the closing scene
                advanceScene();
            }
        }
        
        playNextVideo();
    }

    // --- Photo Album Logic ---
    function startPhotoAlbum() {
        const albumContainer = document.getElementById('album-container');
        if (!albumContainer) return;
        
        // Prevent multiple instances if clicked repeatedly
        if (albumContainer.dataset.started) return;
        albumContainer.dataset.started = 'true';
        
        const totalPhotos = 45;
        let currentBatch = 0;
        const totalBatches = Math.ceil(totalPhotos / 3);
        
        function showNextBatch() {
            albumContainer.innerHTML = '';
            
            if (currentBatch >= totalBatches) {
                // We are done with all photos! Advance to the final closing scene.
                advanceScene();
                return;
            }
            
            const startIdx = currentBatch * 3;
            
            // Create DOM elements for the 3 photos
            for (let i = 0; i < 3; i++) {
                const photoNum = startIdx + i + 1;
                if (photoNum > totalPhotos) break;
                
                const polaroid = document.createElement('div');
                polaroid.classList.add('album-photo');
                
                // Add inline styles for rotation and initial hidden state
                const rotation = (Math.random() * 12) - 6;
                polaroid.style.transform = `translateY(30px) scale(0.9) rotate(${rotation}deg)`;
                polaroid.style.opacity = '0';
                polaroid.style.transition = 'all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)';
                
                const img = document.createElement('img');
                img.src = `photo${photoNum}.jpeg`;
                
                // Fallback for .jpg if .jpeg fails
                img.onerror = function() {
                    if (this.src.endsWith('.jpeg')) {
                        this.src = `photo${photoNum}.jpg`;
                    } else if (this.src.endsWith('.jpg')) {
                        this.src = `photo${photoNum}.png`;
                    }
                };
                
                polaroid.appendChild(img);
                albumContainer.appendChild(polaroid);
                
                // Fade in
                setTimeout(() => {
                    polaroid.style.opacity = '1';
                    polaroid.style.transform = `translateY(0) scale(1) rotate(${rotation}deg)`;
                }, 50 + (i * 200)); // Staggered fade in
                
                // Fade out
                setTimeout(() => {
                    if (currentSceneIndex !== 2) return;
                    polaroid.style.opacity = '0';
                    polaroid.style.transform = `translateY(-30px) scale(0.9) rotate(${rotation}deg)`;
                }, 4000 + (i * 100)); // Staggered fade out
            }
            
            // Wait for exit animation, then show next batch
            setTimeout(() => {
                if (currentSceneIndex !== 2) return;
                currentBatch++;
                showNextBatch();
            }, 5000);
        }
        
        // Wait exactly 3 seconds for the intro text to fade out via CSS, then show photos
        const introText = document.getElementById('album-intro-text');
        if (introText) {
            setTimeout(() => {
                if (currentSceneIndex !== 2) return;
                introText.style.display = 'none';
                showNextBatch();
            }, 4000);
        } else {
            showNextBatch();
        }
    }

    // Advance to next scene
    let isTransitioning = false;

    function advanceScene() {
        if (currentSceneIndex < totalScenes - 1 && !isTransitioning) {
            isTransitioning = true;
            
            const transitionContainer = document.getElementById('transition-hearts');
            if (transitionContainer) {
                // Generate hearts
                const numHearts = 40;
                for (let i = 0; i < numHearts; i++) {
                    const heart = document.createElement('i');
                    heart.setAttribute('data-lucide', 'heart');
                    heart.setAttribute('fill', '#ff4d6d');
                    heart.classList.add('transition-heart');
                    
                    // Randomize properties
                    const size = Math.random() * 24 + 16; // 16px to 40px
                    const left = Math.random() * 100;
                    const duration = Math.random() * 1.5 + 1.5; // 1.5s to 3s
                    const delay = Math.random() * 0.8; // 0 to 0.8s
                    
                    heart.style.width = `${size}px`;
                    heart.style.height = `${size}px`;
                    heart.style.left = `${left}vw`;
                    heart.style.animationDuration = `${duration}s`;
                    heart.style.animationDelay = `${delay}s`;
                    
                    transitionContainer.appendChild(heart);
                }
                
                lucide.createIcons({ root: transitionContainer });
                
                // Midway through the shower, switch the scenes
                setTimeout(() => {
                    scenes[currentSceneIndex].classList.remove('active');
                    currentSceneIndex++;
                    scenes[currentSceneIndex].classList.add('active');
                    
                    // Hide the hero prompt so it's not visible behind the video player
                    const heroPrompt = document.getElementById('hero-prompt');
                    if (heroPrompt) heroPrompt.style.display = 'none';
                    
                    // If we just transitioned to the video scene, start the sequence
                    if (currentSceneIndex === 1) {
                        startVideoSequence();
                    }
                    
                    // If we just transitioned to the photo album scene, start the album
                    if (currentSceneIndex === 2) {
                        startPhotoAlbum();
                    }
                }, 1200); // Wait 1.2s for screen to fill with falling hearts
                
                // Clean up hearts after they all fall
                setTimeout(() => {
                    transitionContainer.innerHTML = '';
                    isTransitioning = false;
                }, 4000); 
                
            } else {
                // Fallback
                scenes[currentSceneIndex].classList.remove('active');
                currentSceneIndex++;
                scenes[currentSceneIndex].classList.add('active');
                
                const heroPrompt = document.getElementById('hero-prompt');
                if (heroPrompt) heroPrompt.style.display = 'none';
                
                if (currentSceneIndex === 1) {
                    startVideoSequence();
                }
                
                if (currentSceneIndex === 2) {
                    startPhotoAlbum();
                }
                
                isTransitioning = false;
            }
        }
    }

    // Handle Unwrapping Animation
    const unwrapBtn = document.getElementById('unwrap-btn');
    const scissors = document.getElementById('scissors');
    const cutLine = document.getElementById('cut-line');
    const leftPanel = document.getElementById('left-panel');
    const rightPanel = document.getElementById('right-panel');
    const giftOverlay = document.getElementById('gift-overlay');

    if (unwrapBtn) {
        unwrapBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent document click
            
            // Hide button
            unwrapBtn.style.opacity = '0';
            unwrapBtn.style.pointerEvents = 'none';

            // Start cut animation
            scissors.classList.add('cutting');
            cutLine.classList.add('cutting');

            // Wait for cut animation to finish (1.5s), then split panels
            setTimeout(() => {
                leftPanel.classList.add('split');
                rightPanel.classList.add('split');
                
                // Trigger the first scene animations exactly as the gift starts opening!
                scenes[0].classList.add('active');
                
                // Wait for panels to slide away (1.5s), then remove overlay completely
                setTimeout(() => {
                    giftOverlay.style.display = 'none';
                    hasInteracted = true;
                    
                    // Fade in the music toggle button
                    const musicToggle = document.getElementById('music-toggle');
                    if (musicToggle) {
                        musicToggle.style.opacity = '1';
                        musicToggle.style.pointerEvents = 'auto';
                    }

                    // Start 3 second timer for music
                    setTimeout(() => {
                        if (isPlayerReady && ytPlayer) {
                            ytPlayer.playVideo();
                            
                            // Fade in the music over 2 seconds
                            let vol = 0;
                            const fadeAudio = setInterval(() => {
                                if (vol < 50) { // Max volume 50/100
                                    vol += 5;
                                    ytPlayer.setVolume(vol);
                                } else {
                                    clearInterval(fadeAudio);
                                }
                            }, 200);
                        }
                    }, 3000);

                }, 1500);
            }, 1500);
        });
    }

    // Handle clicks anywhere on the document (to advance scenes)
    document.addEventListener('click', (e) => {
        // Only advance scenes if the gift is unwrapped
        if (!hasInteracted) return;

        // Removed manual advancing blocker so you can click to skip scenes for testing!
        // if (currentSceneIndex === 1 || currentSceneIndex === 2) return;
        
        // If we are on the final scene (closing), clicking anywhere reloads the page to replay
        if (currentSceneIndex === totalScenes - 1) {
            window.location.reload();
            return;
        }

        // Advance scene
        advanceScene();
    });

    // Music Toggle Logic
    const musicToggle = document.getElementById('music-toggle');
    const musicIcon = document.getElementById('music-icon');
    let isPlaying = true;

    if (musicToggle) {
        musicToggle.addEventListener('click', (e) => {
            e.stopPropagation(); // Don't advance scene when clicking toggle
            
            if (!isPlayerReady || !ytPlayer) return;

            if (isPlaying) {
                ytPlayer.pauseVideo();
                musicIcon.setAttribute('data-lucide', 'music-4');
            } else {
                ytPlayer.playVideo();
                musicIcon.setAttribute('data-lucide', 'music');
            }
            isPlaying = !isPlaying;
            lucide.createIcons(); // Refresh the icon
        });
    }

});
