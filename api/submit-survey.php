<?php
// SECURE SURVEY SUBMISSION ENDPOINT
require_once 'config-loader.php';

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

if (!$input) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON data']);
    exit;
}

// Load secure configuration
$config = loadSecureConfig();

try {
    // Submit to N8N webhook securely from server
    $webhookUrl = '';
    $surveyType = $input['survey_type'] ?? 'unknown';
    
    switch($surveyType) {
        case '612':
            $webhookUrl = $config['webhooks']['viogen_612'];
            break;
        case '1318':
            $webhookUrl = $config['webhooks']['viogen_1318'];
            break;
        case '18mas':
            $webhookUrl = $config['webhooks']['viogen_18mas'];
            break;
        default:
            throw new Exception('Invalid survey type');
    }
    
    // Submit to webhook from server (credentials never exposed to client)
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $webhookUrl);
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($input));
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Content-Length: ' . strlen(json_encode($input))
    ]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode >= 200 && $httpCode < 300) {
        echo json_encode([
            'success' => true,
            'message' => 'Survey submitted successfully'
        ]);
    } else {
        throw new Exception('Webhook submission failed');
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Submission failed: ' . $e->getMessage()
    ]);
}
?>

