<?php
require_once 'config.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJsonResponse(['error' => 'Method not allowed'], 405);
}

// Rate limiting check
$clientIP = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
if (!checkRateLimit('login_' . $clientIP, 5, 900)) { // 5 attempts per 15 minutes
    sendJsonResponse(['error' => 'Too many login attempts. Please try again later.'], 429);
}

// Get and validate input data
$email = sanitizeInput($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';
$remember = isset($_POST['remember']) ? true : false;

// Basic validation
$errors = [];

if (empty($email)) {
    $errors[] = 'Email is required';
} elseif (!validateEmail($email)) {
    $errors[] = 'Please enter a valid email address';
}

if (empty($password)) {
    $errors[] = 'Password is required';
}

if (!empty($errors)) {
    sendJsonResponse(['error' => implode(', ', $errors)], 400);
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Get user by email
    $stmt = $db->prepare("
        SELECT id, first_name, last_name, email, password, role, email_verified, 
               login_attempts, locked_until, last_login
        FROM users 
        WHERE email = ?
    ");
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    
    if (!$user) {
        // User not found - still check rate limiting to prevent enumeration
        sendJsonResponse(['error' => 'Invalid email or password'], 401);
    }
    
    // Check if account is locked
    if ($user['locked_until'] && strtotime($user['locked_until']) > time()) {
        $lockTimeRemaining = strtotime($user['locked_until']) - time();
        $minutes = ceil($lockTimeRemaining / 60);
        sendJsonResponse([
            'error' => "Account is temporarily locked. Please try again in {$minutes} minutes."
        ], 423);
    }
    
    // Verify password
    if (!verifyPassword($password, $user['password'])) {
        // Increment login attempts
        $newAttempts = $user['login_attempts'] + 1;
        $lockUntil = null;
        
        // Lock account after 5 failed attempts for 30 minutes
        if ($newAttempts >= 5) {
            $lockUntil = date('Y-m-d H:i:s', time() + 1800); // 30 minutes
        }
        
        $stmt = $db->prepare("
            UPDATE users 
            SET login_attempts = ?, locked_until = ? 
            WHERE id = ?
        ");
        $stmt->execute([$newAttempts, $lockUntil, $user['id']]);
        
        logError("Failed login attempt", [
            'email' => $email,
            'ip' => $clientIP,
            'attempts' => $newAttempts
        ]);
        
        sendJsonResponse(['error' => 'Invalid email or password'], 401);
    }
    
    // Successful login - reset login attempts
    $stmt = $db->prepare("
        UPDATE users 
        SET login_attempts = 0, locked_until = NULL, last_login = NOW() 
        WHERE id = ?
    ");
    $stmt->execute([$user['id']]);
    
    // Create session
    $sessionId = generateToken();
    $sessionDuration = $remember ? (30 * 24 * 3600) : SESSION_TIMEOUT; // 30 days if remember, 1 hour otherwise
    $expiresAt = date('Y-m-d H:i:s', time() + $sessionDuration);
    
    // Clean up old sessions for this user (optional, keep only last 5 sessions)
    $stmt = $db->prepare("
        DELETE FROM user_sessions 
        WHERE user_id = ? AND id NOT IN (
            SELECT id FROM (
                SELECT id FROM user_sessions 
                WHERE user_id = ? 
                ORDER BY created_at DESC 
                LIMIT 4
            ) AS recent_sessions
        )
    ");
    $stmt->execute([$user['id'], $user['id']]);
    
    // Insert new session
    $stmt = $db->prepare("
        INSERT INTO user_sessions (id, user_id, ip_address, user_agent, expires_at) 
        VALUES (?, ?, ?, ?, ?)
    ");
    
    $stmt->execute([
        $sessionId,
        $user['id'],
        $clientIP,
        $_SERVER['HTTP_USER_AGENT'] ?? '',
        $expiresAt
    ]);
    
    // Set session cookie
    setcookie('quizmaster_session', $sessionId, [
        'expires' => time() + $sessionDuration,
        'path' => '/',
        'secure' => !APP_DEBUG, // Use secure cookies in production
        'httponly' => true,
        'same site' => 'Lax'
    ]);
    
    // Log successful login
    logError("Successful login", [
        'user_id' => $user['id'],
        'email' => $email,
        'ip' => $clientIP,
        'remember' => $remember
    ]);
    
    // Return user data (excluding sensitive information)
    sendJsonResponse([
        'success' => true,
        'message' => 'Login successful!',
        'user' => [
            'id' => $user['id'],
            'firstName' => $user['first_name'],
            'lastName' => $user['last_name'],
            'email' => $user['email'],
            'role' => $user['role'],
            'emailVerified' => (bool)$user['email_verified'],
            'lastLogin' => $user['last_login']
        ]
    ]);
    
} catch (PDOException $e) {
    logError("Database error during login", [
        'error' => $e->getMessage(),
        'email' => $email
    ]);
    
    if (APP_DEBUG) {
        sendJsonResponse(['error' => 'Database error: ' . $e->getMessage()], 500);
    } else {
        sendJsonResponse(['error' => 'An error occurred. Please try again later.'], 500);
    }
}

?>