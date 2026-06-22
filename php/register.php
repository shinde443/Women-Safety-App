<?php
require_once 'config.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJsonResponse(['error' => 'Method not allowed'], 405);
}

// Rate limiting check
$clientIP = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
if (!checkRateLimit('register_' . $clientIP, 3, 600)) { // 3 attempts per 10 minutes
    sendJsonResponse(['error' => 'Too many registration attempts. Please try again later.'], 429);
}

// Get and validate input data
$firstName = sanitizeInput($_POST['firstName'] ?? '');
$lastName = sanitizeInput($_POST['lastName'] ?? '');
$email = sanitizeInput($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';
$confirmPassword = $_POST['confirmPassword'] ?? '';
$role = sanitizeInput($_POST['role'] ?? 'student');
$newsletter = isset($_POST['newsletter']) ? 1 : 0;
$agreeToTerms = isset($_POST['terms']) ? 1 : 0;

// Validation
$errors = [];

if (empty($firstName)) {
    $errors[] = 'First name is required';
}

if (empty($lastName)) {
    $errors[] = 'Last name is required';
}

if (empty($email)) {
    $errors[] = 'Email is required';
} elseif (!validateEmail($email)) {
    $errors[] = 'Please enter a valid email address';
}

if (empty($password)) {
    $errors[] = 'Password is required';
} elseif (strlen($password) < PASSWORD_MIN_LENGTH) {
    $errors[] = 'Password must be at least ' . PASSWORD_MIN_LENGTH . ' characters long';
}

if ($password !== $confirmPassword) {
    $errors[] = 'Passwords do not match';
}

$validRoles = ['student', 'developer', 'professional', 'teacher', 'other'];
if (!in_array($role, $validRoles)) {
    $errors[] = 'Please select a valid role';
}

if (!$agreeToTerms) {
    $errors[] = 'You must agree to the Terms of Service and Privacy Policy';
}

// Check password strength
function checkPasswordStrength($password) {
    $score = 0;
    
    // Length check
    if (strlen($password) >= 8) $score++;
    if (strlen($password) >= 12) $score++;
    
    // Character variety checks
    if (preg_match('/[a-z]/', $password)) $score++;
    if (preg_match('/[A-Z]/', $password)) $score++;
    if (preg_match('/[0-9]/', $password)) $score++;
    if (preg_match('/[^A-Za-z0-9]/', $password)) $score++;
    
    return $score;
}

if (checkPasswordStrength($password) < 3) {
    $errors[] = 'Password is too weak. Please include uppercase, lowercase, numbers, and special characters';
}

if (!empty($errors)) {
    sendJsonResponse(['error' => implode(', ', $errors)], 400);
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Check if email already exists
    $stmt = $db->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    
    if ($stmt->rowCount() > 0) {
        sendJsonResponse(['error' => 'An account with this email already exists'], 409);
    }
    
    // Hash password
    $hashedPassword = generateSecureHash($password);
    
    // Generate email verification token
    $verificationToken = generateToken();
    
    // Insert new user
    $stmt = $db->prepare("
        INSERT INTO users (
            first_name, 
            last_name, 
            email, 
            password, 
            role, 
            newsletter_subscribed, 
            verification_token
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
    ");
    
    $success = $stmt->execute([
        $firstName,
        $lastName,
        $email,
        $hashedPassword,
        $role,
        $newsletter,
        $verificationToken
    ]);
    
    if ($success) {
        $userId = $db->lastInsertId();
        
        // Log the registration
        logError("New user registered", [
            'user_id' => $userId,
            'email' => $email,
            'role' => $role,
            'ip' => $clientIP
        ]);
        
        // In a real application, you would send a verification email here
        // sendVerificationEmail($email, $verificationToken);
        
        // Create session for the new user
        $sessionId = generateToken();
        $expiresAt = date('Y-m-d H:i:s', time() + SESSION_TIMEOUT);
        
        $stmt = $db->prepare("
            INSERT INTO user_sessions (id, user_id, ip_address, user_agent, expires_at) 
            VALUES (?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $sessionId,
            $userId,
            $clientIP,
            $_SERVER['HTTP_USER_AGENT'] ?? '',
            $expiresAt
        ]);
        
        // Set session cookie
        setcookie('quizmaster_session', $sessionId, [
            'expires' => time() + SESSION_TIMEOUT,
            'path' => '/',
            'secure' => !APP_DEBUG, // Use secure cookies in production
            'httponly' => true,
            'samesite' => 'Lax'
        ]);
        
        sendJsonResponse([
            'success' => true,
            'message' => 'Account created successfully!',
            'user' => [
                'id' => $userId,
                'firstName' => $firstName,
                'lastName' => $lastName,
                'email' => $email,
                'role' => $role
            ]
        ], 201);
        
    } else {
        logError("Failed to create user account", ['email' => $email]);
        sendJsonResponse(['error' => 'Failed to create account. Please try again.'], 500);
    }
    
} catch (PDOException $e) {
    logError("Database error during registration", [
        'error' => $e->getMessage(),
        'email' => $email
    ]);
    
    if (APP_DEBUG) {
        sendJsonResponse(['error' => 'Database error: ' . $e->getMessage()], 500);
    } else {
        sendJsonResponse(['error' => 'An error occurred. Please try again later.'], 500);
    }
}

// Helper function to send verification email (placeholder)
function sendVerificationEmail($email, $token) {
    // In a real application, you would implement email sending here
    // This might use PHPMailer, SendGrid, or another email service
    
    $verificationLink = APP_URL . "/verify-email.php?token=" . $token;
    $subject = "Verify your QuizMaster account";
    $message = "
        <h2>Welcome to QuizMaster!</h2>
        <p>Thank you for creating an account. Please click the link below to verify your email address:</p>
        <p><a href='{$verificationLink}'>Verify Email Address</a></p>
        <p>If you didn't create this account, please ignore this email.</p>
        <p>Best regards,<br>The QuizMaster Team</p>
    ";
    
    // Log the verification email for development
    logError("Verification email would be sent", [
        'email' => $email,
        'link' => $verificationLink
    ]);
    
    // In production, implement actual email sending:
    /*
    try {
        $mail = new PHPMailer(true);
        $mail->isSMTP();
        $mail->Host = SMTP_HOST;
        $mail->SMTPAuth = true;
        $mail->Username = SMTP_USERNAME;
        $mail->Password = SMTP_PASSWORD;
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port = SMTP_PORT;
        
        $mail->setFrom(FROM_EMAIL, FROM_NAME);
        $mail->addAddress($email);
        
        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body = $message;
        
        $mail->send();
        return true;
    } catch (Exception $e) {
        logError("Failed to send verification email", ['error' => $e->getMessage()]);
        return false;
    }
    */
}

?>