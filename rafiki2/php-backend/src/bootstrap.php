<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '*';
header('Access-Control-Allow-Origin: ' . $origin);
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');

if (strtoupper($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

spl_autoload_register(static function (string $class): void {
    $prefix = 'Rafiki\\';
    if (strncmp($class, $prefix, strlen($prefix)) !== 0) {
        return;
    }
    $rel = substr($class, strlen($prefix));
    $path = __DIR__ . '/' . str_replace('\\', '/', $rel) . '.php';
    if (is_file($path)) {
        require $path;
    }
});

set_exception_handler(static function (Throwable $e): void {
    error_log((string)$e);

    $debug = false;
    $cfgPath = __DIR__ . '/../config.php';
    if (is_file($cfgPath)) {
        $cfg = require $cfgPath;
        $debug = (bool)($cfg['debug'] ?? false);
    }
    http_response_code(500);
    if ($debug) {
        echo json_encode(['success' => false, 'message' => 'Server error.', 'error' => $e->getMessage()]);
        return;
    }
    echo json_encode(['success' => false, 'message' => 'Server error.']);
});
