# دليل سريع - كيفية استخدام صفحة إدارة المشرفين

## المشكلة
الـ API يحتاج إلى **Token** للمصادقة، بدون token لن تعمل الطلبات.

---

## ✅ الحلول المتاحة

### **الحل 1: إدخال Token يدوياً من الواجهة** (الأسهل)

1. افتح الصفحة: `http://localhost:5173/admins`
2. ستظهر رسالة تحذير صفراء في الأعلى
3. اضغط على زر **"إدخال توكن يدوياً"**
4. الصق الـ Token في الحقل
5. اضغط **"حفظ"**
6. ستُحدث الصفحة تلقائياً وتجلب البيانات

---

### **الحل 2: من Console المتصفح**

1. افتح الصفحة: `http://localhost:5173/admins`
2. اضغط `F12` لفتح Developer Tools
3. اذهب لتبويب **Console**
4. نفذ الأمر التالي:

```javascript
localStorage.setItem('admin_token', 'ضع_التوكن_هنا')
```

5. أعد تحميل الصفحة (`F5`)

---

### **الحل 3: من صفحة تسجيل الدخول**

1. اذهب إلى: `http://localhost:5173/admin-login`
2. الصق الـ Token في حقل "Manual Token"
3. اضغط "Set Token"
4. سيتم توجيهك للصفحة الرئيسية
5. اذهب لصفحة `/admins`

---

## 📋 كيف تحصل على Token؟

الـ Token يجب أن يأتي من:
- تسجيل دخول ناجح عبر API
- أو من Backend مباشرة
- أو من مشرف آخر

---

## 🔧 التأكد من أن كل شيء يعمل

### 1. افتح Console (F12)
ستشاهد هذه الرسائل عند فتح صفحة `/admins`:

```
📤 Fetching admins with headers: {Content-Type: "application/json", Authorization: "Bearer YOUR_TOKEN"}
📥 Response status: 200
📊 Response data: {success: true, count: 5, data: Array(5)}
✅ Loaded 5 admins
```

### 2. إذا لم يكن هناك Token:
```
⚠️ No auth token found. API requests may fail.
💡 To set a token, run in console: localStorage.setItem("admin_token", "YOUR_TOKEN")
```

---

## ⚡ خطوات مهمة

### يجب إعادة تشغيل Vite Server:
```bash
# في Terminal Vite
Ctrl + C

# ثم
npm run dev
```

---

## 🐛 استكشاف الأخطاء

### المشكلة: "CORS Error"
- ✅ تم حلها بإضافة Proxy في `vite.config.ts`
- يجب إعادة تشغيل Vite Server

### المشكلة: "invalid_token" (401)
- ❌ الـ Token غير صحيح أو منتهي الصلاحية
- احصل على token جديد

### المشكلة: "forbidden" (403)
- ❌ المشرف ليس لديه صلاحية `admins.view`
- استخدم حساب Super Admin

### المشكلة: لا توجد بيانات
- تحقق من Console للأخطاء
- تأكد من وجود admins في قاعدة البيانات

---

## 📝 ملاحظات

- الـ Token يُحفظ في `localStorage` (دائم) أو `sessionStorage` (مؤقت)
- كل الطلبات تُرسل الآن عبر proxy: `/api/*` → `https://foodin.debugin.com/*`
- الـ API يتوقع: `Authorization: Bearer {token}`

---

## 🎯 الملفات المهمة

- `src/utils/auth.ts` - دوال المصادقة
- `src/views/Users/Admins.vue` - صفحة إدارة المشرفين
- `src/views/Auth/AdminLogin.vue` - صفحة تسجيل الدخول
- `vite.config.ts` - إعدادات Proxy
