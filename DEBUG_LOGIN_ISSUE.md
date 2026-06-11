# تشخيص مشكلة تسجيل الدخول

## المشكلة الحالية
```
POST http://localhost:5173/api/dashboard/admin/login.php 500 (Internal Server Error)
Failed to execute 'json' on 'Response': Unexpected end of JSON input
```

## الأسباب المحتملة

### 1. خطأ في الـ API نفسه (500 Internal Server Error)
- السيرفر بيرجع خطأ 500 = مشكلة في كود PHP
- ممكن يكون في:
  - خطأ في الاتصال بقاعدة البيانات
  - خطأ في كود login.php
  - معلومات الاتصال بقاعدة البيانات غلط
  - مشكلة في تشفير كلمة المرور

### 2. الـ Response مش JSON
- السيرفر بيرجع HTML (صفحة خطأ) بدل JSON
- أو بيرجع نص فاضي

## خطوات التشخيص

### الخطوة 1: استخدم صفحة الاختبار
1. افتح المتصفح واذهب إلى: `http://localhost:5173/api-test`
2. أدخل username و password صحيحين
3. اضغط "Test via Proxy" و "Test Direct"
4. شوف الـ Response بالتفصيل

### الخطوة 2: افحص Console
1. افتح Developer Tools (F12)
2. اذهب لتبويب Console
3. ابحث عن الرسائل:
   - `🔵 Response text:` - هذا هو الـ Response الحقيقي من السيرفر
   - `❌` - أي أخطاء

### الخطوة 3: اختبر الـ API مباشرة
استخدم Postman أو cURL:

```bash
curl -X POST https://foodin.debugin.com/dashboard/admin/login.php \
  -H "Content-Type: application/json" \
  -d '{"username":"YOUR_USERNAME","password":"YOUR_PASSWORD"}'
```

## الحلول المحتملة

### إذا كانت المشكلة في الـ API:
1. تحقق من ملف `login.php` على السيرفر
2. تحقق من الاتصال بقاعدة البيانات
3. تحقق من أن الجدول `admins` موجود
4. تحقق من أن الجدول `admin_sessions` موجود

### إذا كانت المشكلة في الـ Credentials:
1. تحقق من أن الـ username صحيح
2. تحقق من أن الـ password مشفر صح في قاعدة البيانات
3. جرب إنشاء admin جديد من قاعدة البيانات مباشرة:

```sql
INSERT INTO admins (username, password, name, email, is_super, created_at)
VALUES (
  'admin',
  -- استخدم password_hash في PHP لتشفير كلمة المرور
  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password
  'Admin User',
  'admin@foodin.com',
  1,
  NOW()
);
```

### إذا استمرت المشكلة:
استخدم **Manual Token Input**:
1. احصل على token من قاعدة البيانات أو أنشئ واحد يدوياً
2. في صفحة Login، افتح قسم "Or enter token manually"
3. الصق التوكن واضغط "Set Token"

## ملفات التعديل

### 1. AdminLogin.vue
- أضفت console.log شامل
- أضفت معالجة أفضل للأخطاء
- بيعرض الـ Response الكامل في Console

### 2. vite.config.ts
- أضفت logging للـ proxy
- بيعرض كل request و response

### 3. ApiTest.vue (جديد)
- أداة لاختبار الـ API
- بيعرض الـ Response كاملة
- بيختبر عبر Proxy ومباشرة

## الخطوات التالية

1. شغل السيرفر: `npm run dev`
2. اذهب لصفحة الاختبار: `http://localhost:5173/api-test`
3. شوف الـ Response بالتفصيل
4. أرسل لي الـ Response text كاملاً
