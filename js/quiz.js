// Quiz functionality
let currentQuiz = null;
let currentQuestionIndex = 0;
let score = 0;
let timeLeft = 600; // 10 minutes
let timerInterval = null;

// Quiz data structure
const quizData = {
    'JavaScript': [
        {
            question: 'What is the correct way to declare a variable in JavaScript?',
            options: ['var myVar;', 'variable myVar;', 'v myVar;', 'declare myVar;'],
            correct: 0
        },
        {
            question: 'Which method is used to add elements to the end of an array?',
            options: ['append()', 'push()', 'add()', 'insert()'],
            correct: 1
        },
        {
            question: 'What does DOM stand for?',
            options: ['Data Object Model', 'Document Object Model', 'Display Object Management', 'Dynamic Object Method'],
            correct: 1
        },
        {
            question: 'Which operator is used for strict equality in JavaScript?',
            options: ['==', '===', '=', '!='],
            correct: 1
        },
        {
            question: 'What is the purpose of the "use strict" directive?',
            options: ['Enables strict mode', 'Disables errors', 'Improves performance', 'Enables debugging'],
            correct: 0
        }
    ],
    'Python': [
        {
            question: 'Which of the following is the correct way to create a list in Python?',
            options: ['list = []', 'list = ()', 'list = {}', 'list = <>'],
            correct: 0
        },
        {
            question: 'What is the output of print(2 ** 3)?',
            options: ['6', '8', '9', '5'],
            correct: 1
        },
        {
            question: 'Which keyword is used to define a function in Python?',
            options: ['function', 'def', 'define', 'func'],
            correct: 1
        },
        {
            question: 'What is the correct way to import a module in Python?',
            options: ['include module', 'import module', 'require module', 'use module'],
            correct: 1
        },
        {
            question: 'Which data type is mutable in Python?',
            options: ['tuple', 'string', 'list', 'int'],
            correct: 2
        }
    ],
    'Java': [
        {
            question: 'What is the main method signature in Java?',
            options: ['public static void main(String args[])', 'public void main(String args[])', 'static void main(String args[])', 'public main(String args[])'],
            correct: 0
        },
        {
            question: 'Which keyword is used to inherit a class in Java?',
            options: ['inherits', 'extends', 'implements', 'super'],
            correct: 1
        },
        {
            question: 'What is the size of int in Java?',
            options: ['16 bits', '32 bits', '64 bits', '8 bits'],
            correct: 1
        },
        {
            question: 'Which of these is not a primitive data type in Java?',
            options: ['int', 'boolean', 'String', 'char'],
            correct: 2
        },
        {
            question: 'What is the default value of a boolean variable in Java?',
            options: ['true', 'false', 'null', '0'],
            correct: 1
        }
    ],
    'HTML': [
        {
            question: 'What does HTML stand for?',
            options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyperlink Text Mark Language'],
            correct: 0
        },
        {
            question: 'Which tag is used to create a hyperlink?',
            options: ['<link>', '<a>', '<href>', '<url>'],
            correct: 1
        },
        {
            question: 'What is the correct HTML element for the largest heading?',
            options: ['<heading>', '<h6>', '<h1>', '<head>'],
            correct: 2
        },
        {
            question: 'Which attribute specifies the URL of the page the link goes to?',
            options: ['src', 'href', 'link', 'url'],
            correct: 1
        },
        {
            question: 'What is the correct HTML element for inserting a line break?',
            options: ['<break>', '<lb>', '<br>', '<newline>'],
            correct: 2
        }
    ],
    'CSS': [
        {
            question: 'What does CSS stand for?',
            options: ['Creative Style Sheets', 'Cascading Style Sheets', 'Computer Style Sheets', 'Colorful Style Sheets'],
            correct: 1
        },
        {
            question: 'Which property is used to change the background color?',
            options: ['color', 'bgcolor', 'background-color', 'background'],
            correct: 2
        },
        {
            question: 'How do you select an element with id "demo"?',
            options: ['.demo', '#demo', 'demo', '*demo'],
            correct: 1
        },
        {
            question: 'Which property is used to change the text color?',
            options: ['text-color', 'color', 'font-color', 'text-style'],
            correct: 1
        },
        {
            question: 'How do you make text bold in CSS?',
            options: ['font-weight: bold', 'text-style: bold', 'font: bold', 'text-weight: bold'],
            correct: 0
        }
    ]
};

// Start quiz function
function startQuiz(language, quizList) {
    if (!quizData[language]) {
        showNotification(`Quiz for ${language} is coming soon!`, 'info');
        return;
    }
    
    currentQuiz = {
        language: language,
        questions: quizData[language],
        totalQuestions: quizData[language].length
    };
    
    currentQuestionIndex = 0;
    score = 0;
    timeLeft = 600; // 10 minutes
    
    showQuizModal();
    displayQuestion();
    startTimer();
}

// Show quiz modal
function showQuizModal() {
    const modal = document.getElementById('quizModal');
    const modalTitle = document.getElementById('modalTitle');
    
    modalTitle.textContent = `${currentQuiz.language} Quiz`;
    modal.classList.add('active');
    
    // Prevent body scrolling
    document.body.style.overflow = 'hidden';
}

// Close quiz modal
function closeQuizModal() {
    const modal = document.getElementById('quizModal');
    modal.classList.remove('active');
    
    // Clear timer
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    // Reset quiz state
    currentQuiz = null;
    currentQuestionIndex = 0;
    score = 0;
    
    // Restore body scrolling
    document.body.style.overflow = 'auto';
}

// Display current question
function displayQuestion() {
    const quizContent = document.getElementById('quizContent');
    const question = currentQuiz.questions[currentQuestionIndex];
    
    const optionsHTML = question.options.map((option, index) => `
        <div class="quiz-option" onclick="selectOption(${index})">
            <input type="radio" id="option${index}" name="answer" value="${index}">
            <label for="option${index}">${option}</label>
        </div>
    `).join('');
    
    quizContent.innerHTML = `
        <div class="quiz-progress">
            <div class="progress-bar">
                <div class="progress" style="width: ${((currentQuestionIndex + 1) / currentQuiz.totalQuestions) * 100}%"></div>
            </div>
            <span class="progress-text">Question ${currentQuestionIndex + 1} of ${currentQuiz.totalQuestions}</span>
        </div>
        
        <div class="question-container">
            <h4 class="question-text">${question.question}</h4>
            <div class="quiz-options">
                ${optionsHTML}
            </div>
        </div>
        
        <div class="quiz-actions">
            <button class="btn btn-secondary" onclick="previousQuestion()" ${currentQuestionIndex === 0 ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i> Previous
            </button>
            <button class="btn btn-primary" onclick="nextQuestion()" id="nextBtn">
                ${currentQuestionIndex === currentQuiz.totalQuestions - 1 ? 'Finish Quiz' : 'Next'} 
                <i class="fas fa-chevron-right"></i>
            </button>
        </div>
    `;
    
    // Add CSS for quiz elements if not exists
    if (!document.querySelector('#quiz-styles')) {
        const styles = document.createElement('style');
        styles.id = 'quiz-styles';
        styles.textContent = `
            .quiz-progress {
                margin-bottom: 2rem;
            }
            .quiz-progress .progress-bar {
                height: 8px;
                background: var(--neutral-200);
                border-radius: 4px;
                overflow: hidden;
                margin-bottom: 0.5rem;
            }
            .quiz-progress .progress {
                height: 100%;
                background: linear-gradient(90deg, var(--primary-500), var(--secondary-500));
                transition: width 0.3s ease;
            }
            .progress-text {
                font-size: 0.875rem;
                color: var(--neutral-600);
            }
            .question-container {
                margin-bottom: 2rem;
            }
            .question-text {
                font-size: 1.25rem;
                font-weight: 600;
                color: var(--neutral-800);
                margin-bottom: 1.5rem;
                line-height: 1.4;
            }
            .quiz-options {
                display: flex;
                flex-direction: column;
                gap: 1rem;
            }
            .quiz-option {
                display: flex;
                align-items: center;
                gap: 0.75rem;
                padding: 1rem;
                border: 2px solid var(--neutral-200);
                border-radius: 0.5rem;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            .quiz-option:hover {
                border-color: var(--primary-300);
                background: var(--primary-50);
            }
            .quiz-option.selected {
                border-color: var(--primary-500);
                background: var(--primary-50);
            }
            .quiz-option input[type="radio"] {
                width: 18px;
                height: 18px;
                accent-color: var(--primary-500);
            }
            .quiz-option label {
                flex: 1;
                cursor: pointer;
                font-weight: 500;
            }
            .quiz-actions {
                display: flex;
                justify-content: space-between;
                gap: 1rem;
                padding-top: 1.5rem;
                border-top: 1px solid var(--neutral-200);
            }
            .quiz-timer {
                color: var(--accent-500);
                font-weight: 600;
            }
            .quiz-results {
                text-align: center;
                padding: 2rem;
            }
            .score-display {
                font-size: 3rem;
                font-weight: 700;
                color: var(--primary-600);
                margin-bottom: 1rem;
            }
            .score-message {
                font-size: 1.25rem;
                color: var(--neutral-700);
                margin-bottom: 2rem;
            }
            .quiz-stats {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 1rem;
                margin-bottom: 2rem;
            }
            .stat-item {
                padding: 1rem;
                background: var(--neutral-50);
                border-radius: 0.5rem;
                text-align: center;
            }
            .stat-number {
                font-size: 1.5rem;
                font-weight: 600;
                color: var(--primary-600);
            }
            .stat-label {
                font-size: 0.875rem;
                color: var(--neutral-600);
                margin-top: 0.25rem;
            }
        `;
        document.head.appendChild(styles);
    }
}

// Select option
function selectOption(optionIndex) {
    // Remove previous selection
    document.querySelectorAll('.quiz-option').forEach(option => {
        option.classList.remove('selected');
    });
    
    // Select current option
    const selectedOption = document.querySelectorAll('.quiz-option')[optionIndex];
    selectedOption.classList.add('selected');
    
    // Check the radio button
    document.getElementById(`option${optionIndex}`).checked = true;
    
    // Enable next button
    document.getElementById('nextBtn').disabled = false;
}

// Next question
function nextQuestion() {
    const selectedOption = document.querySelector('input[name="answer"]:checked');
    
    if (!selectedOption) {
        showNotification('Please select an answer before proceeding.', 'error');
        return;
    }
    
    // Check if answer is correct
    const selectedIndex = parseInt(selectedOption.value);
    if (selectedIndex === currentQuiz.questions[currentQuestionIndex].correct) {
        score++;
    }
    
    // Move to next question or finish quiz
    if (currentQuestionIndex < currentQuiz.totalQuestions - 1) {
        currentQuestionIndex++;
        displayQuestion();
    } else {
        finishQuiz();
    }
}

// Previous question
function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayQuestion();
    }
}

// Start timer
function startTimer() {
    const timerElement = document.getElementById('timer');
    
    timerInterval = setInterval(() => {
        timeLeft--;
        
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        
        timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        // Change color when time is running out
        if (timeLeft <= 60) {
            timerElement.style.color = 'var(--error-500)';
            timerElement.classList.add('pulse');
        } else if (timeLeft <= 300) {
            timerElement.style.color = 'var(--warning-500)';
        }
        
        // Auto-submit when time runs out
        if (timeLeft <= 0) {
            finishQuiz();
        }
    }, 1000);
}

// Finish quiz
function finishQuiz() {
    clearInterval(timerInterval);
    
    const percentage = Math.round((score / currentQuiz.totalQuestions) * 100);
    const timeSpent = 600 - timeLeft;
    const minutes = Math.floor(timeSpent / 60);
    const seconds = timeSpent % 60;
    
    let message = '';
    let messageClass = '';
    
    if (percentage >= 80) {
        message = 'Excellent work! You have mastered this topic.';
        messageClass = 'text-success';
    } else if (percentage >= 60) {
        message = 'Good job! You have a solid understanding.';
        messageClass = 'text-primary';
    } else if (percentage >= 40) {
        message = 'Not bad! Keep practicing to improve.';
        messageClass = 'text-warning';
    } else {
        message = 'Keep learning! Practice makes perfect.';
        messageClass = 'text-error';
    }
    
    // Display results
    const quizContent = document.getElementById('quizContent');
    quizContent.innerHTML = `
        <div class="quiz-results">
            <div class="score-display ${messageClass}">${percentage}%</div>
            <div class="score-message ${messageClass}">${message}</div>
            
            <div class="quiz-stats">
                <div class="stat-item">
                    <div class="stat-number">${score}</div>
                    <div class="stat-label">Correct</div>
                </div>
                <div class="stat-item">
                    <div class="stat-number">${currentQuiz.totalQuestions - score}</div>
                    <div class="stat-label">Wrong</div>
                </div>
                <div class="stat-item">
                    <div class="stat-number">${minutes}:${seconds.toString().padStart(2, '0')}</div>
                    <div class="stat-label">Time Taken</div>
                </div>
                <div class="stat-item">
                    <div class="stat-number">${percentage}%</div>
                    <div class="stat-label">Score</div>
                </div>
            </div>
            
            <div class="quiz-actions">
                <button class="btn btn-secondary" onclick="closeQuizModal()">Close</button>
                <button class="btn btn-primary" onclick="retakeQuiz()">
                    <i class="fas fa-redo"></i> Retake Quiz
                </button>
            </div>
        </div>
    `;
    
    // Update modal title
    document.getElementById('modalTitle').textContent = `${currentQuiz.language} Quiz - Results`;
    
    // Save quiz result (in a real app, this would be saved to a database)
    saveQuizResult({
        language: currentQuiz.language,
        score: score,
        totalQuestions: currentQuiz.totalQuestions,
        percentage: percentage,
        timeSpent: timeSpent,
        date: new Date().toISOString()
    });
}

// Retake quiz
function retakeQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    timeLeft = 600;
    
    document.getElementById('modalTitle').textContent = `${currentQuiz.language} Quiz`;
    displayQuestion();
    startTimer();
}

// Save quiz result to localStorage
function saveQuizResult(result) {
    try {
        const existingResults = JSON.parse(localStorage.getItem('quizResults')) || [];
        existingResults.push(result);
        
        // Keep only last 50 results
        if (existingResults.length > 50) {
            existingResults.splice(0, existingResults.length - 50);
        }
        
        localStorage.setItem('quizResults', JSON.stringify(existingResults));
    } catch (error) {
        console.error('Error saving quiz result:', error);
    }
}

// Get quiz results from localStorage
function getQuizResults() {
    try {
        return JSON.parse(localStorage.getItem('quizResults')) || [];
    } catch (error) {
        console.error('Error loading quiz results:', error);
        return [];
    }
}

// Handle keyboard navigation in quiz
document.addEventListener('keydown', function(e) {
    if (!currentQuiz) return;
    
    // Number keys 1-4 for option selection
    if (e.key >= '1' && e.key <= '4') {
        const optionIndex = parseInt(e.key) - 1;
        const options = document.querySelectorAll('.quiz-option');
        if (options[optionIndex]) {
            selectOption(optionIndex);
        }
    }
    
    // Enter key for next question
    if (e.key === 'Enter') {
        const nextBtn = document.getElementById('nextBtn');
        if (nextBtn && !nextBtn.disabled) {
            nextQuestion();
        }
    }
    
    // Escape key to close modal
    if (e.key === 'Escape') {
        closeQuizModal();
    }
});