// History page functionality
document.addEventListener('DOMContentLoaded', function() {
    initHistory();
    setupFilters();
    setupChart();
});

let allHistoryData = [];
let filteredData = [];

function initHistory() {
    // Load quiz results from localStorage
    allHistoryData = getQuizResults();
    filteredData = [...allHistoryData];
    
    // Calculate and display statistics
    updateStatistics();
    
    // Render history items
    renderHistory();
    
    // Show empty state if no data
    if (allHistoryData.length === 0) {
        showEmptyState();
    }
}

function getQuizResults() {
    try {
        const results = JSON.parse(localStorage.getItem('quizResults')) || [];
        // Sort by date (newest first)
        return results.sort((a, b) => new Date(b.date) - new Date(a.date));
    } catch (error) {
        console.error('Error loading quiz results:', error);
        return [];
    }
}

function updateStatistics() {
    const totalQuizzes = allHistoryData.length;
    const totalScore = allHistoryData.reduce((sum, quiz) => sum + quiz.percentage, 0);
    const averageScore = totalQuizzes > 0 ? Math.round(totalScore / totalQuizzes) : 0;
    const bestScore = totalQuizzes > 0 ? Math.max(...allHistoryData.map(quiz => quiz.percentage)) : 0;
    const totalTime = allHistoryData.reduce((sum, quiz) => sum + quiz.timeSpent, 0);
    const totalMinutes = Math.floor(totalTime / 60);
    
    // Update DOM elements with animation
    animateCountUp(document.getElementById('totalQuizzes'), totalQuizzes);
    animateCountUp(document.getElementById('averageScore'), averageScore, '%');
    animateCountUp(document.getElementById('bestScore'), bestScore, '%');
    animateCountUp(document.getElementById('totalTime'), totalMinutes, 'm');
}

function animateCountUp(element, target, suffix = '') {
    let current = 0;
    const increment = target / 50;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current) + suffix;
    }, 20);
}

function renderHistory() {
    const historyGrid = document.getElementById('historyGrid');
    
    if (filteredData.length === 0) {
        showEmptyState();
        return;
    }
    
    hideEmptyState();
    
    historyGrid.innerHTML = filteredData.map((quiz, index) => {
        const date = new Date(quiz.date);
        const scoreClass = getScoreClass(quiz.percentage);
        const timeSpent = formatTime(quiz.timeSpent);
        
        return `
            <div class="history-card animate-on-scroll" style="animation-delay: ${index * 0.1}s">
                <div class="history-card-header">
                    <div class="language-info">
                        <div class="language-icon ${quiz.language.toLowerCase()}">
                            <i class="${getLanguageIcon(quiz.language)}"></i>
                        </div>
                        <div class="quiz-info">
                            <h3 class="quiz-title">${quiz.language} Quiz</h3>
                            <p class="quiz-date">${formatDate(date)}</p>
                        </div>
                    </div>
                    <div class="score-badge ${scoreClass}">
                        ${quiz.percentage}%
                    </div>
                </div>
                
                <div class="history-card-body">
                    <div class="quiz-stats">
                        <div class="stat">
                            <span class="stat-label">Score</span>
                            <span class="stat-value">${quiz.score}/${quiz.totalQuestions}</span>
                        </div>
                        <div class="stat">
                            <span class="stat-label">Time</span>
                            <span class="stat-value">${timeSpent}</span>
                        </div>
                        <div class="stat">
                            <span class="stat-label">Accuracy</span>
                            <span class="stat-value">${quiz.percentage}%</span>
                        </div>
                    </div>
                    
                    <div class="progress-container">
                        <div class="progress-bar">
                            <div class="progress ${scoreClass}" data-progress="${quiz.percentage}"></div>
                        </div>
                    </div>
                </div>
                
                <div class="history-card-actions">
                    <button class="btn-icon" onclick="viewQuizDetails('${quiz.language}', ${index})" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon" onclick="retakeQuiz('${quiz.language}')" title="Retake Quiz">
                        <i class="fas fa-redo"></i>
                    </button>
                    <button class="btn-icon" onclick="shareResult(${index})" title="Share Result">
                        <i class="fas fa-share"></i>
                    </button>
                    <button class="btn-icon delete-btn" onclick="deleteQuizResult(${index})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    // Animate progress bars
    setTimeout(() => {
        document.querySelectorAll('.progress').forEach(progress => {
            const percentage = progress.dataset.progress;
            progress.style.width = percentage + '%';
        });
    }, 500);
    
    // Add history card styles
    addHistoryStyles();
}

function addHistoryStyles() {
    if (document.querySelector('#history-styles')) return;
    
    const styles = document.createElement('style');
    styles.id = 'history-styles';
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
            margin-bottom: var(--space-8);
        }
        
        .header-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: var(--space-8);
            max-width: 800px;
            margin: 0 auto;
        }
        
        .filter-section {
            background: var(--neutral-50);
            padding: var(--space-8) 0;
            border-bottom: 1px solid var(--neutral-200);
        }
        
        .filter-controls {
            display: flex;
            gap: var(--space-6);
            align-items: end;
            flex-wrap: wrap;
        }
        
        .filter-group {
            display: flex;
            flex-direction: column;
            gap: var(--space-2);
        }
        
        .filter-group label {
            font-size: var(--font-size-sm);
            font-weight: 500;
            color: var(--neutral-600);
        }
        
        .filter-select {
            padding: var(--space-2) var(--space-3);
            border: 1px solid var(--neutral-300);
            border-radius: var(--radius-md);
            background: white;
            min-width: 150px;
        }
        
        .history-section {
            padding: var(--space-16) 0;
        }
        
        .history-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
            gap: var(--space-6);
        }
        
        .history-card {
            background: white;
            border-radius: var(--radius-xl);
            padding: var(--space-6);
            box-shadow: var(--shadow-md);
            border: 1px solid var(--neutral-200);
            transition: all var(--transition-base);
        }
        
        .history-card:hover {
            transform: translateY(-4px);
            box-shadow: var(--shadow-lg);
        }
        
        .history-card-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: var(--space-4);
        }
        
        .language-info {
            display: flex;
            align-items: center;
            gap: var(--space-3);
        }
        
        .language-icon {
            width: 40px;
            height: 40px;
            border-radius: var(--radius-md);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: var(--font-size-lg);
            color: white;
        }
        
        .language-icon.javascript { background: linear-gradient(135deg, #f7df1e, #f0db4f); }
        .language-icon.python { background: linear-gradient(135deg, #3776ab, #ffd343); }
        .language-icon.java { background: linear-gradient(135deg, #ed8b00, #f89820); }
        .language-icon.html { background: linear-gradient(135deg, #e34f26, #f06529); }
        .language-icon.css { background: linear-gradient(135deg, #1572b6, #33a9dc); }
        
        .quiz-title {
            font-size: var(--font-size-lg);
            font-weight: 600;
            color: var(--neutral-800);
            margin-bottom: var(--space-1);
        }
        
        .quiz-date {
            font-size: var(--font-size-sm);
            color: var(--neutral-500);
        }
        
        .score-badge {
            padding: var(--space-2) var(--space-3);
            border-radius: var(--radius-md);
            font-weight: 600;
            font-size: var(--font-size-sm);
        }
        
        .score-badge.excellent {
            background: var(--success-500);
            color: white;
        }
        
        .score-badge.good {
            background: var(--primary-500);
            color: white;
        }
        
        .score-badge.fair {
            background: var(--warning-500);
            color: white;
        }
        
        .score-badge.poor {
            background: var(--error-500);
            color: white;
        }
        
        .history-card-body {
            margin-bottom: var(--space-4);
        }
        
        .quiz-stats {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: var(--space-4);
            margin-bottom: var(--space-4);
        }
        
        .stat {
            text-align: center;
        }
        
        .stat-label {
            font-size: var(--font-size-xs);
            color: var(--neutral-500);
            display: block;
            margin-bottom: var(--space-1);
        }
        
        .stat-value {
            font-size: var(--font-size-lg);
            font-weight: 600;
            color: var(--neutral-800);
        }
        
        .progress-container {
            margin-top: var(--space-4);
        }
        
        .progress-bar {
            height: 6px;
            background: var(--neutral-200);
            border-radius: var(--radius-sm);
            overflow: hidden;
        }
        
        .progress {
            height: 100%;
            border-radius: var(--radius-sm);
            transition: width 1s ease-out;
        }
        
        .progress.excellent {
            background: var(--success-500);
        }
        
        .progress.good {
            background: var(--primary-500);
        }
        
        .progress.fair {
            background: var(--warning-500);
        }
        
        .progress.poor {
            background: var(--error-500);
        }
        
        .history-card-actions {
            display: flex;
            gap: var(--space-2);
            justify-content: center;
            padding-top: var(--space-4);
            border-top: 1px solid var(--neutral-200);
        }
        
        .btn-icon {
            width: 36px;
            height: 36px;
            border: none;
            background: var(--neutral-100);
            border-radius: var(--radius-md);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all var(--transition-fast);
            color: var(--neutral-600);
        }
        
        .btn-icon:hover {
            background: var(--primary-500);
            color: white;
            transform: translateY(-1px);
        }
        
        .btn-icon.delete-btn:hover {
            background: var(--error-500);
        }
        
        .empty-state {
            text-align: center;
            padding: var(--space-24);
            color: var(--neutral-500);
        }
        
        .empty-icon {
            font-size: 4rem;
            margin-bottom: var(--space-4);
            opacity: 0.5;
        }
        
        .empty-state h3 {
            font-size: var(--font-size-2xl);
            color: var(--neutral-700);
            margin-bottom: var(--space-2);
        }
        
        .chart-section {
            background: var(--neutral-100);
            padding: var(--space-16) 0;
        }
        
        .chart-container {
            background: white;
            padding: var(--space-8);
            border-radius: var(--radius-xl);
            box-shadow: var(--shadow-md);
            margin-top: var(--space-8);
        }
        
        @media (max-width: 768px) {
            .filter-controls {
                flex-direction: column;
                align-items: stretch;
            }
            
            .filter-group {
                width: 100%;
            }
            
            .history-grid {
                grid-template-columns: 1fr;
            }
            
            .header-stats {
                grid-template-columns: repeat(2, 1fr);
                gap: var(--space-4);
            }
        }
    `;
    document.head.appendChild(styles);
}

function setupFilters() {
    const languageFilter = document.getElementById('languageFilter');
    const dateFilter = document.getElementById('dateFilter');
    const scoreFilter = document.getElementById('scoreFilter');
    const searchInput = document.getElementById('searchInput');
    
    languageFilter.addEventListener('change', applyFilters);
    dateFilter.addEventListener('change', applyFilters);
    scoreFilter.addEventListener('change', applyFilters);
    searchInput.addEventListener('input', applyFilters);
}

function applyFilters() {
    const languageFilter = document.getElementById('languageFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;
    const scoreFilter = document.getElementById('scoreFilter').value;
    const searchQuery = document.getElementById('searchInput').value.toLowerCase();
    
    filteredData = allHistoryData.filter(quiz => {
        // Language filter
        if (languageFilter !== 'all' && quiz.language !== languageFilter) {
            return false;
        }
        
        // Date filter
        if (dateFilter !== 'all') {
            const quizDate = new Date(quiz.date);
            const now = new Date();
            
            switch (dateFilter) {
                case 'today':
                    if (quizDate.toDateString() !== now.toDateString()) return false;
                    break;
                case 'week':
                    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    if (quizDate < weekAgo) return false;
                    break;
                case 'month':
                    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                    if (quizDate < monthAgo) return false;
                    break;
            }
        }
        
        // Score filter
        if (scoreFilter !== 'all') {
            switch (scoreFilter) {
                case 'excellent':
                    if (quiz.percentage < 90) return false;
                    break;
                case 'good':
                    if (quiz.percentage < 70 || quiz.percentage >= 90) return false;
                    break;
                case 'fair':
                    if (quiz.percentage < 50 || quiz.percentage >= 70) return false;
                    break;
                case 'poor':
                    if (quiz.percentage >= 50) return false;
                    break;
            }
        }
        
        // Search filter
        if (searchQuery && !quiz.language.toLowerCase().includes(searchQuery)) {
            return false;
        }
        
        return true;
    });
    
    renderHistory();
}

function clearFilters() {
    document.getElementById('languageFilter').value = 'all';
    document.getElementById('dateFilter').value = 'all';
    document.getElementById('scoreFilter').value = 'all';
    document.getElementById('searchInput').value = '';
    
    filteredData = [...allHistoryData];
    renderHistory();
}

function getScoreClass(percentage) {
    if (percentage >= 90) return 'excellent';
    if (percentage >= 70) return 'good';
    if (percentage >= 50) return 'fair';
    return 'poor';
}

function getLanguageIcon(language) {
    const icons = {
        'JavaScript': 'fab fa-js-square',
        'Python': 'fab fa-python',
        'Java': 'fab fa-java',
        'HTML': 'fab fa-html5',
        'CSS': 'fab fa-css3-alt',
        'React': 'fab fa-react',
        'PHP': 'fab fa-php'
    };
    return icons[language] || 'fas fa-code';
}

function formatDate(date) {
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-US', options);
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

function showEmptyState() {
    document.getElementById('emptyState').style.display = 'block';
    document.getElementById('historyGrid').style.display = 'none';
}

function hideEmptyState() {
    document.getElementById('emptyState').style.display = 'none';
    document.getElementById('historyGrid').style.display = 'grid';
}

function viewQuizDetails(language, index) {
    const quiz = filteredData[index];
    alert(`Quiz Details:\n\nLanguage: ${quiz.language}\nScore: ${quiz.score}/${quiz.totalQuestions}\nPercentage: ${quiz.percentage}%\nTime Spent: ${formatTime(quiz.timeSpent)}\nDate: ${formatDate(new Date(quiz.date))}`);
}

function retakeQuiz(language) {
    window.location.href = `index.html#quiz-${language}`;
}

function shareResult(index) {
    const quiz = filteredData[index];
    const shareText = `I just scored ${quiz.percentage}% on a ${quiz.language} quiz on QuizMaster! 🎉`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Quiz Result',
            text: shareText,
            url: window.location.origin
        });
    } else {
        // Fallback to clipboard
        navigator.clipboard.writeText(shareText + ' ' + window.location.origin).then(() => {
            showNotification('Result copied to clipboard!', 'success');
        });
    }
}

function deleteQuizResult(index) {
    if (confirm('Are you sure you want to delete this quiz result?')) {
        // Find the original index in allHistoryData
        const quizToDelete = filteredData[index];
        const originalIndex = allHistoryData.findIndex(quiz => 
            quiz.date === quizToDelete.date && 
            quiz.language === quizToDelete.language
        );
        
        if (originalIndex !== -1) {
            allHistoryData.splice(originalIndex, 1);
            filteredData.splice(index, 1);
            
            // Update localStorage
            localStorage.setItem('quizResults', JSON.stringify(allHistoryData));
            
            // Re-render
            updateStatistics();
            renderHistory();
            
            showNotification('Quiz result deleted successfully!', 'success');
        }
    }
}

function setupChart() {
    // Simple chart implementation without external libraries
    const canvas = document.getElementById('performanceChart');
    const ctx = canvas.getContext('2d');
    
    // Get last 10 quiz results for chart
    const chartData = allHistoryData.slice(0, 10).reverse();
    
    if (chartData.length === 0) return;
    
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const padding = 40;
    const chartWidth = canvasWidth - 2 * padding;
    const chartHeight = canvasHeight - 2 * padding;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // Draw axes
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    
    // Y-axis
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvasHeight - padding);
    ctx.stroke();
    
    // X-axis
    ctx.beginPath();
    ctx.moveTo(padding, canvasHeight - padding);
    ctx.lineTo(canvasWidth - padding, canvasHeight - padding);
    ctx.stroke();
    
    // Draw grid lines and labels
    ctx.fillStyle = '#64748b';
    ctx.font = '12px Arial';
    
    // Y-axis labels (0-100%)
    for (let i = 0; i <= 5; i++) {
        const y = canvasHeight - padding - (i * chartHeight / 5);
        const value = i * 20;
        
        ctx.fillText(value + '%', 5, y + 4);
        
        if (i > 0) {
            ctx.strokeStyle = '#f1f5f9';
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(canvasWidth - padding, y);
            ctx.stroke();
        }
    }
    
    // Draw line chart
    if (chartData.length > 1) {
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        chartData.forEach((quiz, index) => {
            const x = padding + (index * chartWidth / (chartData.length - 1));
            const y = canvasHeight - padding - (quiz.percentage * chartHeight / 100);
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
    }
    
    // Draw data points
    chartData.forEach((quiz, index) => {
        const x = padding + (index * chartWidth / Math.max(chartData.length - 1, 1));
        const y = canvasHeight - padding - (quiz.percentage * chartHeight / 100);
        
        // Point circle
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fill();
        
        // Point border
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
    });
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
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out forwards';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}