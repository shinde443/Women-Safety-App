// Main JavaScript for QuizMaster
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initNavigation();
    initAnimations();
    initFeedback();
    generateQuizCards();
    initScrollEffects();
});

// Navigation functionality
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // Mobile menu toggle
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    // Close mobile menu when clicking on links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
    
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', handleSearch);
}

// Handle search functionality
function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    const quizCards = document.querySelectorAll('.quiz-card');
    
    quizCards.forEach(card => {
        const title = card.querySelector('.quiz-card-title').textContent.toLowerCase();
        const list = card.querySelector('.quiz-list').textContent.toLowerCase();
        
        if (title.includes(query) || list.includes(query)) {
            card.style.display = 'block';
            card.style.animation = 'fadeInUp 0.5s ease-out';
        } else {
            card.style.display = query === '' ? 'block' : 'none';
        }
    });
}

// Scroll to quizzes section
function scrollToQuizzes() {
    document.getElementById('quizSection').scrollIntoView({
        behavior: 'smooth'
    });
}

// Generate quiz cards
function generateQuizCards() {
    const quizGrid = document.getElementById('quizGrid');
    const languages = [
        {
            name: 'JavaScript',
            icon: 'fab fa-js-square',
            color: 'linear-gradient(135deg, #f7df1e, #f0db4f)',
            quizzes: [
                'Variables and Data Types',
                'Functions and Scope',
                'DOM Manipulation',
                'Event Handling',
                'Async/Await & Promises',
                'ES6+ Features',
                'Array Methods',
                'Object-Oriented Programming',
                'Error Handling',
                'Module Systems'
            ]
        },
        {
            name: 'Python',
            icon: 'fab fa-python',
            color: 'linear-gradient(135deg, #3776ab, #ffd343)',
            quizzes: [
                'Basic Syntax',
                'Data Structures',
                'Object-Oriented Programming',
                'File Handling',
                'Exception Handling',
                'Modules and Packages',
                'Lambda Functions',
                'Decorators',
                'Generators',
                'Regular Expressions'
            ]
        },
        {
            name: 'Java',
            icon: 'fab fa-java',
            color: 'linear-gradient(135deg, #ed8b00, #f89820)',
            quizzes: [
                'Basic Syntax',
                'Classes and Objects',
                'Inheritance',
                'Polymorphism',
                'Exception Handling',
                'Collections Framework',
                'Multithreading',
                'File I/O',
                'JDBC',
                'Design Patterns'
            ]
        },
        {
            name: 'C++',
            icon: 'fas fa-code',
            color: 'linear-gradient(135deg, #00599c, #004482)',
            quizzes: [
                'Basic Syntax',
                'Pointers and References',
                'Classes and Objects',
                'Inheritance',
                'Virtual Functions',
                'Templates',
                'STL Containers',
                'Memory Management',
                'Operator Overloading',
                'File Handling'
            ]
        },
        {
            name: 'HTML',
            icon: 'fab fa-html5',
            color: 'linear-gradient(135deg, #e34f26, #f06529)',
            quizzes: [
                'Basic Structure',
                'Semantic Elements',
                'Forms and Input',
                'Tables',
                'Multimedia Elements',
                'Meta Tags',
                'Accessibility',
                'HTML5 APIs',
                'Canvas Element',
                'Web Components'
            ]
        },
        {
            name: 'CSS',
            icon: 'fab fa-css3-alt',
            color: 'linear-gradient(135deg, #1572b6, #33a9dc)',
            quizzes: [
                'Selectors',
                'Box Model',
                'Flexbox',
                'Grid Layout',
                'Responsive Design',
                'Animations',
                'Transforms',
                'Pseudo-classes',
                'CSS Variables',
                'Media Queries'
            ]
        },
        {
            name: 'React',
            icon: 'fab fa-react',
            color: 'linear-gradient(135deg, #61dafb, #21232a)',
            quizzes: [
                'Components',
                'JSX Syntax',
                'State Management',
                'Props',
                'Event Handling',
                'Lifecycle Methods',
                'Hooks',
                'Context API',
                'Routing',
                'Testing'
            ]
        },
        {
            name: 'PHP',
            icon: 'fab fa-php',
            color: 'linear-gradient(135deg, #777bb4, #8892bf)',
            quizzes: [
                'Basic Syntax',
                'Variables and Types',
                'Functions',
                'Arrays',
                'Object-Oriented Programming',
                'Form Handling',
                'File Operations',
                'Database Connectivity',
                'Session Management',
                'Security Best Practices'
            ]
        },
        {
            name: 'SQL',
            icon: 'fas fa-database',
            color: 'linear-gradient(135deg, #336791, #4f94cd)',
            quizzes: [
                'Basic Queries',
                'Joins',
                'Subqueries',
                'Functions',
                'Views',
                'Stored Procedures',
                'Triggers',
                'Indexing',
                'Normalization',
                'Performance Optimization'
            ]
        }
    ];
    
    languages.forEach((language, index) => {
        const card = createQuizCard(language, index);
        quizGrid.appendChild(card);
    });
    
    // Add animation delay to cards
    setTimeout(() => {
        document.querySelectorAll('.quiz-card').forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('animate-on-scroll', 'in-view');
            }, index * 100);
        });
    }, 500);
}

// Create individual quiz card
function createQuizCard(language, index) {
    const card = document.createElement('div');
    card.className = 'quiz-card quiz-card-hover-effect';
    
    const quizList = language.quizzes.map(quiz => `<li>${quiz}</li>`).join('');
    
    card.innerHTML = `
        <div class="quiz-card-header">
            <div class="quiz-card-icon" style="background: ${language.color}">
                <i class="${language.icon}"></i>
            </div>
            <div>
                <h3 class="quiz-card-title">${language.name}</h3>
                <p class="quiz-card-count">${language.quizzes.length} quizzes available</p>
            </div>
        </div>
        <ul class="quiz-list">
            ${quizList}
        </ul>
        <button class="btn quiz-start-btn" onclick="startQuiz('${language.name}', ${JSON.stringify(language.quizzes).replace(/"/g, "'")})">
            <i class="fas fa-play"></i>
            Start ${language.name} Quiz
        </button>
    `;
    
    return card;
}

// Initialize animations
function initAnimations() {
    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, observerOptions);
    
    // Observe elements with animate-on-scroll class
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });
    
    // Animate progress bars when they come into view
    const progressBars = document.querySelectorAll('.progress');
    const progressObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progress = entry.target;
                const targetWidth = progress.dataset.progress + '%';
                progress.style.width = targetWidth;
                progress.classList.add('progress-animate');
            }
        });
    }, observerOptions);
    
    progressBars.forEach(bar => {
        progressObserver.observe(bar);
    });
}

// Initialize feedback system
function initFeedback() {
    const stars = document.querySelectorAll('#overallStars i');
    const feedbackForm = document.getElementById('feedbackForm');
    let currentRating = 0;
    
    // Star rating functionality
    stars.forEach((star, index) => {
        star.addEventListener('mouseover', () => {
            highlightStars(index + 1);
        });
        
        star.addEventListener('click', () => {
            currentRating = index + 1;
            setRating(currentRating);
        });
    });
    
    document.getElementById('overallStars').addEventListener('mouseleave', () => {
        setRating(currentRating);
    });
    
    // Feedback form submission
    feedbackForm.addEventListener('submit', handleFeedbackSubmit);
}

function highlightStars(rating) {
    const stars = document.querySelectorAll('#overallStars i');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

function setRating(rating) {
    const stars = document.querySelectorAll('#overallStars i');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
            star.classList.add('star-bounce');
            setTimeout(() => star.classList.remove('star-bounce'), 300);
        } else {
            star.classList.remove('active');
        }
    });
}

function handleFeedbackSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const feedback = {
        rating: document.querySelectorAll('#overallStars i.active').length,
        message: e.target.querySelector('textarea').value,
        email: e.target.querySelector('input[type="email"]').value
    };
    
    // Simulate form submission
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;
    
    setTimeout(() => {
        submitBtn.classList.remove('btn-loading');
        submitBtn.disabled = false;
        showNotification('Thank you for your feedback!', 'success');
        e.target.reset();
        setRating(0);
    }, 2000);
}

// Initialize scroll effects
function initScrollEffects() {
    // Parallax effect for hero section
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero');
        if (hero) {
            hero.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
    });
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation' : 'info'}-circle"></i>
        ${message}
    `;
    
    // Add notification styles if not exist
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 100px;
                right: 20px;
                padding: 16px 24px;
                border-radius: 8px;
                color: white;
                z-index: 3000;
                animation: slideInRight 0.3s ease-out;
                display: flex;
                align-items: center;
                gap: 8px;
                max-width: 400px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }
            .notification-success { background: var(--success-500); }
            .notification-error { background: var(--error-500); }
            .notification-info { background: var(--primary-500); }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out forwards';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Open feedback modal (for contact us)
function openFeedbackModal() {
    showNotification('Contact form will be available soon!', 'info');
}

// Utility function for smooth scrolling
function smoothScrollTo(target) {
    document.querySelector(target).scrollIntoView({
        behavior: 'smooth'
    });
}