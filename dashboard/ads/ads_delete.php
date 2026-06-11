<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

require '../config/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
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

$input = json_decode(file_get_contents('php://input'), true);
if (!$input) $input = $_POST;

$ad_id = $input['ad_id'] ?? null;

if (!$ad_id) {
    json_exit([
        'success' => false,
        'error' => 'missing_parameters',
        'required' => ['ad_id'],
    ], 400);
}

try {
    $stmt = $conn->prepare('DELETE FROM ads WHERE ad_id = :ad_id');
    $stmt->execute([':ad_id' => $ad_id]);

    json_exit([
        'success' => true,
        'message' => 'ad_deleted',
    ]);
} catch (PDOException $e) {
    json_exit([
        'success' => false,
        'error' => $e->getMessage(),
    ], 500);
}
