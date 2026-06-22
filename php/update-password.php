<?php
require_once 'config.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJsonResponse(['error' => 'Method not allowed'], 405);
}

$token = sanitizeInput($_POST['token'] ?? '');
$password = $_POST['password'] ?? '';
$confirmPassword = $_POST['confirmPassword'] ?? '';

// Validation
$errors = [];

if (empty($token)) {
    $errors[] = 'Invalid reset token';
}

if (empty($password)) {
    $errors[] = 'Password is required';
} elseif (strlen($password) < PASSWORD_MIN_LENGTH) {
    $errors[] = 'Password must be at least ' . PASSWORD_MIN_LENGTH . ' characters long';
}

if ($password !== $confirmPassword) {
    $errors[] = 'Passwords do not match';
}

if (!empty($errors)) {
    sendJsonResponse(['error' => implode(', ', $errors)], 400);
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Verify token and get user
    $stmt = $db->prepare("
        SELECT id, email 
        FROM users 
        WHERE reset_token = ? AND reset_token_expires > NOW()
    ");
    $stmt->execute([$token]);
    $user = $stmt->fetch();
    
    if (!$user) {
        sendJsonResponse(['error' => 'Invalid or expired reset token'], 400);
    }
    
    // Hash new password
    $hashedPassword = generateSecureHash($password);
    
    // Update password and clear reset token
    $stmt = $db->prepare("
        UPDATE users 
        SET password = ?, reset_token = NULL, reset_token_expires = NULL 
        WHERE id = ?
    ");
    $stmt->execute([$hashedPassword, $user['id']]);
    
    // Invalidate all existing sessions for security
    $stmt = $db->prepare("DELETE FROM user_sessions WHERE user_id = ?");
    $stmt->execute([$user['id']]);
    
    logError("Password reset completed", [
        'user_id' => $user['id'],
        'email' => $user['email'],
        'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown'
    ]);
    
    sendJsonResponse([
        'success' => true,
        'message' => 'Password updated successfully. Please log in with your new password.'
    ]);
    
} catch (PDOException $e) {
    logError("Database error during password update", [
        'error' => $e->getMessage(),
        'token' => $token
    ]);
    sendJsonResponse(['error' => 'An error occurred. Please try again later.'], 500);
}

?>