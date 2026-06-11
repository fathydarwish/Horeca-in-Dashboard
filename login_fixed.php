<?php
/**
 * Admin Login API - Fixed Version
 * استخدم هذا الملف بدلاً من login.php الموجود
 * 
 * الرجاء رفعه على: https://foodin.debugin.com/dashboard/admin/login.php
 */

// تفعيل عرض الأخطاء للتشخيص
error_reporting(E_ALL);
ini_set('display_errors', 1);

// إعداد CORS Headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// دالة لإرجاع JSON مع معالجة الأخطاء
function sendJSON($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

// دالة لتسجيل الأخطاء
function logError($message, $context = []) {
    $logFile = __DIR__ . '/login_errors.log';
    $timestamp = date('Y-m-d H:i:s');
    $contextStr = empty($context) ? '' : ' | Context: ' . json_encode($context);
    file_put_contents($logFile, "[$timestamp] $message$contextStr\n", FILE_APPEND);
}

try {
    // التحقق من أن الطريقة POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        sendJSON(['success' => false, 'error' => 'Method not allowed. Use POST.'], 405);
    }

    // قراءة البيانات
    $input = file_get_contents('php://input');
    logError('Request received', ['input' => $input]);
    
    $data = json_decode($input, true);
    
    if (json_last_error() !== JSON_ERROR_NONE) {
        logError('JSON decode error', ['error' => json_last_error_msg()]);
        sendJSON(['success' => false, 'error' => 'Invalid JSON input'], 400);
    }

    // التحقق من البيانات المطلوبة
    if (empty($data['username'])) {
        sendJSON(['success' => false, 'error' => 'Username is required'], 400);
    }
    
    if (empty($data['password'])) {
        sendJSON(['success' => false, 'error' => 'Password is required'], 400);
    }

    $username = $data['username'];
    $password = $data['password'];

    // ============================================
    // معلومات قاعدة البيانات - عدلها حسب سيرفرك
    // ============================================
    $db_host = 'localhost';
    $db_name = 'foodin_db';  // اسم قاعدة البيانات
    $db_user = 'root';       // مستخدم قاعدة البيانات
    $db_pass = '';           // كلمة مرور قاعدة البيانات

    // الاتصال بقاعدة البيانات
    try {
        $pdo = new PDO(
            "mysql:host=$db_host;dbname=$db_name;charset=utf8mb4",
            $db_user,
            $db_pass,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
        logError('Database connected successfully');
    } catch (PDOException $e) {
        logError('Database connection failed', ['error' => $e->getMessage()]);
        sendJSON(['success' => false, 'error' => 'Database connection failed: ' . $e->getMessage()], 500);
    }

    // البحث عن المستخدم
    $stmt = $pdo->prepare("SELECT * FROM admins WHERE username = :username LIMIT 1");
    $stmt->execute(['username' => $username]);
    $admin = $stmt->fetch();

    if (!$admin) {
        logError('Admin not found', ['username' => $username]);
        sendJSON(['success' => false, 'error' => 'Invalid username or password'], 401);
    }

    // التحقق من كلمة المرور
    if (!password_verify($password, $admin['password'])) {
        logError('Invalid password', ['username' => $username]);
        sendJSON(['success' => false, 'error' => 'Invalid username or password'], 401);
    }

    // إنشاء token
    $token = bin2hex(random_bytes(48)); // 96 حرف
    $issued_at = date('Y-m-d H:i:s');
    $expires_at = date('Y-m-d H:i:s', strtotime('+8 hours'));

    // حفظ الجلسة
    try {
        $stmt = $pdo->prepare("
            INSERT INTO admin_sessions (admin_id, token, issued_at, expires_at)
            VALUES (:admin_id, :token, :issued_at, :expires_at)
        ");
        $stmt->execute([
            'admin_id' => $admin['admin_id'],
            'token' => $token,
            'issued_at' => $issued_at,
            'expires_at' => $expires_at,
        ]);
        logError('Session created successfully', ['admin_id' => $admin['admin_id']]);
    } catch (PDOException $e) {
        logError('Failed to create session', ['error' => $e->getMessage()]);
        sendJSON(['success' => false, 'error' => 'Failed to create session: ' . $e->getMessage()], 500);
    }

    // إعداد البيانات للإرجاع (بدون كلمة المرور)
    $adminData = [
        'admin_id' => $admin['admin_id'],
        'username' => $admin['username'],
        'name' => $admin['name'] ?? null,
        'email' => $admin['email'] ?? null,
        'is_super' => (bool)$admin['is_super'],
    ];

    logError('Login successful', ['admin_id' => $admin['admin_id']]);

    // إرجاع النتيجة
    sendJSON([
        'success' => true,
        'admin' => $adminData,
        'token' => $token,
        'expires_at' => $expires_at,
    ], 200);

} catch (Exception $e) {
    logError('Unexpected error', ['error' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
    sendJSON(['success' => false, 'error' => 'Internal server error: ' . $e->getMessage()], 500);
}
