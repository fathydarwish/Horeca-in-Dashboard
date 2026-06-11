# حل مشكلة CORS وإضافة المصادقة

## التغييرات المطبقة:

### 1. ✅ إضافة Proxy في vite.config.ts
```typescript
server: {
  proxy: {
    '/api': {
      target: 'https://foodin.debugin.com',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
      secure: false,
    }
  }
}
```

### 2. ✅ إنشاء Auth Utilities (`src/utils/auth.ts`)
- `getAuthToken()` - جلب الـ token
- `setAuthToken()` - حفظ الـ token
- `getAuthHeaders()` - جلب Headers مع الـ token

### 3. ✅ تحديث Admins.vue
- استخدام `/api/` بدلاً من `https://foodin.debugin.com/`
- إضافة auth headers لكل الطلبات

### 4. ✅ إضافة صفحة Admin Login
- مسار: `/admin-login`
- يمكن إدخال Token يدوياً للتطوير

## كيفية الاستخدام:

### الطريقة الأولى: إدخال Token يدوياً (للتطوير)

1. اذهب إلى: `http://localhost:5173/admin-login`
2. افتح قسم "Or enter token manually"
3. الصق الـ token الخاص بالأدمن
4. اضغط "Set Token"
5. سيتم توجيهك للصفحة الرئيسية
6. الآن يمكنك الوصول لصفحة `/admins` وستعمل بشكل صحيح

### الطريقة الثانية: تسجيل دخول عادي

1. اذهب إلى: `http://localhost:5173/admin-login`
2. أدخل username و password
3. سيتم حفظ الـ token تلقائياً

## خطوات مهمة:

### ⚠️ يجب إعادة تشغيل Vite Server:

```bash
# في Terminal Vite
Ctrl + C  # لإيقاف السيرفر

npm run dev  # لإعادة تشغيله
```

## اختبار:

1. افتح Console في المتصفح (F12)
2. نفذ الأمر التالي لحفظ token مؤقت:
```javascript
localStorage.setItem('admin_token', 'YOUR_ADMIN_TOKEN_HERE')
```
3. أعد تحميل الصفحة
4. اذهب إلى `/admins`
5. يجب أن تعمل بدون أخطاء CORS

## ملاحظات:

- الـ token يُحفظ في `localStorage` أو `sessionStorage`
- كل الطلبات تُرسل الآن عبر proxy
- يتم إضافة `Authorization: Bearer {token}` تلقائياً
- يجب أن يكون الـ API يقبل Bearer token

## إذا استمرت المشكلة:

تأكد من:
1. ✅ إعادة تشغيل Vite Server
2. ✅ مسح Cache المتصفح
3. ✅ التحقق من صحة الـ token
4. ✅ التحقق من أن API يقبل Bearer token
