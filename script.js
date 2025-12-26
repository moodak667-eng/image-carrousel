class ImageCarousel {
    constructor() {
        this.currentSlide = 0;
        this.totalSlides = 0;
        this.isPlaying = true;
        this.intervalId = null;
        this.intervalDuration = 3000; // 3 secondes par défaut
        this.autoRestart = true;
        this.showCaptions = true;
        this.keyboardControl = true;
        this.isFullscreen = false;

        this.initializeElements();
        this.attachEventListeners();
        this.initializeSlides();
        this.startAutoPlay();
        this.updateUI();
    }

    initializeElements() {
        // Éléments principaux
        this.carousel = document.querySelector('.carousel');
        this.track = document.querySelector('.carousel-track');
        this.slides = document.querySelectorAll('.slide');
        this.indicators = document.querySelectorAll('.indicator');
        this.thumbnails = document.querySelectorAll('.thumbnail');

        // Contrôles
        this.prevBtn = document.querySelector('.carousel-control.prev');
        this.nextBtn = document.querySelector('.carousel-control.next');
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.restartBtn = document.getElementById('restartBtn');

        // Paramètres
        this.speedSlider = document.getElementById('speedSlider');
        this.speedValue = document.getElementById('speedValue');
        this.autoRestartCheckbox = document.getElementById('autoRestart');
        this.showCaptionsCheckbox = document.getElementById('showCaptions');
        this.keyboardControlCheckbox = document.getElementById('keyboardControl');

        // Informations
        this.currentSlideDisplay = document.getElementById('currentSlide');
        this.totalSlidesDisplay = document.getElementById('totalSlides');
        this.playStateDisplay = document.getElementById('playState');

        // Plein écran
        this.fullscreenBtn = document.getElementById('fullscreenBtn');
        this.fullscreenOverlay = document.getElementById('fullscreenOverlay');
        this.fullscreenClose = document.getElementById('fullscreenClose');
        this.fullscreenTrack = document.querySelector('.fullscreen-track');
        this.fullscreenPrev = document.querySelector('.fullscreen-control.prev');
        this.fullscreenNext = document.querySelector('.fullscreen-control.next');

        this.totalSlides = this.slides.length;
    }

    attachEventListeners() {
        // Navigation
        this.prevBtn.addEventListener('click', () => this.previousSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());

        // Indicateurs
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goToSlide(index));
        });

        // Miniatures
        this.thumbnails.forEach((thumbnail, index) => {
            thumbnail.addEventListener('click', () => this.goToSlide(index));
        });

        // Contrôles de lecture
        this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        this.restartBtn.addEventListener('click', () => this.restart());

        // Contrôle de vitesse
        this.speedSlider.addEventListener('input', (e) => this.updateSpeed(e.target.value));

        // Options
        this.autoRestartCheckbox.addEventListener('change', (e) => {
            this.autoRestart = e.target.checked;
        });

        this.showCaptionsCheckbox.addEventListener('change', (e) => {
            this.showCaptions = e.target.checked;
            this.toggleCaptions();
        });

        this.keyboardControlCheckbox.addEventListener('change', (e) => {
            this.keyboardControl = e.target.checked;
        });

        // Plein écran
        this.fullscreenBtn.addEventListener('click', () => this.enterFullscreen());
        this.fullscreenClose.addEventListener('click', () => this.exitFullscreen());
        this.fullscreenPrev.addEventListener('click', () => this.previousSlide());
        this.fullscreenNext.addEventListener('click', () => this.nextSlide());

        // Clavier
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        // Redimensionnement
        window.addEventListener('resize', () => this.handleResize());

        // Visibilité de la page
        document.addEventListener('visibilitychange', () => this.handleVisibilityChange());
    }

    initializeSlides() {
        // Précharger les images
        this.slides.forEach((slide, index) => {
            const img = slide.querySelector('img');
            img.onload = () => {
                slide.classList.add('loaded');
            };

            // Ajouter les slides au mode plein écran
            const fullscreenSlide = slide.cloneNode(true);
            this.fullscreenTrack.appendChild(fullscreenSlide);
        });

        this.fullscreenSlides = this.fullscreenTrack.querySelectorAll('.slide');
    }

    goToSlide(index, direction = null) {
        if (index === this.currentSlide) return;

        // Gérer les animations de transition
        const currentSlideElement = this.slides[this.currentSlide];
        const nextSlideElement = this.slides[index];

        // Appliquer les classes d'animation
        if (direction === 'next') {
            nextSlideElement.classList.add('slide-right');
        } else if (direction === 'prev') {
            nextSlideElement.classList.add('slide-left');
        }

        // Masquer l'ancienne slide
        currentSlideElement.classList.remove('active');

        // Afficher la nouvelle slide
        setTimeout(() => {
            nextSlideElement.classList.add('active');
            nextSlideElement.classList.remove('slide-left', 'slide-right');
        }, 50);

        this.currentSlide = index;
        this.updateUI();

        // Redémarrer le timer automatique si activé
        if (this.isPlaying && this.autoRestart) {
            this.restartAutoPlay();
        }
    }

    nextSlide() {
        const nextIndex = (this.currentSlide + 1) % this.totalSlides;
        this.goToSlide(nextIndex, 'next');
    }

    previousSlide() {
        const prevIndex = (this.currentSlide - 1 + this.totalSlides) % this.totalSlides;
        this.goToSlide(prevIndex, 'prev');
    }

    togglePlayPause() {
        this.isPlaying = !this.isPlaying;

        if (this.isPlaying) {
            this.startAutoPlay();
            this.playPauseBtn.innerHTML = '<i class="fas fa-pause"></i><span>Pause</span>';
        } else {
            this.stopAutoPlay();
            this.playPauseBtn.innerHTML = '<i class="fas fa-play"></i><span>Lecture</span>';
        }

        this.updateUI();
    }

    startAutoPlay() {
        if (this.intervalId) return;

        this.intervalId = setInterval(() => {
            if (this.isPlaying) {
                this.nextSlide();
            }
        }, this.intervalDuration);
    }

    stopAutoPlay() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    restartAutoPlay() {
        this.stopAutoPlay();
        if (this.isPlaying) {
            this.startAutoPlay();
        }
    }

    restart() {
        this.goToSlide(0);
        if (this.isPlaying) {
            this.restartAutoPlay();
        }
    }

    updateSpeed(value) {
        this.intervalDuration = value * 1000; // Convertir en millisecondes
        this.speedValue.textContent = value;

        if (this.isPlaying) {
            this.restartAutoPlay();
        }
    }

    toggleCaptions() {
        const slideContents = document.querySelectorAll('.slide-content');
        slideContents.forEach(content => {
            content.style.display = this.showCaptions ? 'block' : 'none';
        });
    }

    updateUI() {
        // Mettre à jour les indicateurs
        this.indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentSlide);
        });

        // Mettre à jour les miniatures
        this.thumbnails.forEach((thumbnail, index) => {
            thumbnail.classList.toggle('active', index === this.currentSlide);
        });

        // Mettre à jour les slides en plein écran
        if (this.isFullscreen) {
            this.fullscreenSlides.forEach((slide, index) => {
                slide.classList.toggle('active', index === this.currentSlide);
            });
        }

        // Mettre à jour les informations
        this.currentSlideDisplay.textContent = this.currentSlide + 1;
        this.totalSlidesDisplay.textContent = this.totalSlides;
        this.playStateDisplay.textContent = this.isPlaying ? 'En lecture' : 'En pause';

        // Mettre à jour les boutons de navigation
        this.prevBtn.disabled = this.currentSlide === 0 && !this.autoRestart;
        this.nextBtn.disabled = this.currentSlide === this.totalSlides - 1 && !this.autoRestart;
    }

    handleKeyPress(e) {
        if (!this.keyboardControl) return;

        switch (e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                this.previousSlide();
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.nextSlide();
                break;
            case ' ':
                e.preventDefault();
                this.togglePlayPause();
                break;
            case 'Home':
                e.preventDefault();
                this.goToSlide(0);
                break;
            case 'End':
                e.preventDefault();
                this.goToSlide(this.totalSlides - 1);
                break;
            case 'f':
            case 'F':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    if (this.isFullscreen) {
                        this.exitFullscreen();
                    } else {
                        this.enterFullscreen();
                    }
                }
                break;
        }

        // Navigation par numéro (1-9)
        const num = parseInt(e.key);
        if (num >= 1 && num <= 9 && num <= this.totalSlides) {
            this.goToSlide(num - 1);
        }
    }

    enterFullscreen() {
        this.isFullscreen = true;
        this.fullscreenOverlay.classList.add('show');

        // Synchroniser le slide actuel
        this.fullscreenSlides.forEach((slide, index) => {
            slide.classList.toggle('active', index === this.currentSlide);
        });

        // Désactiver le scroll
        document.body.style.overflow = 'hidden';

        // Focus sur le conteneur plein écran
        this.fullscreenOverlay.focus();
    }

    exitFullscreen() {
        this.isFullscreen = false;
        this.fullscreenOverlay.classList.remove('show');

        // Réactiver le scroll
        document.body.style.overflow = '';

        // Remettre le focus sur le bouton
        this.fullscreenBtn.focus();
    }

    handleResize() {
        // Ajuster la taille en cas de redimensionnement
        // Utile pour les appareils mobiles
    }

    handleVisibilityChange() {
        if (document.hidden) {
            // Pause automatique quand l'onglet n'est pas visible
            if (this.isPlaying) {
                this.wasPlaying = true;
                this.stopAutoPlay();
                this.updateUI();
            }
        } else {
            // Reprise automatique quand l'onglet redevient visible
            if (this.wasPlaying) {
                this.startAutoPlay();
                this.wasPlaying = false;
                this.updateUI();
            }
        }
    }

    // API publique pour contrôle externe
    play() {
        if (!this.isPlaying) {
            this.togglePlayPause();
        }
    }

    pause() {
        if (this.isPlaying) {
            this.togglePlayPause();
        }
    }

    goTo(index) {
        if (index >= 0 && index < this.totalSlides) {
            this.goToSlide(index);
        }
    }

    getCurrentSlide() {
        return this.currentSlide;
    }

    getTotalSlides() {
        return this.totalSlides;
    }

    isPlaying() {
        return this.isPlaying;
    }
}

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    const carousel = new ImageCarousel();

    // Exposition globale pour debug/développement
    window.carousel = carousel;
});

// Gestion des erreurs
window.addEventListener('error', (e) => {
    console.error('Erreur dans le carrousel:', e.message);
});

// Optimisations de performance
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Actions de redimensionnement optimisées
    }, 250);
});
