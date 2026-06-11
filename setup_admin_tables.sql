-- إنشاء جدول admins (إذا لم يكن موجوداً)
CREATE TABLE IF NOT EXISTS `admins` (
  `admin_id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `name` VARCHAR(100) DEFAULT NULL,
  `email` VARCHAR(100) DEFAULT NULL,
  `is_super` TINYINT(1) DEFAULT 0,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- إنشاء جدول admin_sessions (إذا لم يكن موجوداً)
CREATE TABLE IF NOT EXISTS `admin_sessions` (
  `session_id` INT AUTO_INCREMENT PRIMARY KEY,
  `admin_id` INT NOT NULL,
  `token` VARCHAR(100) NOT NULL UNIQUE,
  `issued_at` DATETIME NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`admin_id`) REFERENCES `admins`(`admin_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- إنشاء admin تجريبي
-- Username: admin
-- Password: admin123
INSERT INTO `admins` (`username`, `password`, `name`, `email`, `is_super`, `created_at`)
VALUES (
  'admin',
  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'Super Admin',
  'admin@foodin.com',
  1,
  NOW()
)
ON DUPLICATE KEY UPDATE username = username;

-- إنشاء admin آخر للاختبار
-- Username: elbanna
-- Password: password123
INSERT INTO `admins` (`username`, `password`, `name`, `email`, `is_super`, `created_at`)
VALUES (
  'elbanna',
  '$2y$10$rR8eJ0MCttCCh8iWlFnBuO.skkqvJLJj5Q3xVlJGqLJG5lLq5lLq5',
  'El Banna',
  'elbanna@foodin.com',
  1,
  NOW()
)
ON DUPLICATE KEY UPDATE username = username;

-- إنشاء token يدوي للاختبار (صالح لمدة 8 ساعات)
-- يمكنك استخدام هذا التوكن في "Manual Token Input"
INSERT INTO `admin_sessions` (`admin_id`, `token`, `issued_at`, `expires_at`)
VALUES (
  1,
  'test_token_1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
  NOW(),
  DATE_ADD(NOW(), INTERVAL 8 HOUR)
)
ON DUPLICATE KEY UPDATE token = token;

-- عرض جميع الـ admins
SELECT * FROM admins;

-- عرض جميع الـ sessions
SELECT * FROM admin_sessions;
