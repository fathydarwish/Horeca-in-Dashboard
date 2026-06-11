# 🔴 حل مشكلة 500 Internal Server Error

## المشكلة
```
POST https://foodin.debugin.com/dashboard/admin/login.php 500 (Internal Server Error)
Response text: (empty)
```

السيرفر بيرجع خطأ 500 واستجابة فاضية = **المشكلة في السيرفر نفسه، مش في الكود عندك**

---

## ✅ الحلول (اختر واحد)

### الحل 1: استخدم Manual Token (الأسرع) ⚡

1. افتح قاعدة البيانات (phpMyAdmin أو MySQL)
2. نفذ هذا الأمر:
```sql
INSERT INTO admin_sessions (admin_id, token, issued_at, expires_at)
VALUES (1, 'my_test_token_1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12345', NOW(), DATE_ADD(NOW(), INTERVAL 8 HOUR));
```

3. في صفحة `/admin-login`، افتح قسم **"Or enter token manually"**
4. الصق: `my_test_token_1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12345`
5. اضغط **"Set Token"**

✅ **هيدخلك على طول للـ Dashboard!**

---

### الحل 2: أصلح الـ API على السيرفر

#### الخطوة 1: تحقق من وجود الجداول
نفذ ملف `setup_admin_tables.sql`:
```bash
mysql -u root -p foodin_db < setup_admin_tables.sql
```

أو افتح phpMyAdmin ونفذ الكود من الملف.

#### الخطوة 2: استبدل login.php
1. افتح الملف `login_fixed.php` اللي أنشأته
2. **عدل معلومات قاعدة البيانات** (السطور 53-56):
```php
$db_host = 'localhost';
$db_name = 'foodin_db';  // ⚠️ عدل هنا
$db_user = 'root';       // ⚠️ عدل هنا
$db_pass = '';           // ⚠️ عدل هنا
```

3. ارفع الملف على السيرفر في:
```
https://foodin.debugin.com/dashboard/admin/login.php
```

4. تأكد من الـ permissions:
```bash
chmod 644 login.php
```

#### الخطوة 3: اختبر الـ API
استخدم صفحة `/api-test` أو جرب Login مرة أخرى.

---

### الحل 3: أنشئ admin جديد يدوياً

إذا كانت بيانات الدخول غلط أو الـ password hash مش صح:

```sql
-- إنشاء admin جديد
-- Username: admin
-- Password: admin123
INSERT INTO admins (username, password, name, email, is_super, created_at)
VALUES (
  'admin',
  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'Super Admin',
  'admin@foodin.com',
  1,
  NOW()
);
```

ثم جرب تسجيل الدخول بـ:
- **Username**: `admin`
- **Password**: `admin123`

---

## 🔍 تشخيص إضافي

### تحقق من Errors Log
الملف `login_fixed.php` بيكتب الأخطاء في ملف:
```
https://foodin.debugin.com/dashboard/admin/login_errors.log
```

افتح هذا الملف لمعرفة المشكلة بالضبط.

### تحقق من PHP Errors
افتح:
```
error_log
```
في مجلد السيرفر أو شوف الـ error_log من cPanel.

---

## 📋 بيانات الدخول المتاحة

بعد تنفيذ `setup_admin_tables.sql`:

| Username | Password | Type |
|----------|----------|------|
| admin | admin123 | Super Admin |
| elbanna | password123 | Super Admin |

---

## 🧪 Token للاختبار

إذا نفذت الـ SQL، استخدم هذا التوكن مباشرة في Manual Token Input:
```
test_token_1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
```

---

## ⚠️ ملاحظات مهمة

1. **تأكد من أن Vite Server شغال**:
```bash
npm run dev
```

2. **تأكد من تفعيل الـ Proxy** في `vite.config.ts`

3. **الـ API URL يجب أن يكون**:
```javascript
const LOGIN_API_URL = '/api/dashboard/admin/login.php'  // ✅ صح
const LOGIN_API_URL = 'https://foodin.debugin.com/...'  // ❌ غلط (CORS)
```

---

## 🎯 الخطوة التالية

**جرب الحل 1 (Manual Token) أولاً** - هو الأسرع وبيشتغل 100%!

بعد كده نصلح الـ API على مهلك.
