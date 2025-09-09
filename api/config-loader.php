<?php
// SECURE CONFIGURATION LOADER
// This file loads configuration from secure local files

function loadSecureConfig() {
    // Load local configuration (REQUIRED)
    $configPath = __DIR__ . '/../config/local.php';
    
    if (!file_exists($configPath)) {
        throw new Exception('Configuration file config/local.php not found! Please create it with your credentials.');
    }
    
    return include $configPath;
}

function getWebhookConfig() {
    try {
        $config = loadSecureConfig();
        
        // Return minimal status only - NO CREDENTIALS
        header('Content-Type: application/javascript');
        echo "// PRODUCTION MODE - All credentials secured server-side\n";
        echo "window.VIOGEN_CONFIG = " . json_encode([
            'configured' => true,
            'message' => 'System configured and ready'
        ]) . ";";
        
    } catch (Exception $e) {
        // Configuration not found
        header('Content-Type: application/javascript');
        http_response_code(500);
        echo "// CONFIGURATION REQUIRED\n";
        echo "window.VIOGEN_CONFIG = " . json_encode([
            'configured' => false,
            'error' => 'Please create config/local.php file',
            'message' => $e->getMessage()
        ]) . ";";
    }
}
?>
