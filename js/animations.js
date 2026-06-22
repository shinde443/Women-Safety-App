// Animation controller
class AnimationController {
    constructor() {
        this.animations = new Map();
        this.observers = new Map();
        this.init();
    }
    
    init() {
        this.setupScrollAnimations();
        this.setupHoverAnimations();
        this.setupLoadingAnimations();
        this.setupParticleEffects();
    }
    
    // Setup scroll-triggered animations
    setupScrollAnimations() {
        const observerOptions = {
            threshold: [0.1, 0.5, 0.8],
            rootMargin: '0px 0px -50px 0px'
        };
        
        const scrollObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                this.handleScrollAnimation(entry);
            });
        }, observerOptions);
        
        // Observe all elements with scroll animation classes
        document.querySelectorAll('.animate-on-scroll, .fade-in-up, .slide-in-left, .slide-in-right').forEach(el => {
            scrollObserver.observe(el);
        });
        
        this.observers.set('scroll', scrollObserver);
    }
    
    handleScrollAnimation(entry) {
        const element = entry.target;
        const ratio = entry.intersectionRatio;
        
        if (entry.isIntersecting) {
            if (element.classList.contains('animate-on-scroll')) {
                element.classList.add('in-view');
                this.addParallaxEffect(element);
            }
            
            if (element.classList.contains('fade-in-up')) {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
            
            if (element.classList.contains('slide-in-left')) {
                element.style.opacity = '1';
                element.style.transform = 'translateX(0)';
            }
            
            if (element.classList.contains('slide-in-right')) {
                element.style.opacity = '1';
                element.style.transform = 'translateX(0)';
            }
            
            // Trigger staggered animations for children
            if (element.dataset.staggerChildren) {
                this.staggerChildAnimations(element);
            }
            
            // Progress bar animations
            if (element.classList.contains('progress')) {
                this.animateProgressBar(element);
            }
        }
    }
    
    // Add parallax effect to elements
    addParallaxEffect(element) {
        if (element.dataset.parallax === 'true') {
            const speed = parseFloat(element.dataset.parallaxSpeed) || 0.5;
            
            const updateParallax = () => {
                const rect = element.getBoundingClientRect();
                const scrolled = window.pageYOffset;
                const offset = scrolled * speed;
                
                element.style.transform = `translateY(${offset}px)`;
            };
            
            window.addEventListener('scroll', updateParallax, { passive: true });
        }
    }
    
    // Stagger child animations
    staggerChildAnimations(parent) {
        const children = parent.children;
        const delay = parseInt(parent.dataset.staggerDelay) || 100;
        
        Array.from(children).forEach((child, index) => {
            setTimeout(() => {
                child.classList.add('animate-in');
            }, index * delay);
        });
    }
    
    // Animate progress bars
    animateProgressBar(progressElement) {
        const targetWidth = progressElement.dataset.progress || '0';
        const duration = parseInt(progressElement.dataset.duration) || 2000;
        
        let startWidth = 0;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function (ease-out)
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentWidth = startWidth + (parseInt(targetWidth) - startWidth) * easeOut;
            
            progressElement.style.width = `${currentWidth}%`;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                progressElement.classList.add('animation-complete');
                this.triggerCountUp(progressElement);
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    // Count up animation for numbers
    triggerCountUp(element) {
        const target = element.closest('.stat');
        if (target) {
            const numberElement = target.querySelector('.stat-number, .percentage');
            if (numberElement) {
                this.countUpAnimation(numberElement);
            }
        }
    }
    
    countUpAnimation(element) {
        const targetValue = parseInt(element.textContent) || 0;
        const duration = 2000;
        const startTime = performance.now();
        const isPercentage = element.textContent.includes('%');
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.floor(targetValue * easeOut);
            
            element.textContent = isPercentage ? `${currentValue}%` : currentValue;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        element.textContent = isPercentage ? '0%' : '0';
        requestAnimationFrame(animate);
    }
    
    // Setup hover animations
    setupHoverAnimations() {
        // Card hover effects
        document.querySelectorAll('.quiz-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                this.addGlowEffect(card);
                this.animateCardIcon(card);
            });
            
            card.addEventListener('mouseleave', () => {
                this.removeGlowEffect(card);
            });
        });
        
        // Button hover effects
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                this.addButtonRipple(btn);
            });
        });
        
        // Social link hover effects
        document.querySelectorAll('.social-link').forEach(link => {
            link.addEventListener('mouseenter', () => {
                this.addSocialHover(link);
            });
        });
    }
    
    addGlowEffect(element) {
        element.style.boxShadow = '0 10px 40px rgba(59, 130, 246, 0.3)';
        element.style.transition = 'all 0.3s ease-out';
    }
    
    removeGlowEffect(element) {
        element.style.boxShadow = '';
    }
    
    animateCardIcon(card) {
        const icon = card.querySelector('.quiz-card-icon i');
        if (icon) {
            icon.style.transform = 'scale(1.1) rotate(5deg)';
            icon.style.transition = 'all 0.3s ease-out';
            
            setTimeout(() => {
                icon.style.transform = '';
            }, 300);
        }
    }
    
    addButtonRipple(button) {
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (event.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (event.clientY - rect.top - size / 2) + 'px';
        ripple.classList.add('ripple');
        
        button.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }
    
    addSocialHover(link) {
        link.style.transform = 'translateY(-3px) scale(1.05)';
        link.style.boxShadow = '0 5px 15px rgba(0,0,0,0.2)';
    }
    
    // Setup loading animations
    setupLoadingAnimations() {
        this.createFloatingParticles();
        this.setupTypingAnimation();
        this.setupPulseEffects();
    }
    
    createFloatingParticles() {
        const hero = document.querySelector('.hero');
        if (!hero) return;
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'floating-particle';
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 4 + 2}px;
                height: ${Math.random() * 4 + 2}px;
                background: rgba(255, 255, 255, 0.5);
                border-radius: 50%;
                animation: float ${Math.random() * 20 + 10}s linear infinite;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                pointer-events: none;
            `;
            hero.appendChild(particle);
        }
        
        // Add floating animation keyframes
        if (!document.querySelector('#floating-particles-style')) {
            const style = document.createElement('style');
            style.id = 'floating-particles-style';
            style.textContent = `
                @keyframes float {
                    0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
                    10% { opacity: 1; }
                    90% { opacity: 1; }
                    100% { transform: translateY(-100vh) rotate(360deg); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }
    
    setupTypingAnimation() {
        const typingElements = document.querySelectorAll('.typing-animation');
        
        typingElements.forEach(element => {
            const text = element.textContent;
            element.textContent = '';
            element.style.borderRight = '2px solid currentColor';
            
            let index = 0;
            const typeInterval = setInterval(() => {
                element.textContent += text[index];
                index++;
                
                if (index >= text.length) {
                    clearInterval(typeInterval);
                    setTimeout(() => {
                        element.style.borderRight = '';
                    }, 1000);
                }
            }, 100);
        });
    }
    
    setupPulseEffects() {
        const pulseElements = document.querySelectorAll('.pulse-on-load');
        
        pulseElements.forEach((element, index) => {
            setTimeout(() => {
                element.classList.add('pulse');
            }, index * 200);
        });
    }
    
    setupParticleEffects() {
        // Mouse trail effect
        let mouseTrail = [];
        const maxTrailLength = 10;
        
        document.addEventListener('mousemove', (e) => {
            if (document.body.classList.contains('mouse-trail-enabled')) {
                mouseTrail.push({
                    x: e.clientX,
                    y: e.clientY,
                    timestamp: Date.now()
                });
                
                if (mouseTrail.length > maxTrailLength) {
                    mouseTrail.shift();
                }
                
                this.updateMouseTrail(mouseTrail);
            }
        });
    }
    
    updateMouseTrail(trail) {
        // Remove old trail elements
        document.querySelectorAll('.mouse-trail-dot').forEach(dot => dot.remove());
        
        trail.forEach((point, index) => {
            const dot = document.createElement('div');
            dot.className = 'mouse-trail-dot';
            dot.style.cssText = `
                position: fixed;
                width: ${6 - (index * 0.5)}px;
                height: ${6 - (index * 0.5)}px;
                background: rgba(59, 130, 246, ${1 - (index * 0.1)});
                border-radius: 50%;
                left: ${point.x}px;
                top: ${point.y}px;
                pointer-events: none;
                z-index: 9999;
                transition: opacity 0.3s ease-out;
            `;
            document.body.appendChild(dot);
            
            setTimeout(() => {
                dot.style.opacity = '0';
                setTimeout(() => dot.remove(), 300);
            }, 100);
        });
    }
    
    // Public methods for manual animation triggers
    animateElement(element, animation, options = {}) {
        const {
            duration = 300,
            easing = 'ease-out',
            delay = 0
        } = options;
        
        setTimeout(() => {
            element.style.transition = `all ${duration}ms ${easing}`;
            element.classList.add(animation);
            
            setTimeout(() => {
                element.classList.remove(animation);
            }, duration);
        }, delay);
    }
    
    staggerAnimation(elements, animation, staggerDelay = 100) {
        elements.forEach((element, index) => {
            setTimeout(() => {
                this.animateElement(element, animation);
            }, index * staggerDelay);
        });
    }
    
    // Cleanup method
    destroy() {
        this.observers.forEach(observer => observer.disconnect());
        this.observers.clear();
        this.animations.clear();
    }
}

// Initialize animation controller when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.animationController = new AnimationController();
});

// Add ripple effect styles
const rippleStyles = document.createElement('style');
rippleStyles.textContent = `
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.4);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyles);

// Utility functions for common animations
window.AnimationUtils = {
    fadeIn: (element, duration = 300) => {
        element.style.opacity = '0';
        element.style.transition = `opacity ${duration}ms ease-out`;
        
        requestAnimationFrame(() => {
            element.style.opacity = '1';
        });
    },
    
    fadeOut: (element, duration = 300) => {
        element.style.transition = `opacity ${duration}ms ease-out`;
        element.style.opacity = '0';
        
        return new Promise(resolve => {
            setTimeout(resolve, duration);
        });
    },
    
    slideUp: (element, duration = 300) => {
        element.style.transition = `transform ${duration}ms ease-out`;
        element.style.transform = 'translateY(-100%)';
    },
    
    slideDown: (element, duration = 300) => {
        element.style.transition = `transform ${duration}ms ease-out`;
        element.style.transform = 'translateY(0)';
    },
    
    bounce: (element) => {
        element.style.animation = 'bounce 0.6s ease-in-out';
        setTimeout(() => {
            element.style.animation = '';
        }, 600);
    },
    
    shake: (element) => {
        element.classList.add('shake');
        setTimeout(() => {
            element.classList.remove('shake');
        }, 500);
    }
};