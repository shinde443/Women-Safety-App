// Classroom functionality
document.addEventListener('DOMContentLoaded', function() {
    initClassroom();
    setupTabs();
    setupFilters();
    addClassroomStyles();
});

function initClassroom() {
    // Initialize tab switching
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const category = button.dataset.category;
            switchTab(category);
        });
    });
    
    // Check URL hash for direct navigation
    const hash = window.location.hash.substring(1);
    if (hash) {
        switchTab(hash);
    }
    
    // Initialize course search
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', handleCourseSearch);
}

function setupTabs() {
    // Add click handlers for tab buttons
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('tab-button') || e.target.closest('.tab-button')) {
            const button = e.target.classList.contains('tab-button') ? e.target : e.target.closest('.tab-button');
            const category = button.dataset.category;
            switchTab(category);
        }
    });
}

function switchTab(category) {
    // Remove active class from all tabs and contents
    document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    // Add active class to selected tab and content
    const activeButton = document.querySelector(`[data-category="${category}"]`);
    const activeContent = document.getElementById(category);
    
    if (activeButton && activeContent) {
        activeButton.classList.add('active');
        activeContent.classList.add('active');
        
        // Animate course cards
        setTimeout(() => {
            const courseCards = activeContent.querySelectorAll('.course-card');
            courseCards.forEach((card, index) => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.style.transition = 'all 0.5s ease-out';
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, index * 100);
            });
        }, 100);
        
        // Update URL hash
        window.history.replaceState(null, null, `#${category}`);
    }
}

function setupFilters() {
    // Difficulty filter
    const difficultyButtons = createDifficultyFilter();
    const categoryTabs = document.querySelector('.category-tabs .container');
    
    if (categoryTabs && difficultyButtons) {
        categoryTabs.appendChild(difficultyButtons);
    }
}

function createDifficultyFilter() {
    const filterContainer = document.createElement('div');
    filterContainer.className = 'difficulty-filter';
    
    filterContainer.innerHTML = `
        <div class="filter-label">Filter by difficulty:</div>
        <div class="difficulty-buttons">
            <button class="difficulty-btn active" data-difficulty="all">All Levels</button>
            <button class="difficulty-btn" data-difficulty="beginner">Beginner</button>
            <button class="difficulty-btn" data-difficulty="intermediate">Intermediate</button>
            <button class="difficulty-btn" data-difficulty="advanced">Advanced</button>
        </div>
    `;
    
    // Add event listeners
    filterContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('difficulty-btn')) {
            // Update active button
            filterContainer.querySelectorAll('.difficulty-btn').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            
            // Filter courses
            const difficulty = e.target.dataset.difficulty;
            filterCoursesByDifficulty(difficulty);
        }
    });
    
    return filterContainer;
}

function filterCoursesByDifficulty(difficulty) {
    const courseCards = document.querySelectorAll('.course-card');
    
    courseCards.forEach(card => {
        if (difficulty === 'all' || card.dataset.difficulty === difficulty) {
            card.style.display = 'block';
            card.style.animation = 'fadeInUp 0.5s ease-out';
        } else {
            card.style.display = 'none';
        }
    });
}

function handleCourseSearch(e) {
    const query = e.target.value.toLowerCase();
    const courseCards = document.querySelectorAll('.course-card');
    
    courseCards.forEach(card => {
        const title = card.querySelector('h3').textContent.toLowerCase();
        const description = card.querySelector('p').textContent.toLowerCase();
        
        if (title.includes(query) || description.includes(query)) {
            card.style.display = 'block';
            card.style.animation = 'fadeInUp 0.5s ease-out';
        } else {
            card.style.display = query === '' ? 'block' : 'none';
        }
    });
}

function startCourse(courseId) {
    // Show course enrollment modal
    showCourseModal(courseId);
}

function showCourseModal(courseId) {
    // Create modal if it doesn't exist
    let modal = document.getElementById('courseModal');
    if (!modal) {
        modal = createCourseModal();
        document.body.appendChild(modal);
    }
    
    // Update modal content based on course
    updateCourseModalContent(modal, courseId);
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function createCourseModal() {
    const modal = document.createElement('div');
    modal.id = 'courseModal';
    modal.className = 'modal';
    
    modal.innerHTML = `
        <div class="modal-content course-modal-content">
            <div class="modal-header">
                <h3 id="courseModalTitle">Course Details</h3>
                <button class="close-modal" onclick="closeCourseModal()">&times;</button>
            </div>
            <div class="modal-body" id="courseModalBody">
                <!-- Course content will be loaded here -->
            </div>
        </div>
    `;
    
    return modal;
}

function updateCourseModalContent(modal, courseId) {
    const title = modal.querySelector('#courseModalTitle');
    const body = modal.querySelector('#courseModalBody');
    
    // Course data (in a real app, this would come from an API)
    const courseData = {
        'javascript-fundamentals': {
            title: 'JavaScript Fundamentals',
            description: 'Master the basics of JavaScript programming with hands-on exercises and real-world examples.',
            duration: '2 hours',
            questions: 25,
            difficulty: 'Beginner',
            topics: [
                'Variables and Data Types',
                'Functions and Scope',
                'Control Structures',
                'Objects and Arrays',
                'DOM Manipulation'
            ],
            requirements: ['Basic understanding of HTML', 'Text editor or IDE'],
            instructor: 'John Smith',
            rating: 4.8
        }
        // Add more course data as needed
    };
    
    const course = courseData[courseId] || {
        title: 'Course Title',
        description: 'Course description coming soon...',
        duration: 'TBD',
        questions: 0,
        difficulty: 'TBD',
        topics: ['Coming soon'],
        requirements: ['TBD'],
        instructor: 'TBD',
        rating: 0
    };
    
    title.textContent = course.title;
    
    body.innerHTML = `
        <div class="course-modal-info">
            <div class="course-overview">
                <h4>Course Overview</h4>
                <p>${course.description}</p>
                
                <div class="course-details-grid">
                    <div class="detail-item">
                        <i class="fas fa-clock"></i>
                        <span>Duration: ${course.duration}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-question"></i>
                        <span>Questions: ${course.questions}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-signal"></i>
                        <span>Level: ${course.difficulty}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-star"></i>
                        <span>Rating: ${course.rating}/5</span>
                    </div>
                </div>
            </div>
            
            <div class="course-curriculum">
                <h4>What You'll Learn</h4>
                <ul class="topics-list">
                    ${course.topics.map(topic => `<li><i class="fas fa-check"></i> ${topic}</li>`).join('')}
                </ul>
            </div>
            
            <div class="course-requirements">
                <h4>Requirements</h4>
                <ul class="requirements-list">
                    ${course.requirements.map(req => `<li><i class="fas fa-info-circle"></i> ${req}</li>`).join('')}
                </ul>
            </div>
            
            <div class="course-instructor">
                <h4>Instructor</h4>
                <div class="instructor-info">
                    <div class="instructor-avatar">
                        <i class="fas fa-user-tie"></i>
                    </div>
                    <div class="instructor-details">
                        <h5>${course.instructor}</h5>
                        <p>Senior Developer & Instructor</p>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="course-actions">
            <button class="btn btn-secondary" onclick="closeCourseModal()">Cancel</button>
            <button class="btn btn-primary" onclick="enrollInCourse('${courseId}')">
                <i class="fas fa-play"></i>
                Start Learning
            </button>
        </div>
    `;
}

function closeCourseModal() {
    const modal = document.getElementById('courseModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function enrollInCourse(courseId) {
    // In a real app, this would handle course enrollment
    showNotification('Course enrollment feature coming soon! For now, try the quiz system on the homepage.', 'info');
    closeCourseModal();
}

function addClassroomStyles() {
    if (document.querySelector('#classroom-styles')) return;
    
    const styles = document.createElement('style');
    styles.id = 'classroom-styles';
    styles.textContent = `
        .page-header {
            background: linear-gradient(135deg, var(--primary-600) 0%, var(--secondary-600) 100%);
            color: white;
            padding: var(--space-24) 0 var(--space-16);
            margin-top: 4rem;
        }
        
        .header-content {
            text-align: center;
        }
        
        .page-title {
            font-size: var(--font-size-4xl);
            font-weight: 700;
            margin-bottom: var(--space-4);
        }
        
        .page-subtitle {
            font-size: var(--font-size-xl);
            opacity: 0.9;
            margin-bottom: var(--space-6);
        }
        
        .breadcrumb {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: var(--space-2);
            opacity: 0.8;
        }
        
        .breadcrumb a {
            color: white;
            text-decoration: none;
        }
        
        .breadcrumb a:hover {
            text-decoration: underline;
        }
        
        .category-tabs {
            background: white;
            border-bottom: 1px solid var(--neutral-200);
            position: sticky;
            top: 4rem;
            z-index: 100;
        }
        
        .tabs-wrapper {
            padding: var(--space-4) 0;
        }
        
        .tab-buttons {
            display: flex;
            gap: var(--space-2);
            overflow-x: auto;
            padding-bottom: var(--space-2);
        }
        
        .tab-button {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            padding: var(--space-3) var(--space-6);
            border: 2px solid var(--neutral-200);
            background: white;
            border-radius: var(--radius-lg);
            cursor: pointer;
            transition: all var(--transition-fast);
            white-space: nowrap;
            font-weight: 500;
            color: var(--neutral-600);
        }
        
        .tab-button:hover {
            border-color: var(--primary-300);
            background: var(--primary-50);
            color: var(--primary-600);
        }
        
        .tab-button.active {
            border-color: var(--primary-500);
            background: var(--primary-500);
            color: white;
        }
        
        .difficulty-filter {
            margin-top: var(--space-4);
            padding-top: var(--space-4);
            border-top: 1px solid var(--neutral-200);
        }
        
        .filter-label {
            font-size: var(--font-size-sm);
            font-weight: 500;
            color: var(--neutral-600);
            margin-bottom: var(--space-2);
        }
        
        .difficulty-buttons {
            display: flex;
            gap: var(--space-2);
            flex-wrap: wrap;
        }
        
        .difficulty-btn {
            padding: var(--space-2) var(--space-4);
            border: 1px solid var(--neutral-300);
            background: white;
            border-radius: var(--radius-md);
            cursor: pointer;
            transition: all var(--transition-fast);
            font-size: var(--font-size-sm);
            color: var(--neutral-600);
        }
        
        .difficulty-btn:hover {
            border-color: var(--primary-400);
            background: var(--primary-50);
        }
        
        .difficulty-btn.active {
            border-color: var(--primary-500);
            background: var(--primary-500);
            color: white;
        }
        
        .courses-section {
            padding: var(--space-16) 0;
        }
        
        .tab-content {
            display: none;
        }
        
        .tab-content.active {
            display: block;
        }
        
        .category-header {
            text-align: center;
            margin-bottom: var(--space-12);
        }
        
        .category-header h2 {
            font-size: var(--font-size-3xl);
            font-weight: 700;
            color: var(--neutral-800);
            margin-bottom: var(--space-2);
        }
        
        .category-header p {
            font-size: var(--font-size-lg);
            color: var(--neutral-600);
        }
        
        .courses-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
            gap: var(--space-8);
        }
        
        .course-card {
            background: white;
            border-radius: var(--radius-xl);
            padding: var(--space-6);
            box-shadow: var(--shadow-md);
            border: 1px solid var(--neutral-200);
            transition: all var(--transition-base);
            position: relative;
        }
        
        .course-card:hover {
            transform: translateY(-8px);
            box-shadow: var(--shadow-xl);
        }
        
        .course-badge {
            position: absolute;
            top: var(--space-4);
            right: var(--space-4);
            padding: var(--space-1) var(--space-3);
            border-radius: var(--radius-md);
            font-size: var(--font-size-xs);
            font-weight: 600;
            text-transform: uppercase;
        }
        
        .course-badge.beginner {
            background: var(--success-100);
            color: var(--success-700);
        }
        
        .course-badge.intermediate {
            background: var(--warning-100);
            color: var(--warning-700);
        }
        
        .course-badge.advanced {
            background: var(--error-100);
            color: var(--error-700);
        }
        
        .course-icon {
            width: 60px;
            height: 60px;
            border-radius: var(--radius-lg);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: var(--font-size-2xl);
            color: white;
            margin-bottom: var(--space-4);
        }
        
        .course-icon.javascript { background: linear-gradient(135deg, #f7df1e, #f0db4f); }
        .course-icon.python { background: linear-gradient(135deg, #3776ab, #ffd343); }
        .course-icon.java { background: linear-gradient(135deg, #ed8b00, #f89820); }
        .course-icon.cpp { background: linear-gradient(135deg, #00599c, #004482); }
        .course-icon.html { background: linear-gradient(135deg, #e34f26, #f06529); }
        .course-icon.react { background: linear-gradient(135deg, #61dafb, #21232a); }
        .course-icon.nodejs { background: linear-gradient(135deg, #8cc84b, #679e38); }
        .course-icon.sql { background: linear-gradient(135deg, #336791, #4f94cd); }
        .course-icon.mongodb { background: linear-gradient(135deg, #4db33d, #3d8b2d); }
        .course-icon.algorithms { background: linear-gradient(135deg, #9c27b0, #673ab7); }
        .course-icon.angular { background: linear-gradient(135deg, #dd0031, #c3002f); }
        .course-icon.vue { background: linear-gradient(135deg, #4fc08d, #34a853); }
        
        .course-card h3 {
            font-size: var(--font-size-xl);
            font-weight: 600;
            color: var(--neutral-800);
            margin-bottom: var(--space-2);
            line-height: var(--line-height-tight);
        }
        
        .course-card p {
            color: var(--neutral-600);
            line-height: var(--line-height-base);
            margin-bottom: var(--space-6);
        }
        
        .course-stats {
            display: flex;
            justify-content: space-between;
            margin-bottom: var(--space-6);
            font-size: var(--font-size-sm);
            color: var(--neutral-500);
            flex-wrap: wrap;
            gap: var(--space-2);
        }
        
        .course-stats span {
            display: flex;
            align-items: center;
            gap: var(--space-1);
        }
        
        .course-card .btn {
            width: 100%;
            justify-content: center;
        }
        
        .learning-paths-section {
            background: var(--neutral-100);
            padding: var(--space-24) 0;
        }
        
        .paths-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: var(--space-8);
            margin-top: var(--space-12);
        }
        
        .path-card {
            background: white;
            border-radius: var(--radius-xl);
            padding: var(--space-6);
            box-shadow: var(--shadow-md);
            border: 1px solid var(--neutral-200);
        }
        
        .path-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: var(--space-6);
        }
        
        .path-header h3 {
            font-size: var(--font-size-xl);
            font-weight: 600;
            color: var(--neutral-800);
        }
        
        .path-duration {
            font-size: var(--font-size-sm);
            color: var(--neutral-500);
            background: var(--neutral-100);
            padding: var(--space-1) var(--space-3);
            border-radius: var(--radius-md);
        }
        
        .path-steps {
            margin-bottom: var(--space-6);
        }
        
        .step {
            display: flex;
            align-items: center;
            gap: var(--space-3);
            padding: var(--space-3) 0;
            border-bottom: 1px solid var(--neutral-100);
        }
        
        .step:last-child {
            border-bottom: none;
        }
        
        .step i {
            width: 20px;
            height: 20px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: var(--font-size-xs);
        }
        
        .step.completed i {
            background: var(--success-500);
            color: white;
        }
        
        .step.current i {
            background: var(--primary-500);
            color: white;
        }
        
        .step i {
            background: var(--neutral-200);
            color: var(--neutral-400);
        }
        
        .step.completed span {
            color: var(--success-700);
            text-decoration: line-through;
        }
        
        .step.current span {
            color: var(--primary-600);
            font-weight: 500;
        }
        
        .course-modal-content {
            max-width: 700px;
            max-height: 90vh;
            overflow-y: auto;
        }
        
        .course-modal-info {
            margin-bottom: var(--space-6);
        }
        
        .course-overview,
        .course-curriculum,
        .course-requirements,
        .course-instructor {
            margin-bottom: var(--space-6);
        }
        
        .course-overview h4,
        .course-curriculum h4,
        .course-requirements h4,
        .course-instructor h4 {
            font-size: var(--font-size-lg);
            font-weight: 600;
            color: var(--neutral-800);
            margin-bottom: var(--space-3);
        }
        
        .course-details-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: var(--space-4);
            margin-top: var(--space-4);
        }
        
        .detail-item {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            color: var(--neutral-600);
            font-size: var(--font-size-sm);
        }
        
        .detail-item i {
            color: var(--primary-500);
        }
        
        .topics-list,
        .requirements-list {
            list-style: none;
            margin: 0;
            padding: 0;
        }
        
        .topics-list li,
        .requirements-list li {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            padding: var(--space-2) 0;
            color: var(--neutral-600);
        }
        
        .topics-list i {
            color: var(--success-500);
        }
        
        .requirements-list i {
            color: var(--primary-500);
        }
        
        .instructor-info {
            display: flex;
            align-items: center;
            gap: var(--space-3);
        }
        
        .instructor-avatar {
            width: 50px;
            height: 50px;
            background: var(--primary-100);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--primary-600);
            font-size: var(--font-size-lg);
        }
        
        .instructor-details h5 {
            font-weight: 600;
            color: var(--neutral-800);
            margin-bottom: var(--space-1);
        }
        
        .instructor-details p {
            color: var(--neutral-500);
            font-size: var(--font-size-sm);
            margin: 0;
        }
        
        .course-actions {
            display: flex;
            gap: var(--space-4);
            justify-content: flex-end;
            padding-top: var(--space-6);
            border-top: 1px solid var(--neutral-200);
        }
        
        @media (max-width: 768px) {
            .tab-buttons {
                justify-content: flex-start;
            }
            
            .courses-grid {
                grid-template-columns: 1fr;
            }
            
            .paths-grid {
                grid-template-columns: 1fr;
            }
            
            .course-stats {
                flex-direction: column;
                gap: var(--space-1);
            }
            
            .course-details-grid {
                grid-template-columns: 1fr;
            }
            
            .course-actions {
                flex-direction: column-reverse;
            }
            
            .course-actions .btn {
                width: 100%;
                justify-content: center;
            }
        }
    `;
    document.head.appendChild(styles);
}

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
            
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out forwards';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}