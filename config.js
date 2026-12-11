// Speak-Up Bot configuration. Fill in the values below before deploying.
// See README.md for where to find each value.
window.CIVILSHIFT_CONFIG = {
  // Firebase console > Project settings > General > Your apps > Web app > SDK setup (Config)
  firebase: {
    apiKey: "PASTE_FIREBASE_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "PASTE_SENDER_ID",
    appId: "PASTE_APP_ID"
  },
  // Google AI Studio > Get API key. Restrict it to your site's address (see README).
  gemini: {
    apiKey: "PASTE_GEMINI_API_KEY",
    model: "gemini-3.8-flash"
  },
};
