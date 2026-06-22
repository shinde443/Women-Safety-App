<?php
require_once 'config.php';

// Handle both GET (show form) and POST (process reset) requests
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Process password reset request
    $email = sanitizeInput($_POST['email'] ?? '');
    
    // Rate limiting check
    $clientIP = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    if (!checkRateLimit('reset_' . $clientIP, 3, 3600)) { // 3 attempts per hour
        sendJsonResponse(['error' => 'Too many reset attempts. Please try again later.'], 429);
    }
    
    if (empty($email) || !validateEmail($email)) {
        sendJsonResponse(['error' => 'Please enter a valid email address'], 400);
    }
    
    try {
        $db = Database::getInstance()->getConnection();
        
        // Check if user exists
        $stmt = $db->prepare("SELECT id, first_name FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        
        if ($user) {
            // Generate reset token
            $resetToken = generateToken();
            $expiresAt = date('Y-m-d H:i:s', time() + 3600); // 1 hour
            
            // Store reset token
            $stmt = $db->prepare("
                UPDATE users 
                SET reset_token = ?, reset_token_expires = ? 
                WHERE email = ?
            ");
            $stmt->execute([$resetToken, $expiresAt, $email]);
            
            // Send reset email (placeholder)
            sendPasswordResetEmail($email, $user['first_name'], $resetToken);
            
            logError("Password reset requested", [
                'email' => $email,
                'ip' => $clientIP
            ]);
        }
        
        // Always return success to prevent email enumeration
        sendJsonResponse([
            'success' => true,
            'message' => 'If an account with that email exists, a password reset link has been sent.'
        ]);
        
    } catch (PDOException $e) {
        logError("Database error during password reset", [
            'error' => $e->getMessage(),
            'email' => $email
        ]);
        sendJsonResponse(['error' => 'An error occurred. Please try again later.'], 500);
    }
    
} elseif ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['token'])) {
    // Show password reset form
    $token = sanitizeInput($_GET['token']);
    
    try {
        $db = Database::getInstance()->getConnection();
        
        // Verify token
        $stmt = $db->prepare("
            SELECT id, email, first_name 
            FROM users 
            WHERE reset_token = ? AND reset_token_expires > NOW()
        ");
        $stmt->execute([$token]);
        $user = $stmt->fetch();
        
        if (!$user) {
            die("Invalid or expired reset token. Please request a new password reset.");
        }
        
        // Show reset form
        ?>
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Reset Password - QuizMaster</title>
            <link rel="stylesheet" href="../css/styles.css">
        </head>
        <body class="auth-page">
            <section class="auth-section">
                <div class="auth-container">
                    <div class="auth-card">
                        <div class="auth-header">
                            <h1>Reset Password</h1>
                            <p>Enter your new password for <?php echo htmlspecialchars($user['email']); ?></p>
                        </div>
                        
                        <div class="auth-form-container">
                            <form class="auth-form" method="POST" action="update-password.php">
                                <input type="hidden" name="token" value="<?php echo htmlspecialchars($token); ?>">
                                
                                <div class="form-group">
                                    <label for="password">New Password</label>
                                    <div class="input-wrapper">
                                        <i class="fas fa-lock"></i>
                                        <input type="password" id="password" name="password" required 
                                               placeholder="Enter new password" minlength="8">
                                    </div>
                                </div>
                                
                                <div class="form-group">
                                    <label for="confirmPassword">Confirm New Password</label>
                                    <div class="input-wrapper">
                                        <i class="fas fa-lock"></i>
                                        <input type="password" id="confirmPassword" name="confirmPassword" required 
                                               placeholder="Confirm new password">
                                    </div>
                                </div>
                                
                                <button type="submit" class="btn btn-primary auth-submit">
                                    Update Password
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </body>
        </html>
        <?php
        
    } catch (PDOException $e) {
        logError("Database error during reset token verification", ['error' => $e->getMessage()]);
        die("An error occurred. Please try again later.");
    }
    
} else {
    sendJsonResponse(['error' => 'Method not allowed'], 405);
}

// Helper function to send password reset email
function sendPasswordResetEmail($email, $firstName, $token) {
    $resetLink = APP_URL . "/php/reset-password.php?token=" . $token;
    $subject = "Reset your QuizMaster password";
    $message = "
        <h2>Password Reset Request</h2>
        <p>Hi {$firstName},</p>
        <p>You requested a password reset for your QuizMaster account. Click the link below to reset your password:</p>
        <p><a href='{$resetLink}'>Reset Password</a></p>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this reset, please ignore this email.</p>
        <p>Best regards,<br>The QuizMaster Team</p>
    ";
    
    // Log the reset email for development
    logError("Password reset email would be sent", [
        'email' => $email,
        'link' => $resetLink
    ]);
    
    // In production, implement actual email sending here
}

?>