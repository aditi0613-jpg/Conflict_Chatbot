// Speak-Up Bot configuration. Fill in the values below before deploying.
// See README.md for where to find each value.
// Do NOT put a Gemini API key here: the repo is public. Gemini runs through Firebase AI Logic instead.
window.CIVILSHIFT_CONFIG = {
  // Firebase console > Project settings > General > Your apps > Web app > SDK setup (Config).
  // These values are safe to make public.
  firebase: {
    apiKey: "PASTE_FIREBASE_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "PASTE_SENDER_ID",
    appId: "PASTE_APP_ID"
  },
  // Firebase console > App Check > reCAPTCHA Enterprise site key (public, safe to share).
  appCheckSiteKey: "PASTE_RECAPTCHA_SITE_KEY",
  // Gemini model used through Firebase AI Logic (no key needed here).
  gemini: {
    model: "gemini-3.8-flash"
  }
};
