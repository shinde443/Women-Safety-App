// Authentication functionality
document.addEventListener('DOMContentLoaded', function() {
    initAuth();
    setupFormValidation();
    addAuthStyles();
});

function initAuth() {
    // Check if user is already logged in
    const isLoggedIn = checkLoginStatus();
    
    if (isLoggedIn && (window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html'))) {
        // Redirect to dashboard if already logged in
        window.location.href = 'index.html';
        return;
    }
    
    // Setup form submissions
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
        setupPasswordValidation();
        setupEmailValidation();
    }
    
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', handleForgotPassword);
    }
}

function setupFormValidation() {
    // Real-time validation for forms
    const inputs = document.querySelectorAll('input[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

function validateField(e) {
    const field = e.target;
    const value = field.value.trim();
    const fieldName = field.name;
    
    clearFieldError(e);
    
    // Email validation
    if (field.type === 'email' && value) {
        if (!isValidEmail(value)) {
            showFieldError(field, 'Please enter a valid email address');
        }
    }
    
    // Password validation
    if (fieldName === 'password' && value) {
        const strength = checkPasswordStrength(value);
        if (strength < 2) {
            showFieldError(field, 'Password is too weak');
        }
    }
    
    // Confirm password validation
    if (fieldName === 'confirmPassword' && value) {
        const password = document.getElementById('password').value;
        if (value !== password) {
            showFieldError(field, 'Passwords do not match');
        }
    }
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
        showFieldError(field, `${field.previousElementSibling.textContent} is required`);
    }
}

function clearFieldError(e) {
    const field = e.target;
    const wrapper = field.closest('.input-wrapper') || field.parentElement;
    const errorElement = wrapper.querySelector('.field-error');
    
    if (errorElement) {
        errorElement.remove();
    }
    
    field.classList.remove('error');
    wrapper.classList.remove('error');
}

function showFieldError(field, message) {
    const wrapper = field.closest('.input-wrapper') || field.parentElement;
    
    // Remove existing error
    const existingError = wrapper.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Add error styling
    field.classList.add('error');
    wrapper.classList.add('error');
    
    // Create error message
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    
    wrapper.appendChild(errorElement);
}

function setupPasswordValidation() {
    const passwordField = document.getElementById('password');
    const confirmPasswordField = document.getElementById('confirmPassword');
    
    if (passwordField) {
        passwordField.addEventListener('input', updatePasswordStrength);
    }
    
    if (confirmPasswordField) {
        confirmPasswordField.addEventListener('input', validatePasswordMatch);
    }
}

function updatePasswordStrength(e) {
    const password = e.target.value;
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');
    
    if (!strengthFill || !strengthText) return;
    
    const strength = checkPasswordStrength(password);
    const strengthLevels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const strengthColors = ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#059669'];
    
    strengthFill.style.width = `${(strength + 1) * 20}%`;
    strengthFill.style.backgroundColor = strengthColors[strength];
    strengthText.textContent = password ? strengthLevels[strength] : 'Enter a password';
    strengthText.style.color = password ? strengthColors[strength] : '#64748b';
}

function checkPasswordStrength(password) {
    let strength = 0;
    
    // Length check
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    
    // Character variety checks
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    return Math.min(Math.floor(strength / 1.2), 4);
}

function validatePasswordMatch() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (confirmPassword && password !== confirmPassword) {
        showFieldError(document.getElementById('confirmPassword'), 'Passwords do not match');
    }
}

function setupEmailValidation() {
    const emailField = document.getElementById('email');
    
    if (emailField) {
        emailField.addEventListener('input', debounce(checkEmailAvailability, 500));
    }
}

function checkEmailAvailability(e) {
    const email = e.target.value.trim();
    const emailStatus = document.getElementById('emailStatus');
    
    if (!emailStatus || !email || !isValidEmail(email)) return;
    
    // Show checking status
    emailStatus.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking...';
    emailStatus.className = 'input-status checking';
    
    // Simulate API call (in real app, this would be an actual API call)
    setTimeout(() => {
        const isAvailable = !['test@example.com', 'admin@quizmaster.com'].includes(email.toLowerCase());
        
        if (isAvailable) {
            emailStatus.innerHTML = '<i class="fas fa-check"></i> Available';
            emailStatus.className = 'input-status available';
        } else {
            emailStatus.innerHTML = '<i class="fas fa-times"></i> Already taken';
            emailStatus.className = 'input-status taken';
        }
    }, 1000);
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function handleLogin(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitButton = form.querySelector('.auth-submit');
    const formData = new FormData(form);
    
    // Show loading state
    setButtonLoading(submitButton, true);
    
    // Basic validation
    if (!validateForm(form)) {
        setButtonLoading(submitButton, false);
        return;
    }
    
    // Simulate login process (in real app, this would be an API call)
    setTimeout(() => {
        const email = formData.get('email');
        const password = formData.get('password');
        const remember = formData.get('remember');
        
        // Simple validation (replace with real authentication)
        if (email && password) {
            // Store login status
            const userData = {
                email: email,
                loginTime: new Date().toISOString(),
                remember: remember
            };
            
            if (remember) {
                localStorage.setItem('quizmaster_user', JSON.stringify(userData));
            } else {
                sessionStorage.setItem('quizmaster_user', JSON.stringify(userData));
            }
            
            showNotification('Login successful! Welcome back.', 'success');
            
            // Redirect after short delay
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            setButtonLoading(submitButton, false);
            showNotification('Invalid email or password.', 'error');
        }
    }, 2000);
}

function handleRegister(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitButton = form.querySelector('.auth-submit');
    const formData = new FormData(form);
    
    // Show loading state
    setButtonLoading(submitButton, true);
    
    // Validate form
    if (!validateForm(form)) {
        setButtonLoading(submitButton, false);
        return;
    }
    
    // Additional validation for registration
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match.', 'error');
        setButtonLoading(submitButton, false);
        return;
    }
    
    if (checkPasswordStrength(password) < 2) {
        showNotification('Password is too weak. Please choose a stronger password.', 'error');
        setButtonLoading(submitButton, false);
        return;
    }
    
    // Simulate registration process
    setTimeout(() => {
        const userData = {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            role: formData.get('role'),
            registrationTime: new Date().toISOString()
        };
        
        // Store user data
        localStorage.setItem('quizmaster_user', JSON.stringify(userData));
        
        showNotification('Account created successfully! Welcome to QuizMaster.', 'success');
        
        // Redirect after short delay
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }, 2000);
}

function handleForgotPassword(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const email = formData.get('resetEmail');
    
    if (!email || !isValidEmail(email)) {
        showNotification('Please enter a valid email address.', 'error');
        return;
    }
    
    // Simulate sending reset email
    showNotification('Password reset link sent to your email!', 'success');
    closeForgotPassword();
}

function validateForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            showFieldError(field, `${field.previousElementSibling.textContent} is required`);
            isValid = false;
        }
    });
    
    return isValid;
}

function setButtonLoading(button, isLoading) {
    const btnText = button.querySelector('.btn-text');
    const btnLoading = button.querySelector('.btn-loading');
    
    if (isLoading) {
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
        button.disabled = true;
    } else {
        btnText.style.display = 'block';
        btnLoading.style.display = 'none';
        button.disabled = false;
    }
}

function checkLoginStatus() {
    const localUser = localStorage.getItem('quizmaster_user');
    const sessionUser = sessionStorage.getItem('quizmaster_user');
    
    return localUser || sessionUser;
}

function logout() {
    localStorage.removeItem('quizmaster_user');
    sessionStorage.removeItem('quizmaster_user');
    window.location.href = 'login.html';
}

function togglePassword(fieldId) {
    const field = document.getElementById(fieldId);
    const button = field.parentElement.querySelector('.toggle-password i');
    
    if (field.type === 'password') {
        field.type = 'text';
        button.classList.remove('fa-eye');
        button.classList.add('fa-eye-slash');
    } else {
        field.type = 'password';
        button.classList.remove('fa-eye-slash');
        button.classList.add('fa-eye');
    }
}

// Social login functions (placeholders)
function loginWithGoogle() {
    showNotification('Google login will be available soon!', 'info');
}

function registerWithGoogle() {
    showNotification('Google registration will be available soon!', 'info');
}

function loginWithGithub() {
    showNotification('GitHub login will be available soon!', 'info');
}

function registerWithGithub() {
    showNotification('GitHub registration will be available soon!', 'info');
}

function loginWithLinkedIn() {
    showNotification('LinkedIn login will be available soon!', 'info');
}

function registerWithLinkedIn() {
    showNotification('LinkedIn registration will be available soon!', 'info');
}

// Modal functions
function showForgotPassword() {
    document.getElementById('forgotPasswordModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeForgotPassword() {
    document.getElementById('forgotPasswordModal').classList.remove('active');
    document.body.style.overflow = 'auto';
}

function showTerms() {
    document.getElementById('termsModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeTerms() {
    document.getElementById('termsModal').classList.remove('active');
    document.body.style.overflow = 'auto';
}

function showPrivacy() {
    document.getElementById('privacyModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closePrivacy() {
    document.getElementById('privacyModal').classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Utility function for debouncing
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function addAuthStyles() {
    if (document.querySelector('#auth-styles')) return;
    
    const styles = document.createElement('style');
    styles.id = 'auth-styles';
    styles.textContent = `
        .auth-page {
            background: linear-gradient(135deg, var(--primary-50) 0%, var(--secondary-50) 100%);
            min-height: 100vh;
        }
        
        .auth-section {
            padding: var(--space-24) 0 var(--space-16);
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: calc(100vh - 4rem);
        }
        
        .auth-container {
            width: 100%;
            max-width: 500px;
            margin: 0 auto;
            padding: 0 var(--space-4);
        }
        
        .auth-card {
            background: white;
            border-radius: var(--radius-xl);
            box-shadow: var(--shadow-xl);
            overflow: hidden;
        }
        
        .auth-header {
            text-align: center;
            padding: var(--space-12) var(--space-8) var(--space-8);
            background: linear-gradient(135deg, var(--primary-500) 0%, var(--secondary-500) 100%);
            color: white;
        }
        
        .auth-header h1 {
            font-size: var(--font-size-3xl);
            font-weight: 700;
            margin-bottom: var(--space-2);
        }
        
        .auth-header p {
            opacity: 0.9;
            font-size: var(--font-size-lg);
        }
        
        .auth-form-container {
            padding: var(--space-8);
        }
        
        .auth-form {
            margin-bottom: var(--space-6);
        }
        
        .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: var(--space-4);
        }
        
        .form-group {
            margin-bottom: var(--space-6);
        }
        
        .form-group label {
            display: block;
            font-weight: 500;
            color: var(--neutral-700);
            margin-bottom: var(--space-2);
            font-size: var(--font-size-sm);
        }
        
        .input-wrapper {
            position: relative;
            display: flex;
            align-items: center;
        }
        
        .input-wrapper i {
            position: absolute;
            left: var(--space-3);
            color: var(--neutral-400);
            z-index: 1;
        }
        
        .input-wrapper input,
        .form-group select {
            width: 100%;
            padding: var(--space-3) var(--space-12) var(--space-3) var(--space-10);
            border: 1px solid var(--neutral-300);
            border-radius: var(--radius-md);
            font-size: var(--font-size-base);
            transition: all var(--transition-fast);
            background: white;
        }
        
        .form-group select {
            padding-left: var(--space-3);
        }
        
        .input-wrapper input:focus,
        .form-group select:focus {
            outline: none;
            border-color: var(--primary-500);
            box-shadow: 0 0 0 3px var(--primary-100);
        }
        
        .input-wrapper input.error,
        .form-group select.error {
            border-color: var(--error-500);
        }
        
        .input-wrapper.error input {
            border-color: var(--error-500);
        }
        
        .toggle-password {
            position: absolute;
            right: var(--space-3);
            background: none;
            border: none;
            color: var(--neutral-400);
            cursor: pointer;
            padding: var(--space-1);
            z-index: 1;
        }
        
        .toggle-password:hover {
            color: var(--neutral-600);
        }
        
        .password-strength {
            margin-top: var(--space-2);
        }
        
        .strength-bar {
            width: 100%;
            height: 4px;
            background: var(--neutral-200);
            border-radius: var(--radius-sm);
            overflow: hidden;
            margin-bottom: var(--space-1);
        }
        
        .strength-fill {
            height: 100%;
            width: 0%;
            transition: all var(--transition-base);
            border-radius: var(--radius-sm);
        }
        
        .strength-text {
            font-size: var(--font-size-xs);
            color: var(--neutral-500);
        }
        
        .input-status {
            position: absolute;
            right: var(--space-12);
            font-size: var(--font-size-xs);
            display: flex;
            align-items: center;
            gap: var(--space-1);
        }
        
        .input-status.checking {
            color: var(--neutral-500);
        }
        
        .input-status.available {
            color: var(--success-500);
        }
        
        .input-status.taken {
            color: var(--error-500);
        }
        
        .field-error {
            color: var(--error-500);
            font-size: var(--font-size-xs);
            margin-top: var(--space-1);
            display: flex;
            align-items: center;
            gap: var(--space-1);
        }
        
        .form-options {
            display: flex;
            flex-direction: column;
            gap: var(--space-3);
            margin-bottom: var(--space-6);
        }
        
        .checkbox-wrapper {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            font-size: var(--font-size-sm);
            cursor: pointer;
            line-height: var(--line-height-tight);
        }
        
        .checkbox-wrapper input[type="checkbox"] {
            width: auto;
            margin: 0;
        }
        
        .forgot-password {
            color: var(--primary-600);
            text-decoration: none;
            font-size: var(--font-size-sm);
            font-weight: 500;
        }
        
        .forgot-password:hover {
            text-decoration: underline;
        }
        
        .auth-submit {
            width: 100%;
            padding: var(--space-4);
            font-size: var(--font-size-lg);
            font-weight: 600;
            justify-content: center;
            position: relative;
        }
        
        .btn-loading {
            display: flex;
            align-items: center;
            gap: var(--space-2);
        }
        
        .auth-divider {
            text-align: center;
            margin: var(--space-6) 0;
            position: relative;
            color: var(--neutral-500);
            font-size: var(--font-size-sm);
        }
        
        .auth-divider::before {
            content: '';
            position: absolute;
            top: 50%;
            left: 0;
            right: 0;
            height: 1px;
            background: var(--neutral-200);
        }
        
        .auth-divider span {
            background: white;
            padding: 0 var(--space-4);
        }
        
        .social-login {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: var(--space-3);
            margin-bottom: var(--space-6);
        }
        
        .social-btn {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: var(--space-2);
            padding: var(--space-4);
            border: 1px solid var(--neutral-300);
            background: white;
            border-radius: var(--radius-md);
            cursor: pointer;
            transition: all var(--transition-fast);
            text-decoration: none;
            color: var(--neutral-600);
            font-size: var(--font-size-sm);
        }
        
        .social-btn:hover {
            border-color: var(--primary-300);
            background: var(--primary-50);
            color: var(--primary-600);
        }
        
        .social-btn i {
            font-size: var(--font-size-lg);
        }
        
        .social-btn.google:hover {
            border-color: #ea4335;
            color: #ea4335;
        }
        
        .social-btn.github:hover {
            border-color: #333;
            color: #333;
        }
        
        .social-btn.linkedin:hover {
            border-color: #0077b5;
            color: #0077b5;
        }
        
        .auth-footer {
            text-align: center;
            color: var(--neutral-600);
            font-size: var(--font-size-sm);
        }
        
        .auth-footer a {
            color: var(--primary-600);
            text-decoration: none;
            font-weight: 500;
        }
        
        .auth-footer a:hover {
            text-decoration: underline;
        }
        
        .terms-content,
        .privacy-content {
            max-height: 400px;
            overflow-y: auto;
            padding-right: var(--space-2);
        }
        
        .terms-content h4,
        .privacy-content h4 {
            color: var(--neutral-800);
            font-weight: 600;
            margin: var(--space-4) 0 var(--space-2);
        }
        
        .terms-content h4:first-child,
        .privacy-content h4:first-child {
            margin-top: 0;
        }
        
        .terms-content p,
        .privacy-content p {
            color: var(--neutral-600);
            line-height: var(--line-height-base);
            margin-bottom: var(--space-3);
        }
        
        @media (max-width: 768px) {
            .auth-section {
                padding: var(--space-16) 0 var(--space-8);
            }
            
            .form-row {
                grid-template-columns: 1fr;
            }
            
            .social-login {
                grid-template-columns: 1fr;
            }
            
            .form-options {
                flex-direction: column;
                align-items: flex-start;
            }
        }
        
        @media (max-width: 480px) {
            .auth-container {
                padding: 0 var(--space-3);
            }
            
            .auth-form-container {
                padding: var(--space-6);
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