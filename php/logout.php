<?php
require_once 'config.php';

// Get session ID from cookie
$sessionId = $_COOKIE['quizmaster_session'] ?? null;

if ($sessionId) {
    try {
        $db = Database::getInstance()->getConnection();
        
        // Get user info before deleting session (for logging)
        $stmt = $db->prepare("
            SELECT u.id, u.email 
            FROM user_sessions s 
            JOIN users u ON s.user_id = u.id 
            WHERE s.id = ?
        ");
        $stmt->execute([$sessionId]);
        $user = $stmt->fetch();
        
        // Delete the session
        $stmt = $db->prepare("DELETE FROM user_sessions WHERE id = ?");
        $stmt->execute([$sessionId]);
        
        // Log the logout
        if ($user) {
            logError("User logged out", [
                'user_id' => $user['id'],
                'email' => $user['email'],
                'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown'
            ]);
        }
        
    } catch (PDOException $e) {
        logError("Database error during logout", ['error' => $e->getMessage()]);
    }
}

// Clear the session cookie
setcookie('quizmaster_session', '', [
    'expires' => time() - 3600,
    'path' => '/',
    'secure' => !APP_DEBUG,
    'httponly' => true,
    'samesite' => 'Lax'
]);

// Redirect to login page or send JSON response
if (isset($_GET['redirect']) && $_GET['redirect'] === 'json') {
    sendJsonResponse(['success' => true, 'message' => 'Logged out successfully']);
} else {
    header('Location: ../login.html');
    exit;
}

?>