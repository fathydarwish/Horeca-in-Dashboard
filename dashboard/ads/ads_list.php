<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

require '../config/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

function json_exit($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $stmt = $conn->prepare('SELECT ad_id, title, is_active, created_at FROM ads ORDER BY created_at DESC');
    $stmt->execute();
    $ads = $stmt->fetchAll(PDO::FETCH_ASSOC);

    json_exit([
        'success' => true,
        'ads' => $ads,
    ]);
} catch (PDOException $e) {
    json_exit([
        'success' => false,
        'error' => $e->getMessage(),
    ], 500);
}
