<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

// Get POST data
$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['username']) || !isset($input['password'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Username and password required']);
    exit;
}

$username = $input['username'];
$password = $input['password'];

// SECURE CONFIGURATION LOADER
require_once 'config-loader.php';

// Load secure configuration
$config = loadSecureConfig();
$configUsers = $config['users'];

// Build users array with hashed passwords
$valid_users = [];
foreach ($configUsers as $username => $userData) {
    $valid_users[$username] = [
        'password_hash' => password_hash($userData['password'], PASSWORD_BCRYPT),
        'role' => $userData['role'],
        'full_name' => $userData['full_name']
    ];
}

// Verify credentials
if (isset($valid_users[$username]) && password_verify($password, $valid_users[$username]['password_hash'])) {
    // Login successful
    $user_data = [
        'username' => $username,
        'role' => $valid_users[$username]['role'],
        'full_name' => $valid_users[$username]['full_name']
    ];
    
    echo json_encode([
        'success' => true,
        'user' => $user_data,
        'message' => 'Authentication successful'
    ]);
} else {
    // Login failed
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid credentials'
    ]);
}
?>

