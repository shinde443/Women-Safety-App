<?php
require_once 'config.php';

// Function to check if user is authenticated
function checkAuth() {
    $sessionId = $_COOKIE['quizmaster_session'] ?? null;
    
    if (!$sessionId) {
        return null;
    }
    
    try {
        $db = Database::getInstance()->getConnection();
        
        // Get user session
        $stmt = $db->prepare("
            SELECT s.*, u.id as user_id, u.first_name, u.last_name, u.email, u.role, u.email_verified
            FROM user_sessions s
            JOIN users u ON s.user_id = u.id
            WHERE s.id = ? AND s.expires_at > NOW()
        ");
        $stmt->execute([$sessionId]);
        $session = $stmt->fetch();
        
        if (!$session) {
            // Session expired or invalid
            setcookie('quizmaster_session', '', [
                'expires' => time() - 3600,
                'path' => '/',
                'secure' => !APP_DEBUG,
                'httponly' => true,
                'samesite' => 'Lax'
            ]);
            return null;
        }
        
        // Update session expiry (sliding expiration)
        $newExpiry = date('Y-m-d H:i:s', time() + SESSION_TIMEOUT);
        $stmt = $db->prepare("UPDATE user_sessions SET expires_at = ? WHERE id = ?");
        $stmt->execute([$newExpiry, $sessionId]);
        
        return [
            'id' => $session['user_id'],
            'firstName' => $session['first_name'],
            'lastName' => $session['last_name'],
            'email' => $session['email'],
            'role' => $session['role'],
            'emailVerified' => (bool)$session['email_verified']
        ];
        
    } catch (PDOException $e) {
        logError("Database error during auth check", ['error' => $e->getMessage()]);
        return null;
    }
}

// If this file is called directly, return JSON response
if (basename($_SERVER['PHP_SELF']) === 'auth-check.php') {
    $user = checkAuth();
    
    if ($user) {
        sendJsonResponse([
            'authenticated' => true,
            'user' => $user
        ]);
    } else {
        sendJsonResponse([
            'authenticated' => false
        ], 401);
    }
}

?>