/* =========================================================
   مثال فقط — انسخ الملف ده باسم js/firebase-config.js
   وحط قيم مشروعك مكان القيم اللي تحت.

   js/firebase-config.js متجاهل في .gitignore ومش بيتحط في الكود،
   وملف js/loyalty-data.js بيحمّله لوحده لو موجود. لو مش موجود،
   النظام بيشتغل محلياً (localStorage) زي المعاينة بالظبط.

   من Firebase Console:
   Project settings ← Your apps ← Web app ← SDK setup and configuration
   ========================================================= */
window.HC_FIREBASE_CONFIG = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  storageBucket: "PASTE_PROJECT_ID.appspot.com",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID"
};
